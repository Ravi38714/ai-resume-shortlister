#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🧪 Testing API Configuration...\n');

// Read the current API key
const backendEnvPath = path.join(__dirname, 'backend', '.env');
if (fs.existsSync(backendEnvPath)) {
  const envContent = fs.readFileSync(backendEnvPath, 'utf8');
  const apiKeyMatch = envContent.match(/OPENAI_API_KEY=(.+)/);
  
  if (apiKeyMatch) {
    const apiKey = apiKeyMatch[1];
    console.log('🔑 Current API Key:', apiKey.substring(0, 20) + '...');
    console.log('📝 Key Format Analysis:');
    
    if (apiKey.startsWith('sk-proj-')) {
      console.log('   ✅ Format: sk-proj- (Project-based key)');
      console.log('   ℹ️  This appears to be a project-specific API key');
    } else if (apiKey.startsWith('sk-')) {
      console.log('   ✅ Format: sk- (Standard OpenAI key)');
    } else {
      console.log('   ❌ Format: Unknown');
    }
    
    console.log(`   📏 Length: ${apiKey.length} characters`);
    
    // Test with standard OpenAI API
    console.log('\n🧪 Testing Standard OpenAI API...');
    testStandardOpenAI(apiKey);
    
  } else {
    console.log('❌ No API key found in .env file');
  }
} else {
  console.log('❌ Backend .env file not found');
}

async function testStandardOpenAI(apiKey) {
  try {
    const { OpenAI } = require('openai');
    
    const openai = new OpenAI({
      apiKey: apiKey,
    });
    
    console.log('   🔄 Testing chat completion...');
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: "Say 'Hello World'" }],
      max_tokens: 10
    });
    
    console.log('   ✅ Standard OpenAI API works!');
    console.log('   📝 Response:', response.choices[0].message.content);
    
  } catch (error) {
    console.log('   ❌ Standard OpenAI API failed:');
    console.log('   📝 Error:', error.message);
    
    if (error.message.includes('quota')) {
      console.log('   💡 Solution: Add credits to your OpenAI account');
    } else if (error.message.includes('invalid_api_key')) {
      console.log('   💡 Solution: Check your API key format');
    } else if (error.message.includes('rate_limit')) {
      console.log('   💡 Solution: Wait a few minutes and try again');
    }
  }
} 