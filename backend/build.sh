#!/bin/bash
set -e

echo "🧹 Cleaning up any existing files..."
rm -rf node_modules package-lock.json .npm

echo "📦 Installing dependencies..."
npm install

echo "🔨 Building the application..."
npm run build

echo "✅ Build completed successfully!" 