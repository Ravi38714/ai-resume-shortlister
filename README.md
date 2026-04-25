# AI Resume Shortlister

An AI-powered application that helps you shortlist resumes by matching them against job descriptions using OpenAI's GPT models.

## 🏗️ Project Structure

```
ai-resume-shortlister/
├── frontend/          # Next.js React application
├── backend/           # Node.js Hono API server
├── package.json       # Root package.json for monorepo
└── README.md
```

## 🚀 Quick Start

### Local Development

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Set up environment variables:**
   ```bash
   # Run the setup script to create .env files
   npm run setup
   
   # Or manually create the files:
   # - Copy `backend/env.example` to `backend/.env`
   # - Copy `frontend/env.example` to `frontend/.env.local`
   # - Fill in your API keys and configuration
   ```

3. **Configure OpenAI API Key:**
   - Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
   - Edit `backend/.env` and replace `your_openai_api_key_here` with your actual key
   - Make sure your key starts with `sk-`

4. **Run both frontend and backend:**
   ```bash
   npm run dev
   ```

5. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3002

## 🔧 Troubleshooting

### OpenAI API Issues

If you see the message "Some results were generated using basic keyword matching", it means:

1. **No API Key**: The `OPENAI_API_KEY` is not set in your `.env` file
2. **Invalid API Key**: The key format is incorrect or invalid
3. **Quota Exceeded**: Your OpenAI account has insufficient credits
4. **Rate Limited**: Too many requests in a short time

**Solutions:**
- Check your `.env` file has a valid OpenAI API key
- Verify your key starts with `sk-`
- Add credits to your OpenAI account
- Wait a few minutes and try again

### Backend Connection Issues

If the frontend can't connect to the backend:

1. **Backend not running**: Start with `npm run dev:backend`
2. **Port conflicts**: Check if port 3002 is available
3. **CORS issues**: Verify `ALLOWED_ORIGINS` in backend `.env`

### File Upload Issues

- Only PDF and DOCX files are supported
- Maximum file size is not limited (consider adding limits for production)
- Ensure files are not corrupted or password-protected

## 🌐 Deployment

### 🚀 Quick Start Deployment

**Recommended Setup:**
- **Backend**: Render (free tier)
- **Frontend**: Vercel (free tier)  
- **Database**: MongoDB Atlas (free tier)

### 📋 Pre-Deployment Checklist

Run the deployment script to check your setup:
```bash
# Windows
.\deploy.bat

# Linux/Mac
./deploy.sh
```

### 📖 Detailed Deployment Guide

For complete step-by-step instructions, see:
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Comprehensive deployment guide
- **[DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)** - Quick checklist

### 🔧 Required Services

1. **MongoDB Atlas** - Database hosting
   - Free tier: 512MB storage
   - [Sign up here](https://www.mongodb.com/atlas)

2. **Render** - Backend hosting
   - Free tier: 750 hours/month
   - [Sign up here](https://render.com)

3. **Vercel** - Frontend hosting
   - Free tier: 100GB bandwidth/month

### ⚡ Quick Deployment Commands

```bash
# 1. Push to GitHub
git add .
git commit -m "Ready for deployment"
git remote add origin <your-github-repo-url>
git push -u origin main

# 2. Follow the deployment guides above
# 3. Set up environment variables in your hosting platforms
```

## 🔧 Environment Variables

### Backend (.env)
```env
MONGODB_URI=mongodb://localhost:27017/resume-shortlister
OPENAI_API_KEY=your_openai_api_key_here
PORT=3002
NODE_ENV=production
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3002
# For production, use your Render backend URL:
# NEXT_PUBLIC_API_URL=https://your-backend-name.onrender.com
```

## 📦 Available Scripts

- `npm run dev` - Run both frontend and backend in development
- `npm run dev:backend` - Run only backend
- `npm run dev:frontend` - Run only frontend
- `npm run build` - Build both frontend and backend
- `npm run install:all` - Install dependencies for all packages
- `npm run setup` - Set up environment files and configuration

## 🛠️ Tech Stack

### Frontend
- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Axios

### Backend
- Node.js
- Hono (web framework)
- TypeScript
- MongoDB
- OpenAI API
- LangChain
