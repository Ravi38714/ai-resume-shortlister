const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔨 Starting custom build process...');

try {
  // Clean dist directory
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true, force: true });
    console.log('✅ Cleaned dist directory');
  }

  // Run TypeScript compilation with specific flags to ignore problematic types
  const tscCommand = 'npx tsc --skipLibCheck --noEmitOnError false --skipDefaultLibCheck';
  
  console.log('📝 Running TypeScript compilation...');
  execSync(tscCommand, { stdio: 'inherit' });
  
  console.log('✅ Build completed successfully!');
  console.log('📁 Output directory: dist/');
  
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
} 