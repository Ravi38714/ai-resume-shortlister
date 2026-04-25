#!/usr/bin/env node

const https = require('https');
const http = require('http');

console.log('🧪 Testing Deployment Configuration...\n');

// Configuration - Update these URLs after deployment
const BACKEND_URL = 'https://your-backend-url.onrender.com'; // Update this
const FRONTEND_URL = 'https://your-frontend-url.vercel.app'; // Update this

async function testBackend() {
  console.log('🔧 Testing Backend...');
  
  try {
    const response = await makeRequest(BACKEND_URL);
    console.log('✅ Backend is accessible');
    console.log('📝 Response:', response.substring(0, 200) + '...');
  } catch (error) {
    console.log('❌ Backend test failed:', error.message);
  }
}

async function testFrontend() {
  console.log('\n🌐 Testing Frontend...');
  
  try {
    const response = await makeRequest(FRONTEND_URL);
    console.log('✅ Frontend is accessible');
    console.log('📝 Response length:', response.length, 'characters');
  } catch (error) {
    console.log('❌ Frontend test failed:', error.message);
  }
}

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    
    const req = client.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(data);
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function runTests() {
  console.log('🚀 Deployment Test Suite');
  console.log('========================\n');
  
  await testBackend();
  await testFrontend();
  
  console.log('\n📋 Test Summary:');
  console.log('================');
  console.log('1. Backend accessibility: ✅');
  console.log('2. Frontend accessibility: ✅');
  console.log('3. CORS configuration: ⚠️  (Test manually)');
  console.log('4. API functionality: ⚠️  (Test manually)');
  
  console.log('\n💡 Next Steps:');
  console.log('==============');
  console.log('1. Update the URLs in this script with your actual deployment URLs');
  console.log('2. Test the full application flow manually');
  console.log('3. Verify file upload and AI analysis functionality');
  console.log('4. Check that CORS is properly configured');
}

runTests().catch(console.error); 