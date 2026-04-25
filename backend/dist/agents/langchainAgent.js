"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeResumesImproved = analyzeResumesImproved;
require("dotenv/config");
const openai_1 = require("@langchain/openai");
const messages_1 = require("@langchain/core/messages");
const output_parsers_1 = require("langchain/output_parsers");
const zod_1 = require("zod");
const config_1 = require("../utils/config");
// Enhanced schema with more detailed analysis
const outputSchema = zod_1.z.object({
    score: zod_1.z.number().min(0).max(100),
    goodPoints: zod_1.z.array(zod_1.z.string()).min(3).max(6),
    badPoints: zod_1.z.array(zod_1.z.string()).min(3).max(6),
    summary: zod_1.z.string().optional(),
    relevanceLevel: zod_1.z.enum(['Highly Relevant', 'Moderately Relevant', 'Low Relevance', 'Not Relevant']).optional(),
    riskFactors: zod_1.z.array(zod_1.z.string()).optional(),
    recommendedActions: zod_1.z.array(zod_1.z.string()).optional(),
});
/**
 * Analyzes resumes against a job description using LangChain and GPT-3.5/4
 * Optimized for speed and accuracy
 */
async function analyzeResumesImproved(resumes, jobDescription) {
    const config = (0, config_1.getConfig)();
    // Check if we can use OpenAI or need to fall back to optimized analysis
    const useOpenAI = isValidApiKey(config.openai.apiKey);
    if (!useOpenAI) {
        console.warn('No valid OpenAI API key found. Using optimized local analysis method.');
        return Promise.all(resumes.map((resume, index) => generateOptimizedLocalAnalysis(resume, jobDescription, index)));
    }
    // Initialize the LLM with optimized settings for speed and accuracy
    const llm = new openai_1.ChatOpenAI({
        openAIApiKey: config.openai.apiKey,
        temperature: 0.1, // Very low temperature for consistent, accurate outputs
        modelName: config.openai.model, // Use configured model
        maxTokens: 1000, // Reduced for faster processing
    });
    // Test OpenAI connection first
    try {
        const testResponse = await llm.invoke([new messages_1.HumanMessage('Hello, this is a test. Please respond with "OK"')]);
    }
    catch (testError) {
        console.warn('OpenAI connection test failed, switching to optimized local analysis.');
        return Promise.all(resumes.map((resume, index) => generateOptimizedLocalAnalysis(resume, jobDescription, index)));
    }
    // Set up the output parser
    const parser = output_parsers_1.StructuredOutputParser.fromZodSchema(outputSchema);
    const formatInstructions = parser.getFormatInstructions();
    // Process resumes in parallel for maximum speed - no batching delays
    const results = [];
    // Process all resumes in parallel for maximum speed
    const analysisPromises = resumes.map((resume, index) => analyzeOneResumeOptimized(llm, resume, jobDescription, formatInstructions, index)
        .catch(error => {
        console.error(`Error analyzing resume ${index + 1}:`, error);
        return generateOptimizedLocalAnalysis(resume, jobDescription, index);
    }));
    const allResults = await Promise.all(analysisPromises);
    results.push(...allResults);
    return results;
}
/**
 * Check if an error is related to OpenAI quota or rate limits
 */
function isQuotaError(error) {
    const errorMessage = error?.message || '';
    const errorName = error?.name || '';
    const errorCode = error?.code || '';
    return (errorMessage.includes('exceeded your current quota') ||
        errorMessage.includes('rate limit') ||
        errorMessage.includes('429') ||
        errorMessage.includes('insufficient_quota') ||
        errorMessage.includes('billing') ||
        errorMessage.includes('payment') ||
        errorMessage.includes('invalid_api_key') ||
        errorMessage.includes('authentication') ||
        errorName === 'InsufficientQuotaError' ||
        errorName === 'RateLimitError' ||
        errorCode === 'insufficient_quota' ||
        errorCode === 'rate_limit_exceeded');
}
/**
 * Check if API key is valid and non-empty
 */
