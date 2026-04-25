@echo off
echo 🚀 AI Resume Shortlister Deployment Setup
echo ==========================================

REM Check if we're in the right directory
if not exist "package.json" (
    echo ❌ Error: Please run this script from the project root directory
    pause
    exit /b 1
)

if not exist "frontend" (
    echo ❌ Error: Frontend directory not found
    pause
    exit /b 1
)

if not exist "backend" (
    echo ❌ Error: Backend directory not found
    pause
    exit /b 1
)

REM Check if git is initialized
if not exist ".git" (
    echo ❌ Error: Git repository not found. Please initialize git first:
    echo    git init
    echo    git add .
    echo    git commit -m "Initial commit"
    pause
    exit /b 1
)

echo ✅ Project structure verified

REM Check for environment files
echo.
echo 📋 Environment Files Check:
if exist "backend\.env" (
    echo ✅ Backend .env file exists
) else (
    echo ⚠️  Backend .env file missing
    echo    Please create backend\.env from backend\env.example
)

if exist "frontend\.env.local" (
    echo ✅ Frontend .env.local file exists
) else (
    echo ⚠️  Frontend .env.local file missing
    echo    Please create frontend\.env.local from frontend\env.example
)

REM Check dependencies
echo.
echo 📦 Dependencies Check:
if exist "backend\node_modules\package-lock.json" (
    echo ✅ Backend dependencies installed
) else (
    echo ⚠️  Backend dependencies not installed
    echo    Run: cd backend ^&^& npm install
)

if exist "frontend\node_modules\package-lock.json" (
    echo ✅ Frontend dependencies installed
) else (
    echo ⚠️  Frontend dependencies not installed
    echo    Run: cd frontend ^&^& npm install
)

REM Test builds
echo.
echo 🔨 Build Tests:
echo Testing backend build...
cd backend
call npm run build >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend builds successfully
) else (
    echo ❌ Backend build failed
    echo    Run: cd backend ^&^& npm run build
)
cd ..

echo Testing frontend build...
cd frontend
call npm run build >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend builds successfully
) else (
    echo ❌ Frontend build failed
    echo    Run: cd frontend ^&^& npm run build
)
cd ..

echo.
echo 🎯 Deployment Checklist:
echo ========================
echo 1. ✅ Project structure verified
echo 2. 📋 Environment files checked
echo 3. 📦 Dependencies checked
echo 4. 🔨 Build tests completed
echo.
echo 📚 Next Steps:
echo ==============
echo 1. Push your code to GitHub:
echo    git remote add origin ^<your-github-repo-url^>
echo    git push -u origin main
echo.
echo 2. Follow the deployment guide in DEPLOYMENT.md
echo.
echo 3. Required services:
echo    - MongoDB Atlas (database)
echo    - Render (backend hosting)
echo    - Vercel (frontend hosting)
echo    - OpenAI API key
echo.
echo 4. Environment variables needed:
echo    Backend (Render):
echo    - MONGODB_URI
echo    - OPENAI_API_KEY
echo    - ALLOWED_ORIGINS
echo.
echo    Frontend (Vercel):
echo    - NEXT_PUBLIC_API_URL
echo.
echo 🎉 Ready for deployment!
pause 