# 🚀 RakshaSetu Deployment Guide

## Deploy to Render.com (with WebSocket support)

### Step 1: Prepare Your Code
Your code is already pushed to GitHub with the correct structure:
- ✅ `package.json` - Fixed with correct entry point (`server.js`)
- ✅ `Procfile` - Fixed for web service deployment
- ✅ `server.js` - Express + Socket.io server
- ✅ Static files in root (index.html, admin.html, tourist.html)

### Step 2: Deploy to Render.com

1. **Go to Render.com**
   - Visit https://render.com
   - Sign up/Login with your GitHub account

2. **Create a New Web Service**
   - Click "New" → "Web Service"
   - Connect your GitHub repository: `nabeelahmed15/IST_24-capstone-project`

3. **Configure the Service**
   - Name: `rakshasetu`
   - Branch: `main`
   - Runtime: `Node`
   - Build Command: `npm install`
   - Start Command: `node server.js`

4. **Click "Create Web Service"**

5. **Wait for Deployment**
   - It will install dependencies and start the server
   - Once deployed, you'll get a URL like: `https://rakshasetu.onrender.com`

### Step 3: Access Your App
- **Tourist App:** `https://your-app.onrender.com/tourist.html`
- **Admin Dashboard:** `https://your-app.onrender.com/admin.html`

---

## Alternative: Deploy to Netlify (Static Only)

If you only want static hosting (no WebSocket features):

1. Go to https://netlify.com
2. "Add new site" → "Import an existing project"
3. Select your GitHub repo
4. Build settings: Leave empty
5. Publish directory: `.` (root)
6. Deploy!

**Note:** WebSocket features (real-time tracking) won't work on Netlify - use Render.com for full functionality.

