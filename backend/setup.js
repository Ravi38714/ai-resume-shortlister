#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 AI Resume Shortlister - Backend Setup');
console.log('==========================================\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envExists = fs.existsSync(envPath);

if (envExists) {
  console.log('✅ .env file already exists');
  console.log('📝 Current .env contents:');
  console.log('------------------------');
  const envContent = fs.readFileSync(envPath, 'utf8');
  console.log(envContent);
  console.log('------------------------\n');
} else {
  console.log('❌ .env file not found');
  console.log('📝 Creating .env file from template...\n');
  
  const envTemplate = `# Database
MONGODB_URI=mongodb://localhost:27017/resume-shortlister

# OpenAI API
OPENAI_API_KEY=your_openai_api_key_here

# Server
PORT=3002
NODE_ENV=development

# CORS Origins (comma-separated)
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
`;

  fs.writeFileSync(envPath, envTemplate);
  console.log('✅ .env file created successfully!\n');
}

console.log('🔧 Next Steps:');
console.log('1. Edit the .env file in the backend directory');
console.log('2. Replace "your_openai_api_key_here" with your actual OpenAI API key');
console.log('3. Get your OpenAI API key from: https://platform.openai.com/api-keys');
console.log('4. Make sure your API key starts with "sk-"');
console.log('5. Run "npm run dev" to start the development server\n');

console.log('💡 Tips:');
console.log('- The OpenAI API key is required for AI-powered resume analysis');
console.log('- Without a valid API key, the system will use basic keyword matching');
console.log('- MongoDB is optional - analysis results will still be returned without it');
console.log('- For production, set NODE_ENV=production\n');

console.log('🔍 To test your setup:');
console.log('1. Start the backend: npm run dev:backend');
console.log('2. Start the frontend: npm run dev:frontend');
console.log('3. Visit http://localhost:3000');
console.log('4. Use the "Test Backend Connection" button to verify setup\n'); 