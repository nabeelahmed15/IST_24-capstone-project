# RakshaSetu - Netlify Deployment Guide

## Overview
This guide explains how to host RakshaSetu on Netlify (frontend) and a serverless backend.

---

## **OPTION 1: Frontend Only on Netlify (Recommended for Quick Start)**

### Step 1: Create a GitHub Repository
```bash
git init
git add .
git commit -m "Initial commit: RakshaSetu with improved UI"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/rakshasetu.git
git push -u origin main
```

### Step 2: Deploy to Netlify
1. Go to [netlify.com](https://netlify.com)
2. Click **"Add new site"** → **"Import an existing project"**
3. Select **GitHub** and authorize
4. Choose your `rakshasetu` repository
5. Build settings:
   - **Build command**: `npm run build` (or leave empty)
   - **Publish directory**: `.` (root folder)
6. Click **Deploy**

### Step 3: Configure Environment Variables
In Netlify:
1. Go to **Site settings** → **Build & deploy** → **Environment**
2. Add variable:
   - `REACT_APP_API_URL`: Your backend URL (from Step 4 below)

---

## **OPTION 2: Deploy Backend Separately (Required for Full Features)**

### Backend Deployment on Render.com (FREE)

#### Step A: Prepare Backend for Render
1. Create a GitHub repo for backend (or use same repo)
2. Create `server.js` at root (already done ✓)
3. Update `package.json`:

```json
{
  "name": "rakshasetu-backend",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "engines": {
    "node": "18"
  },
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.7.2",
    "cors": "^2.8.5"
  }
}
```

#### Step B: Deploy on Render.com
1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Click **New** → **Web Service**
4. Connect your GitHub repository
5. Configure:
   - **Name**: `rakshasetu-api`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free (Recommended)
6. Click **Deploy**
7. Copy your URL: `https://rakshasetu-api.onrender.com`

---

## **OPTION 3: Full Stack on Vercel (Alternative)**

### Deploy Everything on Vercel
1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub project
3. Add `vercel.json` config file

#### Create `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".",
  "framework": "static",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/"
    }
  ]
}
```

---

## **Step-by-Step Netlify Deployment**

### 1️⃣ Initialize Git
```bash
cd "c:\Users\Nabeel ahmed\OneDrive\Desktop\8th sem\IST_24-capstone-project"
git init
git add .
git commit -m "RakshaSetu with enhanced UI"
```

### 2️⃣ Push to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/rakshasetu.git
git branch -M main
git push -u origin main
```

### 3️⃣ Connect to Netlify
- Visit [app.netlify.com](https://app.netlify.com)
- Click **"Add new site"** → **"Import an existing project"**
- Select GitHub
- Choose repository
- Click **Deploy site**

### 4️⃣ Your Site Goes Live! 🚀
- Netlify URL: `https://YOUR-SITE-NAME.netlify.app`
- Frontend is now hosted!

---

## **Connecting Frontend to Backend**

### Update `tourist.html` API Endpoint:
```javascript
const API_BASE = 'https://rakshasetu-api.onrender.com';
```

### Update `admin.html` WebSocket:
```javascript
const socket = io('https://rakshasetu-api.onrender.com');
```

---

## **Alternative Hosting Options**

| Platform | Free Tier | Best For | WebSocket Support |
|----------|-----------|----------|-------------------|
| **Netlify** | ✅ 100GB/mo | Frontend | No (use serverless) |
| **Render.com** | ✅ 750 hrs/mo | Backend | ✅ Yes |
| **Railway.app** | ✅ $5/mo | Backend | ✅ Yes |
| **Heroku** | ❌ Paid only | Backend | ✅ Yes |
| **Vercel** | ✅ Generous | Frontend + Functions | Limited |
| **GitHub Pages** | ✅ Free | Frontend | No |

---

## **Complete Deployment Checklist**

- [ ] Push code to GitHub
- [ ] Create Netlify account
- [ ] Connect GitHub to Netlify
- [ ] Deploy frontend
- [ ] Create Render.com account
- [ ] Deploy backend on Render
- [ ] Update API URLs in frontend code
- [ ] Test all features
- [ ] Enable CORS on backend
- [ ] Monitor deployment logs

---

## **Troubleshooting**

### Build Fails on Netlify
```bash
# Check netlify.toml is in root directory
# Ensure all HTML files are in root
# Delete node_modules locally and node_modules from publish directory
```

### WebSocket Connection Issues
```javascript
// Add CORS to your server.js
const io = require('socket.io')(server, {
  cors: {
    origin: "https://yournetlifysite.netlify.app",
    methods: ["GET", "POST"]
  }
});
```

### API Calls Failing
- Check backend is running on Render
- Verify API URL in frontend matches Render URL
- Check browser console for CORS errors

---

## **Performance Tips**

1. **Optimize Images**: Use WebP format
2. **Minify CSS/JS**: Netlify does this automatically
3. **Enable Gzip**: Netlify does this automatically
4. **Use CDN**: Netlify provides global CDN
5. **Monitor Bundle Size**: Keep under 1MB

---

## **Monitoring & Logs**

### Netlify Logs
- Netlify Dashboard → Deploys → Click deploy → Logs

### Render Logs
- Render Dashboard → Services → Your App → Logs

---

## **Need Help?**

- Netlify Docs: https://docs.netlify.com
- Render Docs: https://render.com/docs
- Socket.io CORS: https://socket.io/docs/v4/handling-cors/
