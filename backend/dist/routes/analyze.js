"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const hono_1 = require("hono");
const parseResume_1 = require("../utils/parseResume");
const langchainAgent_1 = require("../agents/langchainAgent");
const mongodb_1 = require("../utils/mongodb");
const config_1 = require("../utils/config");
const router = new hono_1.Hono();
router.post('/', async (c) => {
    const startTime = Date.now();
    try {
        let body;
        try {
            body = await c.req.parseBody({ all: true });
        }
        catch (parseError) {
            console.error('Error parsing request body:', parseError);
            return c.json({
                error: 'Failed to parse request body',
                message: parseError instanceof Error ? parseError.message : 'Unknown parsing error',
                tip: 'Ensure you are sending a properly formatted multipart/form-data request'
            }, 400);
        }
        if (!body || Object.keys(body).length === 0) {
            return c.json({ error: 'Request body is empty' }, 400);
        }
        const jobDescription = body.jobDescription;
        if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length < 10) {
            return c.json({
                error: 'Valid job description is required',
                details: 'Job description must be a string with at least 10 characters'
            }, 400);
        }
        const files = [];
        if (body.resumes instanceof File) {
            files.push(body.resumes);
        }
        else if (Array.isArray(body.resumes)) {
            body.resumes.forEach(item => {
                if (item instanceof File) {
                    files.push(item);
                }
            });
        }
        else {
            Object.entries(body).forEach(([key, value]) => {
                if (key.startsWith('resumes') && value instanceof File) {
                    files.push(value);
                }
            });
        }
        if (files.length === 0) {
            return c.json({
                error: 'At least one resume file is required',
                details: `Received keys: ${Object.keys(body).join(', ')}`
            }, 400);
        }
        const allowedTypes = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        const invalidFiles = files.filter(file => !allowedTypes.includes(file.type));
        if (invalidFiles.length > 0) {
            const invalidNames = invalidFiles.map(f => f.name).join(', ');
            return c.json({
                error: 'Invalid file type(s)',
                details: `Only PDF and DOCX files are accepted. Invalid files: ${invalidNames}`
            }, 400);
        }
        console.log(`🔄 Starting analysis of ${files.length} resumes...`);
        // Optimize file processing with parallel buffer conversion
        const processedFiles = await Promise.all(files.map(async (file, index) => {
            try {
                const buffer = Buffer.from(await file.arrayBuffer());
                return {
                    buffer,
                    originalname: file.name || `Resume_${index + 1}`,
                    mimetype: file.type,
                };
            }
            catch (error) {
                console.error(`Error processing file ${file.name}:`, error);
                throw new Error(`Failed to process file ${file.name}`);
            }
        }));
        console.log(`📄 Parsing ${processedFiles.length} resumes...`);
        const parsedResumes = await (0, parseResume_1.parseAllResumes)(processedFiles);
        const validResumes = parsedResumes.filter((text, idx) => {
            if (!text || text.length < 50) {
                console.warn(`Skipping empty/invalid resume: ${processedFiles[idx].originalname}`);
                return false;
            }
            return true;
        });
        if (validResumes.length === 0) {
            return c.json({
                error: 'No valid resumes found',
                details: 'All uploaded files appear to be empty or unreadable'
            }, 400);
        }
        console.log(`🔍 Analyzing ${validResumes.length} valid resumes...`);
        const results = await (0, langchainAgent_1.analyzeResumesImproved)(validResumes, jobDescription);
        const resultsWithMeta = results.map((res, idx) => {
            const originalIndex = parsedResumes.findIndex((text, i) => validResumes[idx] === text);
            return {
                id: String(originalIndex !== -1 ? originalIndex : idx),
                originalFileIndex: originalIndex !== -1 ? originalIndex : idx,
                filename: originalIndex !== -1 ?
                    processedFiles[originalIndex]?.originalname || `Resume_${idx + 1}` :
                    `Resume_${idx + 1}`,
                score: res.score,
                goodPoints: res.goodPoints,
                badPoints: res.badPoints,
                summary: res.summary,
                relevanceLevel: res.relevanceLevel || 'Moderately Relevant',
                riskFactors: res.riskFactors || [],
                recommendedActions: res.recommendedActions || []
            };
        })
            .sort((a, b) => b.score - a.score);
        const processingTime = Date.now() - startTime;
        console.log(`✅ Analysis completed in ${processingTime}ms for ${files.length} files`);
        // Save to database asynchronously (don't block response) - moved to background
        const config = (0, config_1.getConfig)();
        if (config.mongodb.uri) {
            // Use setImmediate to ensure this runs after the response is sent
            setImmediate(async () => {
                try {
                    const db = await (0, mongodb_1.connectToDatabase)();
                    const analysesCollection = db.collection('analyses');
                    const analysisRecord = {
                        jobDescription,
                        results: resultsWithMeta,
                        createdAt: new Date(),
                        fileCount: files.length,
                        processingTime,
                    };
                    await analysesCollection.insertOne(analysisRecord);
                    console.log('💾 Analysis saved to database');
                }
                catch (dbError) {
                    console.error('MongoDB save error (non-blocking):', dbError);
                }
            });
        }
        return c.json({
            results: resultsWithMeta,
            totalProcessed: files.length,
            validResumes: validResumes.length,
            processingTime: `${processingTime}ms`
        });
    }
    catch (error) {
        const processingTime = Date.now() - startTime;
        console.error('❌ Analysis error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        const errorStack = error instanceof Error ? error.stack : undefined;
        const config = (0, config_1.getConfig)();
        return c.json({
            error: 'Analysis failed',
            message: errorMessage,
            processingTime: `${processingTime}ms`,
            stack: config.server.nodeEnv === 'development' ? errorStack : undefined
        }, 500);
    }
});
exports.default = router;