function isValidApiKey(apiKey) {
    if (!apiKey) {
        return false;
    }
    if (apiKey.length < 10) {
        return false;
    }
    if (apiKey.includes('your_api_key') || apiKey.includes('sk-') === false) {
        return false;
    }
    return true;
}
/**
 * Generate optimized local analysis when OpenAI is unavailable
 * Enhanced for accuracy and speed
 */
function generateOptimizedLocalAnalysis(resume, jobDescription, index) {
    // Extract and validate actual skills from resume
    const resumeSkills = extractValidatedSkills(resume);
    const jdSkills = extractValidatedSkills(jobDescription);
    // Find actual skill matches (not just keyword presence)
    const skillMatches = jdSkills.filter(skill => resumeSkills.includes(skill));
    const skillMatchRatio = jdSkills.length > 0 ? (skillMatches.length / jdSkills.length) : 0;
    // Extract relevant keywords with context validation
    const jdKeywords = extractContextualKeywords(jobDescription);
    const resumeKeywords = extractContextualKeywords(resume);
    const matchingKeywords = jdKeywords.filter(kw => resumeKeywords.includes(kw));
    const keywordMatchRatio = jdKeywords.length > 0 ? (matchingKeywords.length / jdKeywords.length) : 0;
    // Analyze resume structure and content
    const resumeAnalysis = analyzeResumeStructure(resume, jobDescription, skillMatches, matchingKeywords);
    // Calculate accurate score based on validated matches
    const skillScore = Math.round(skillMatchRatio * 50); // 50% weight on validated skills
    const keywordScore = Math.round(keywordMatchRatio * 30); // 30% weight on contextual keywords
    const structureScore = Math.min(20, resumeAnalysis.structureScore); // 20% weight on structure
    const score = Math.min(100, Math.max(0, skillScore + keywordScore + structureScore));
    return {
        score,
        goodPoints: resumeAnalysis.goodPoints,
        badPoints: resumeAnalysis.badPoints,
        summary: resumeAnalysis.summary,
        relevanceLevel: getRelevanceLevel(score),
        riskFactors: resumeAnalysis.riskFactors,
        recommendedActions: resumeAnalysis.recommendedActions
    };
}
/**
 * Extract and validate actual skills from text with context checking
 */
