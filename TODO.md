# RakshaSetu Deployment Plan - For Exam

## Goal: Make the full app work online with real-time sync

### Solution: Deploy to Render.com (supports WebSockets)

Render.com is FREE and supports both:
- Node.js servers with WebSocket
- Static file serving

### Steps to Deploy:

## Step 1: Push changes to GitHub (if not already)
```bash
cd rakshasetu
git add .
git commit -m "Ready for deployment"
git push origin main
```

## Step 2: Create Render.com Account & Deploy
1. Go to https://render.com and sign up (use GitHub)
2. Click "New +" → "Web Service"
3. Connect your GitHub repo
4. Settings:
   - Name: rakshasetu
   - Environment: Node
   - Build Command: npm install
   - Start Command: node server/server.js
5. Click "Create Web Service"

## Step 3: Wait for deployment (~2-3 minutes)
- Copy your URL (e.g., https://rakshasetu.onrender.com)

## Step 4: Test
- Tourist App: https://rakshasetu.onrender.com/tourist.html
- Admin Dashboard: https://rakshasetu.onrender.com/admin.html

### How it works:
- Render.com serves both the Node.js server AND static files
- Socket.io runs on the same server
- io() auto-connects to the correct host

