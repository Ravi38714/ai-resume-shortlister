"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConfig = getConfig;
exports.validateOpenAIConfig = validateOpenAIConfig;
require("dotenv/config");
function getConfig() {
    const config = {
        mongodb: {
            uri: process.env.MONGODB_URI
        },
        openai: {
            apiKey: process.env.OPENAI_API_KEY,
            model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo'
        },
        server: {
            port: process.env.PORT ? parseInt(process.env.PORT) : 3002,
            nodeEnv: process.env.NODE_ENV || 'development',
            allowedOrigins: process.env.ALLOWED_ORIGINS
                ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
                : ['http://localhost:3000', 'http://localhost:3001']
        }
    };
    return config;
}
function validateOpenAIConfig() {
    const config = getConfig();
    if (!config.openai.apiKey) {
        console.error('❌ OPENAI_API_KEY is not set in environment variables');
        console.log('💡 Please create a .env file in the backend directory with:');
        console.log('   OPENAI_API_KEY=your_actual_openai_api_key_here');
        return false;
    }
    if (config.openai.apiKey.length < 10) {
        console.error('❌ OPENAI_API_KEY appears to be too short');
        return false;
    }
    if (config.openai.apiKey.includes('your_api_key') || !config.openai.apiKey.startsWith('sk-')) {
        console.error('❌ OPENAI_API_KEY appears to be a placeholder or invalid format');
        console.log('💡 Please replace with your actual OpenAI API key starting with "sk-"');
        return false;
    }
    console.log('✅ OpenAI configuration is valid');
    return true;
}