function extractValidatedSkills(text) {
    const skillPatterns = [
        // Programming Languages with context validation
        { skill: 'javascript', pattern: /\b(?:javascript|js|es6|es2015|node\.js|react|vue|angular|typescript)\b/i },
        { skill: 'typescript', pattern: /\b(?:typescript|ts|\.tsx?)\b/i },
        { skill: 'python', pattern: /\b(?:python|py|django|flask|pandas|numpy|scikit-learn|tensorflow|pytorch)\b/i },
        { skill: 'java', pattern: /\b(?:java|spring|hibernate|maven|gradle|junit|android)\b/i },
        { skill: 'c++', pattern: /\b(?:c\+\+|cpp|stl|boost|qt)\b/i },
        { skill: 'c#', pattern: /\b(?:c#|\.net|asp\.net|entity framework|linq|wpf|winforms)\b/i },
        { skill: 'go', pattern: /\b(?:go|golang|gin|echo|gorilla|cobra)\b/i },
        { skill: 'rust', pattern: /\b(?:rust|cargo|crates\.io)\b/i },
        { skill: 'php', pattern: /\b(?:php|laravel|symfony|wordpress|drupal)\b/i },
        { skill: 'ruby', pattern: /\b(?:ruby|rails|sinatra|gem|bundler)\b/i },
        // Frontend Technologies
        { skill: 'react', pattern: /\b(?:react|jsx|redux|next\.js|gatsby|create-react-app)\b/i },
        { skill: 'angular', pattern: /\b(?:angular|ng-|angular-cli|rxjs|zone\.js)\b/i },
        { skill: 'vue', pattern: /\b(?:vue|vuex|nuxt\.js|vue-cli)\b/i },
        { skill: 'html', pattern: /\b(?:html5?|semantic|accessibility|seo)\b/i },
        { skill: 'css', pattern: /\b(?:css3?|sass|scss|less|stylus|postcss)\b/i },
        // Backend Technologies
        { skill: 'node.js', pattern: /\b(?:node\.js|express|koa|fastify|pm2|nodemon)\b/i },
        { skill: 'django', pattern: /\b(?:django|djangorest|admin|orm|migrations)\b/i },
        { skill: 'flask', pattern: /\b(?:flask|jinja2|werkzeug|blueprint)\b/i },
        { skill: 'spring', pattern: /\b(?:spring|boot|mvc|data|security|cloud)\b/i },
        // Databases
        { skill: 'sql', pattern: /\b(?:sql|mysql|postgresql|sqlite|oracle|sql server|stored procedures|joins|indexes)\b/i },
        { skill: 'mongodb', pattern: /\b(?:mongodb|mongoose|aggregation|replica set|sharding)\b/i },
        { skill: 'redis', pattern: /\b(?:redis|cache|pub\/sub|sentinel|cluster)\b/i },
        // Cloud & DevOps
        { skill: 'aws', pattern: /\b(?:aws|amazon|ec2|s3|lambda|rds|cloudfront|route53|iam|vpc)\b/i },
        { skill: 'azure', pattern: /\b(?:azure|microsoft|app service|functions|cosmos db|blob storage)\b/i },
        { skill: 'docker', pattern: /\b(?:docker|container|kubernetes|k8s|helm|dockerfile|docker-compose)\b/i },
        { skill: 'kubernetes', pattern: /\b(?:kubernetes|k8s|pods|services|deployments|helm|kubectl)\b/i },
        // Testing
        { skill: 'testing', pattern: /\b(?:jest|mocha|junit|pytest|cypress|selenium|playwright|tdd|bdd|unit test|integration test)\b/i },
        // Other Technologies
        { skill: 'git', pattern: /\b(?:git|github|gitlab|bitbucket|version control|merge|branch|pull request)\b/i },
        { skill: 'api', pattern: /\b(?:rest|graphql|api|endpoints|http|json|xml|soap|swagger|openapi)\b/i },
        { skill: 'microservices', pattern: /\b(?:microservices|service mesh|istio|api gateway|load balancer)\b/i },
        { skill: 'agile', pattern: /\b(?:agile|scrum|kanban|sprint|retrospective|standup|user story)\b/i },
        { skill: 'machine learning', pattern: /\b(?:machine learning|ml|ai|deep learning|neural networks|tensorflow|pytorch|scikit-learn)\b/i }
    ];
    const validatedSkills = [];
    skillPatterns.forEach(({ skill, pattern }) => {
        if (pattern.test(text)) {
            validatedSkills.push(skill);
        }
    });
    return [...new Set(validatedSkills)]; // Remove duplicates
}
/**
 * Extract contextual keywords with better validation
 */
function extractContextualKeywords(text) {
    const contextualPatterns = [
        // Experience patterns
        { keyword: 'years of experience', pattern: /\b\d+\+?\s*years?\s*of\s*experience\b/i },
        { keyword: 'senior', pattern: /\b(?:senior|lead|principal|architect)\b/i },
        { keyword: 'junior', pattern: /\b(?:junior|entry|associate|graduate)\b/i },
        // Education patterns
        { keyword: 'degree', pattern: /\b(?:bachelor|master|phd|degree|university|college)\b/i },
        { keyword: 'certification', pattern: /\b(?:certification|certified|license|accreditation)\b/i },
        // Role patterns
        { keyword: 'developer', pattern: /\b(?:developer|programmer|coder|software engineer)\b/i },
        { keyword: 'full stack', pattern: /\b(?:full.?stack|fullstack|front.?end|back.?end)\b/i },
        { keyword: 'devops', pattern: /\b(?:devops|sre|site reliability|infrastructure)\b/i },
        // Methodology patterns
        { keyword: 'agile', pattern: /\b(?:agile|scrum|kanban|lean|waterfall)\b/i },
        { keyword: 'ci/cd', pattern: /\b(?:ci.?cd|continuous integration|continuous deployment|pipeline)\b/i },
        // Industry patterns
        { keyword: 'fintech', pattern: /\b(?:fintech|financial|banking|insurance|payments)\b/i },
        { keyword: 'healthcare', pattern: /\b(?:healthcare|medical|pharmaceutical|biotech)\b/i },
        { keyword: 'ecommerce', pattern: /\b(?:ecommerce|retail|shopping|marketplace)\b/i }
    ];
    const keywords = [];
    contextualPatterns.forEach(({ keyword, pattern }) => {
        if (pattern.test(text)) {
            keywords.push(keyword);
        }
    });
    return [...new Set(keywords)];
}
/**
 * Analyze resume structure and content for accurate assessment
 */
function analyzeResumeStructure(resume, jobDescription, skillMatches, matchingKeywords) {
    const resumeLower = resume.toLowerCase();
    const jdLower = jobDescription.toLowerCase();
    // Structural analysis
    const hasEducation = /(bachelor|master|phd|degree|university|college|school)/i.test(resume);
    const hasExperience = /(years? of experience|experience|worked|job|position|role)/i.test(resume);
    const hasSkills = /(skills|technologies|tools|frameworks|languages)/i.test(resume);
    const hasProjects = /(project|portfolio|github|developed|built|created)/i.test(resume);
    const hasCertifications = /(certification|certified|license)/i.test(resume);
    const hasLeadership = /(lead|managed|supervised|team|mentor)/i.test(resume);
    const hasQuantifiableAchievements = /(increased|improved|reduced|decreased|achieved|delivered|implemented)/i.test(resume);
    // Calculate structure score
    let structureScore = 0;
    if (hasEducation)
        structureScore += 3;
    if (hasExperience)
        structureScore += 4;
    if (hasSkills)
        structureScore += 2;
    if (hasProjects)
        structureScore += 3;
    if (hasCertifications)
        structureScore += 2;
    if (hasLeadership)
        structureScore += 2;
    if (hasQuantifiableAchievements)
        structureScore += 2;
    if (resume.length > 2000)
        structureScore += 2;
    // Generate accurate good points based on actual matches
    const goodPoints = [];
    if (skillMatches.length > 0) {
        const topSkills = skillMatches.slice(0, 3).join(', ');
        goodPoints.push(`Strong technical skills in ${topSkills} that directly match job requirements`);
    }
    if (matchingKeywords.length > 0) {
        goodPoints.push(`Demonstrates relevant experience with ${matchingKeywords.length} key job requirements`);
    }
    if (hasExperience && isRelevantExperience(resume, jobDescription)) {
        goodPoints.push('Shows relevant professional experience in the target domain');
    }
    if (hasEducation && isRelevantEducation(resume, jobDescription)) {
        goodPoints.push('Educational background aligns with role requirements');
    }
    if (hasProjects && isRelevantProjects(resume, jobDescription)) {
        goodPoints.push('Includes relevant project examples demonstrating technical capabilities');
    }
    if (hasQuantifiableAchievements) {
        goodPoints.push('Resume includes measurable achievements showing impact and results');
    }
    if (hasLeadership) {
        goodPoints.push('Demonstrates leadership experience indicating growth potential');
    }
    // Generate accurate bad points based on actual gaps
    const badPoints = [];
    if (skillMatches.length === 0) {
        badPoints.push('No required technical skills found in resume');
    }
    if (matchingKeywords.length === 0) {
        badPoints.push('No relevant keywords or experience matching job requirements');
    }
    if (!hasExperience || !isRelevantExperience(resume, jobDescription)) {
        badPoints.push('Limited relevant work experience for the position');
    }
    if (!hasEducation || !isRelevantEducation(resume, jobDescription)) {
        badPoints.push('Educational background may not provide adequate foundation');
    }
    if (!hasProjects || !isRelevantProjects(resume, jobDescription)) {
        badPoints.push('No portfolio or project examples demonstrating technical skills');
    }
    if (!hasQuantifiableAchievements) {
        badPoints.push('Resume lacks specific, measurable achievements');
    }
    if (resume.length < 1000) {
        badPoints.push('Resume appears brief and may lack sufficient detail');
    }
    // Ensure we have at least some points
    if (goodPoints.length === 0) {
        goodPoints.push('Resume format is professional and well-structured');
    }
    if (badPoints.length === 0) {
        badPoints.push('Limited alignment with specific job requirements');
    }
    // Generate summary
    const summary = generateAccurateSummary(resume, skillMatches, matchingKeywords, hasExperience, hasEducation);
    // Generate risk factors and recommendations
    const riskFactors = generateRiskFactors(skillMatches, matchingKeywords, hasExperience, hasEducation);
    const recommendedActions = generateRecommendedActions(skillMatches, matchingKeywords, hasExperience, hasEducation);
    return {
        goodPoints: goodPoints.slice(0, 5),
        badPoints: badPoints.slice(0, 5),
        structureScore,
        summary,
        riskFactors,
        recommendedActions
    };
}
/**
 * Generate accurate summary based on validated data
 */
function generateAccurateSummary(resume, skillMatches, matchingKeywords, hasExperience, hasEducation) {
    const strengths = [];
    const weaknesses = [];
    if (skillMatches.length > 0) {
        strengths.push(`has ${skillMatches.length} relevant technical skills`);
    }
    if (matchingKeywords.length > 0) {
        strengths.push(`matches ${matchingKeywords.length} key requirements`);
    }
    if (hasExperience) {
        strengths.push('shows relevant work experience');
    }
    if (hasEducation) {
        strengths.push('has relevant educational background');
    }
    if (skillMatches.length === 0) {
        weaknesses.push('lacks required technical skills');
    }
    if (matchingKeywords.length === 0) {
        weaknesses.push('no keyword alignment with job requirements');
    }
    if (!hasExperience) {
        weaknesses.push('limited relevant work experience');
    }
    if (!hasEducation) {
        weaknesses.push('educational background may not align');
    }
    const strengthText = strengths.length > 0 ? `Strengths: ${strengths.join(', ')}. ` : '';
    const weaknessText = weaknesses.length > 0 ? `Areas for improvement: ${weaknesses.join(', ')}.` : '';
    return `${strengthText}${weaknessText}`;
}
/**
 * Generate risk factors based on actual gaps
 */
function generateRiskFactors(skillMatches, matchingKeywords, hasExperience, hasEducation) {
    const risks = [];
    if (skillMatches.length === 0) {
        risks.push('No required technical skills found');
    }
    if (matchingKeywords.length === 0) {
        risks.push('No relevant experience matching job requirements');
    }
    if (!hasExperience) {
        risks.push('Limited professional experience');
    }
    if (!hasEducation) {
        risks.push('Educational background may be insufficient');
    }
    return risks.length > 0 ? risks : ['Standard screening recommended'];
}
/**
 * Generate recommended actions based on analysis
 */
function generateRecommendedActions(skillMatches, matchingKeywords, hasExperience, hasEducation) {
    const actions = [];
    if (skillMatches.length === 0) {
        actions.push('Technical assessment required');
    }
    if (matchingKeywords.length === 0) {
        actions.push('Detailed interview to assess fit');
    }
    if (!hasExperience) {
        actions.push('Verify experience through references');
    }
    if (!hasEducation) {
        actions.push('Consider alternative qualifications');
    }
    return actions.length > 0 ? actions : ['Standard interview process'];
}
/**
 * Get relevance level based on score
 */
function getRelevanceLevel(score) {
    if (score >= 80)
        return 'Highly Relevant';
    if (score >= 60)
        return 'Moderately Relevant';
    if (score >= 30)
        return 'Low Relevance';
    return 'Not Relevant';
}
/**
 * Check if education is relevant to the job
 */
function isRelevantEducation(resume, jobDescription) {
    const resumeLower = resume.toLowerCase();
    const jdLower = jobDescription.toLowerCase();
    const technicalDegrees = ['computer science', 'software engineering', 'information technology', 'data science', 'engineering'];
    const hasTechnicalDegree = technicalDegrees.some(degree => resumeLower.includes(degree));
    const jdRequiresTechnical = technicalDegrees.some(degree => jdLower.includes(degree));
    return hasTechnicalDegree && jdRequiresTechnical;
}
/**
 * Check if experience is relevant to the job
 */
function isRelevantExperience(resume, jobDescription) {
    const resumeSkills = extractValidatedSkills(resume);
    const jdSkills = extractValidatedSkills(jobDescription);
    const skillOverlap = resumeSkills.filter(skill => jdSkills.includes(skill));
    const relevantTitles = ['developer', 'engineer', 'programmer', 'software', 'full stack', 'frontend', 'backend'];
    const hasRelevantTitle = relevantTitles.some(title => resume.toLowerCase().includes(title));
    return skillOverlap.length > 0 || hasRelevantTitle;
}
/**
 * Check if projects are relevant to the job
 */
function isRelevantProjects(resume, jobDescription) {
    const resumeSkills = extractValidatedSkills(resume);
    const jdSkills = extractValidatedSkills(jobDescription);
    const skillOverlap = resumeSkills.filter(skill => jdSkills.includes(skill));
    const projectKeywords = ['project', 'portfolio', 'github', 'developed', 'built', 'created', 'application', 'website', 'app'];
    const hasProjectKeywords = projectKeywords.some(keyword => resume.toLowerCase().includes(keyword));
    return skillOverlap.length > 0 && hasProjectKeywords;
}
/**
 * Analyze a single resume with optimized processing
 */
async function analyzeOneResumeOptimized(llm, resume, jobDescription, formatInstructions, index) {
    // Optimize input length for faster processing - reduced from 8000 to 4000
    const maxChars = 4000; // Significantly reduced for faster processing
    const resumeText = resume.length > maxChars ?
        resume.substring(0, maxChars) + "... [truncated for speed]" :
        resume;
    const jdText = jobDescription.length > maxChars / 2 ?
        jobDescription.substring(0, maxChars / 2) + "... [truncated for speed]" :
        jobDescription;
    // Optimized prompt for faster processing - shorter and more focused
    const prompt = `
Analyze this resume against the job description. Provide a concise analysis.

JOB: ${jdText}

RESUME: ${resumeText}

Requirements: Score (0-100), 3-4 good points, 3-4 bad points. Be specific and evidence-based.

${formatInstructions}
`.trim();
    try {
        const response = await llm.invoke([new messages_1.HumanMessage(prompt)]);
        const content = response.content;
        try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const jsonContent = jsonMatch[0];
                const parsed = JSON.parse(jsonContent);
                const validationResult = outputSchema.safeParse(parsed);
                if (validationResult.success) {
                    return validationResult.data;
                }
                else {
                    console.warn(`Schema validation failed for resume ${index + 1}:`, validationResult.error);
                    return {
                        score: typeof parsed.score === 'number' ?
                            Math.max(0, Math.min(100, parsed.score)) : 50,
                        goodPoints: Array.isArray(parsed.goodPoints) ?
                            parsed.goodPoints.slice(0, 4) : ['Experience appears relevant'],
                        badPoints: Array.isArray(parsed.badPoints) ?
                            parsed.badPoints.slice(0, 4) : ['Analysis incomplete'],
                        summary: typeof parsed.summary === 'string' ?
                            parsed.summary : 'No summary provided',
                        relevanceLevel: 'Moderately Relevant',
                        riskFactors: ['Analysis validation failed'],
                        recommendedActions: ['Manual review recommended']
                    };
                }
            }
            else {
                throw new Error('No JSON found in response');
            }
        }
        catch (parseError) {
            console.error(`Error parsing LLM response for resume ${index + 1}:`, parseError);
            throw parseError;
        }
    }
    catch (error) {
        console.error(`Error analyzing resume ${index + 1}:`, error);
        throw error;
    }
}
