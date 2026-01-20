# Deployment Guide for Beta Testing

## Option 1: Vercel (Recommended - Easiest)

1. **Build your app:**
   ```bash
   npm run build
   ```

2. **Deploy:**
   - Go to [vercel.com](https://vercel.com) and sign up (free)
   - Click "Add New..." → "Project"
   - Drag and drop the entire `dist` folder
   - Your app will be live with a URL like `https://your-app.vercel.app`

3. **Share the URL** with your colleagues

## Option 2: Netlify (Similar to Vercel)

1. **Build your app:**
   ```bash
   npm run build
   ```

2. **Deploy:**
   - Go to [netlify.com](https://netlify.com) and sign up (free)
   - Go to "Sites" → "Add new site" → "Deploy manually"
   - Drag and drop the entire `dist` folder
   - Your app will be live with a URL like `https://your-app.netlify.app`

3. **Share the URL** with your colleagues

## Option 3: GitHub Pages (If you have a GitHub repo)

1. **Install gh-pages:**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Update package.json:**
   Add these scripts:
   ```json
   "scripts": {
     "predeploy": "npm run build",
     "deploy": "gh-pages -d dist"
   }
   ```
   And add:
   ```json
   "homepage": "https://yourusername.github.io/tdee-lifestyle-guide"
   ```

3. **Deploy:**
   ```bash
   npm run deploy
   ```

4. **Enable GitHub Pages:**
   - Go to your repo → Settings → Pages
   - Source: `gh-pages` branch
   - Your app will be at `https://yourusername.github.io/tdee-lifestyle-guide`

## Option 4: Share Built Files Directly

1. **Build your app:**
   ```bash
   npm run build
   ```

2. **Zip the `dist` folder** and share it with colleagues

3. **Colleagues can:**
   - Extract the zip file
   - Install a simple HTTP server: `npm install -g http-server`
   - Navigate to the `dist` folder: `cd dist`
   - Run: `http-server -p 8080`
   - Open `http://localhost:8080` in their browser

## Option 5: Preview on Local Network

1. **Build your app:**
   ```bash
   npm run build
   ```

2. **Run preview:**
   ```bash
   npm run preview -- --host
   ```

3. **Share your local IP** (e.g., `http://192.168.1.100:4173`)
   - Find your IP: Windows (`ipconfig`), Mac/Linux (`ifconfig`)

**Note:** This only works while your computer is running and colleagues are on the same network.

---

## Recommended for Beta Testing

**Vercel** is the best option because:
- ✅ Free
- ✅ Takes 2 minutes
- ✅ Gets a shareable URL immediately
- ✅ Auto-updates if you connect to Git
- ✅ Fast global CDN
- ✅ No server management needed
