te_path>c:/Users/Nabeel ahmed/OneDrive/Desktop/8th sem/rakshasetu/README.md</absolute_path>
<parameter name="content"># 🛡️ RakshaSetu - Smart Tourist Safety Monitoring System

A simplified academic implementation of a research system for tourist safety monitoring using GPS tracking, geo-fencing, and emergency SOS alerts.

## 📋 Features

- **GPS Tracking** - Real-time location sharing
- **Geo-Fencing** - Ray-casting algorithm to detect safe zones
- **Emergency SOS** - One-click emergency alerts
- **Admin Dashboard** - Live monitoring with map visualization
- **Anomaly Detection** - Basic movement pattern analysis

## 🚀 Quick Start (Local)

```bash
# Install dependencies
npm install

# Run the server
node server/server.js
```

Then open:
- Tourist App: http://localhost:3000/tourist.html
- Admin Dashboard: http://localhost:3000/admin.html

## 🌐 Deploy to Netlify (Static Demo)

Netlify can host the **static files only**. For full functionality with WebSockets, use the Node.js server version above.

### Steps to Deploy:

1. **Create a Netlify account** at https://netlify.com

2. **Prepare the files**:
   ```
   rakshasetu/
   ├── public/
   │   ├── index.html          (create this)
   │   ├── tourist.html
   │   ├── admin.html
   │   ├── style.css
   │   └── _redirects
   ```

3. **Create public/index.html** (entry point):
   ```html
   <!DOCTYPE html>
   <html>
   <head><title>RakshaSetu</title></head>
   <body>
       <h1>🛡️ RakshaSetu</h1>
       <p><a href="/tourist.html">Tourist App</a></p>
       <p><a href="/admin.html">Admin Dashboard</a></p>
   </body>
   </html>
   ```

4. **Deploy**:
   - Go to Netlify Dashboard
   - "Add new site" → "Import an existing project"
   - Select your GitHub repository
   - Build settings: Leave empty
   - Publish directory: `public`

5. **Your site is live!** 🎉

## ☁️ Deploy with Full Features (Render.com)

For WebSocket support, deploy the Node.js server:

1. Push code to GitHub
2. Create account at https://render.com
3. Create "New Web Service"
4. Connect GitHub repo
5. Settings:
   - Build Command: `npm install`
   - Start Command: `node server/server.js`
6. Deploy!

Your app will be live at `https://your-app.onrender.com`

## 📱 How to Use

### Tourist App:
1. Open tourist.html
2. Click "Start Tracking"
3. Allow GPS access
4. Click 🚨 SOS in emergencies

### Admin Dashboard:
1. Open admin.html
2. View live map
3. See tourist locations
4. Receive SOS alerts

## 🗂️ Project Structure

```
rakshasetu/
├── server/
│   ├── server.js      # Express + Socket.io server
│   └── geofence.js    # Ray-casting algorithm
├── public/
│   ├── tourist.html   # Tourist web app
│   ├── admin.html    # Admin dashboard
│   └── style.css     # Shared styles
├── package.json
└── Procfile          # For deployment
```

## 📝 License

MIT
