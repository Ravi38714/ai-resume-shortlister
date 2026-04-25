#!/bin/bash
echo "🧪 Testing build process..."
echo "1. Installing dependencies..."
npm install

echo "2. Building TypeScript..."
npm run build

echo "3. Checking if dist/index.js exists..."
if [ -f "dist/index.js" ]; then
    echo "✅ Build successful! dist/index.js exists"
    echo "4. Testing start command..."
    echo "   (This will start the server - press Ctrl+C to stop)"
    npm start
else
    echo "❌ Build failed! dist/index.js not found"
    exit 1
fi 