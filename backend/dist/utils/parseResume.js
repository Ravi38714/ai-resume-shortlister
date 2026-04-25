"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseResume = parseResume;
exports.parseAllResumes = parseAllResumes;
const pdf_parse_1 = __importDefault(require("pdf-parse"));
const mammoth_1 = __importDefault(require("mammoth"));
async function parseResume(file) {
    try {
        if (file.mimetype === 'application/pdf') {
            const data = await (0, pdf_parse_1.default)(file.buffer, {
                // Optimize PDF parsing for speed - limit pages and reduce processing
                max: 5, // Limit to first 5 pages for speed
                version: 'v2.0.550'
            });
            return data.text.trim();
        }
        else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const result = await mammoth_1.default.extractRawText({
                buffer: file.buffer
            });
            return result.value.trim();
        }
        else {
            console.warn(`Unsupported file type: ${file.mimetype}`);
            return '';
        }
    }
    catch (error) {
        console.error(`Error parsing resume ${file.originalname}:`, error);
        return '';
    }
}
async function parseAllResumes(files) {
    // Process files in parallel for faster parsing with optimized concurrency
    const parsePromises = files.map(async (file, index) => {
        try {
            const text = await parseResume(file);
            if (!text || text.length < 30) { // Reduced minimum length for speed
                console.warn(`No text extracted from ${file.originalname || `file_${index}`}`);
                return '';
            }
            return text;
        }
        catch (error) {
            console.error(`Failed to parse ${file.originalname || `file_${index}`}:`, error);
            return '';
        }
    });
    const parsed = await Promise.all(parsePromises);
    return parsed.filter(text => text.length > 0); // Filter out empty results
}
