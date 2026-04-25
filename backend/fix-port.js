#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing port configuration...');

const envPath = path.join(__dirname, '.env');
const envContent = fs.readFileSync(envPath, 'utf8');

// Replace PORT=3000 with PORT=3002
const fixedContent = envContent.replace(/PORT=3000/g, 'PORT=3002');

if (envContent !== fixedContent) {
  fs.writeFileSync(envPath, fixedContent);
  console.log('✅ Port configuration fixed: PORT=3002');
} else {
  console.log('✅ Port configuration is already correct');
}

console.log('\n📝 Current .env configuration:');
console.log('------------------------');
console.log(fixedContent);
console.log('------------------------\n');

console.log('🚀 Now you can start the backend:');
console.log('npm run dev'); 