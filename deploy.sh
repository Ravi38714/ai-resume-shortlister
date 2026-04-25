#!/bin/bash

# AI Resume Shortlister Deployment Script
# This script helps prepare your project for deployment

echo "🚀 AI Resume Shortlister Deployment Setup"
echo "=========================================="

# Check if we're in the right directory
if [ ! -f "package.json" ] || [ ! -d "frontend" ] || [ ! -d "backend" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "❌ Error: Git repository not found. Please initialize git first:"
    echo "   git init"
    echo "   git add ."
    echo "   git commit -m 'Initial commit'"
    exit 1
fi

echo "✅ Project structure verified"

# Check for environment files
echo ""
echo "📋 Environment Files Check:"
if [ -f "backend/.env" ]; then
    echo "✅ Backend .env file exists"
else
    echo "⚠️  Backend .env file missing"
    echo "   Please create backend/.env from backend/env.example"
fi

if [ -f "frontend/.env.local" ]; then
    echo "✅ Frontend .env.local file exists"
else
    echo "⚠️  Frontend .env.local file missing"
    echo "   Please create frontend/.env.local from frontend/env.example"
fi

# Check dependencies
echo ""
echo "📦 Dependencies Check:"
if [ -f "backend/node_modules/.package-lock.json" ]; then
    echo "✅ Backend dependencies installed"
else
    echo "⚠️  Backend dependencies not installed"
    echo "   Run: cd backend && npm install"
fi

if [ -f "frontend/node_modules/.package-lock.json" ]; then
    echo "✅ Frontend dependencies installed"
else
    echo "⚠️  Frontend dependencies not installed"
    echo "   Run: cd frontend && npm install"
fi

# Test builds
echo ""
echo "🔨 Build Tests:"
echo "Testing backend build..."
cd backend
if npm run build > /dev/null 2>&1; then
    echo "✅ Backend builds successfully"
else
    echo "❌ Backend build failed"
    echo "   Run: cd backend && npm run build"
fi
cd ..

echo "Testing frontend build..."
cd frontend
if npm run build > /dev/null 2>&1; then
    echo "✅ Frontend builds successfully"
else
    echo "❌ Frontend build failed"
    echo "   Run: cd frontend && npm run build"
fi
cd ..

echo ""
echo "🎯 Deployment Checklist:"
echo "========================"
echo "1. ✅ Project structure verified"
echo "2. 📋 Environment files checked"
echo "3. 📦 Dependencies checked"
echo "4. 🔨 Build tests completed"
echo ""
echo "📚 Next Steps:"
echo "=============="
echo "1. Push your code to GitHub:"
echo "   git remote add origin <your-github-repo-url>"
echo "   git push -u origin main"
echo ""
echo "2. Follow the deployment guide in DEPLOYMENT.md"
echo ""
echo "3. Required services:"
echo "   - MongoDB Atlas (database)"
echo "   - Render (backend hosting)"
echo "   - Vercel (frontend hosting)"
echo "   - OpenAI API key"
echo ""
echo "4. Environment variables needed:"
echo "   Backend (Render):"
echo "   - MONGODB_URI"
echo "   - OPENAI_API_KEY"
echo "   - ALLOWED_ORIGINS"
echo ""
echo "   Frontend (Vercel):"
echo "   - NEXT_PUBLIC_API_URL"
echo ""
echo "🎉 Ready for deployment!" 