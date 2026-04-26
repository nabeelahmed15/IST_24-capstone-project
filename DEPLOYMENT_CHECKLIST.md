# ⚡ Netlify Hosting Quick Checklist

## **PRE-DEPLOYMENT**
- [ ] All HTML files in root directory
- [ ] `package.json` has correct dependencies
- [ ] `server.js` configured with PORT env variable
- [ ] `.gitignore` excludes `node_modules/`
- [ ] `netlify.toml` configured for static site
- [ ] No console errors in local testing

---

## **GITHUB SETUP**
- [ ] `git init` in project folder
- [ ] `git config` with your name/email
- [ ] `git add .` and `git commit -m "message"`
- [ ] Create GitHub repository
- [ ] `git remote add origin [GitHub-URL]`
- [ ] `git push -u origin main`

**GitHub URL**: `https://github.com/YOUR_USERNAME/rakshasetu`

---

## **NETLIFY DEPLOYMENT**
- [ ] Sign up at netlify.com with GitHub
- [ ] Click "Add new site" → "Import existing project"
- [ ] Select GitHub → Authorize → Select repo
- [ ] Build command: *(leave empty)*
- [ ] Publish directory: `.` (dot)
- [ ] Click "Deploy site"
- [ ] Wait for green checkmark ✅

**Netlify URL**: `https://YOUR-SITE-NAME.netlify.app`

---

## **RENDER BACKEND DEPLOYMENT**
- [ ] Sign up at render.com with GitHub
- [ ] Click "New" → "Web Service"
- [ ] Connect repository → rakshasetu
- [ ] Name: `rakshasetu-api`
- [ ] Environment: `Node`
- [ ] Build: `npm install`
- [ ] Start: `npm start`
- [ ] Plan: Free
- [ ] Click "Create Web Service"
- [ ] Wait for green status ✅
- [ ] Copy service URL

**Render URL**: `https://rakshasetu-api.onrender.com`

---

## **CONNECT FRONTEND TO BACKEND**
- [ ] Edit `tourist.html` → verify API_BASE URL
- [ ] Edit `admin.html` → update socket.io URL
- [ ] Both point to Render URL
- [ ] `git add .` and `git commit -m "Update URLs"`
- [ ] `git push`
- [ ] Netlify auto-redeploys ✅

---

## **TEST DEPLOYMENT**
- [ ] Visit Netlify URL in browser
- [ ] Click "Tourist App"
- [ ] Click "Initialize Tracking"
- [ ] Allow location permission
- [ ] See GPS coordinates update
- [ ] Click "Emergency SOS"
- [ ] Check Admin Dashboard for real-time tracking
- [ ] Verify socket connection in browser console

---

## **VERIFICATION CHECKLIST**
- [ ] Frontend loads without blank page
- [ ] No console errors (F12)
- [ ] GPS tracking works
- [ ] SOS button functions
- [ ] Admin dashboard updates in real-time
- [ ] Mobile responsive design works
- [ ] All animations smooth

---

## **TROUBLESHOOTING QUICK FIXES**

| Problem | Fix |
|---------|-----|
| Blank page | Check F12 console for errors; Hard refresh (Ctrl+Shift+R) |
| API error | Verify Render URL in code matches actual URL |
| WebSocket fails | Check Render service is running; Wait 30 seconds |
| No location data | Click Initialize first; Allow permissions |
| Build failed | Delete node_modules; Check netlify.toml exists |

---

## **QUICK REFERENCE - YOUR URLS**

```
Frontend (Netlify):     https://YOUR-SITE-NAME.netlify.app
Admin Dashboard:        https://YOUR-SITE-NAME.netlify.app/admin.html
Tourist App:            https://YOUR-SITE-NAME.netlify.app/tourist.html
Backend API (Render):   https://rakshasetu-api.onrender.com
```

---

## **AFTER GOING LIVE**

✅ Share your Netlify URL with users  
✅ Monitor Netlify & Render dashboards regularly  
✅ Check logs for any errors  
✅ Get user feedback  
✅ Plan improvements  
✅ Consider custom domain  
✅ Set up analytics  

---

## **COMMANDS QUICK REFERENCE**

```bash
# Git workflow
git init
git add .
git commit -m "message"
git remote add origin [URL]
git push -u origin main

# After deployment
git add .
git commit -m "Update"
git push
# (Netlify auto-redeploys)

# Local testing
npm install
npm start
# Visit http://localhost:3000
```

---

## **IMPORTANT NOTES**

⚠️ **Netlify can host frontend only (static files)**  
⚠️ **Render provides free tier with limits (750 hours/month)**  
⚠️ **Render free tier sleeps if inactive (wakes up in 30 seconds)**  
⚠️ **Never commit `node_modules/` folder**  
⚠️ **Keep `.gitignore` file updated**  

---

**Status Check:**
- [ ] All files created/updated
- [ ] Ready to deploy
- [ ] Team members notified
- [ ] Backup copy made
- [ ] Documentation complete

**Let's Go Live! 🚀**
