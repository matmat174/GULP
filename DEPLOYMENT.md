# GULP - Vercel Deployment Checklist ✅

## Pre-Deployment Verification

### Repository Structure
- [x] **src/** folder created with modular organization
- [x] **src/App.jsx** as main component (imported in main.jsx)
- [x] **index.html** at root with `<script type="module" src="/src/main.jsx">`
- [x] **vite.config.js** with proper output directory
- [x] **package.json** with dev & build scripts
- [x] **.gitignore** includes node_modules, dist, .env

### Build Validation
- [x] `npm run build` completes without errors
- [x] Build output: **dist/** folder created
- [x] dist/index.html exists (HTML entry point)
- [x] dist/assets/ contains JS & CSS bundles
- [x] Build size acceptable: ~150KB JS gzipped

### Dependencies
- [x] React 18.x + ReactDOM
- [x] Vite 4.x as bundler
- [x] Tailwind CSS 3.x
- [x] Lucide-React for icons
- [x] Canvas-Confetti for celebratory animations

### Environment
- [x] .env.example created (with VITE_ prefix for client-side vars)
- [x] No hardcoded API secrets in code
- [x] All imports use proper relative paths

---

## Vercel Configuration

### Automatic (Recommended)
1. Push to GitHub
2. Vercel app detects **Vite** framework
3. Builds with: `npm run build` (automatic)
4. Output dir: `dist/` (Vite default, auto-detected)
5. Live at: `gulp.vercel.app`

### Manual Setup (If Needed)
**Project Settings → Build & Deploy:**
- **Framework:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Node Version:** 18.x (recommended)

**Environment Variables** (if using .env):
```
VITE_API_URL=https://api.gulp.app
VITE_GEOFENCE_RADIUS=100
```

---

## Common Vercel Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| `Cannot find module src/App.jsx` | index.html points to wrong path | Verify index.html: `<script src="/src/main.jsx">` |
| `dist/not found` | Output directory mismatch | Ensure vite.config.js has `outDir: 'dist'` |
| `Build step failed` | Node version incompatible | Use Node 18.x in Vercel settings |
| `Import not found` | Circular dependencies or typo | Check all import paths relative to file |
| Blank page on load | React 18 mode issue | Verify StrictMode wrapping is compatible |

---

## Pre-Push Git Checklist

```bash
# 1. Clean build
rm -rf dist/
npm run build

# 2. Test locally
npm run preview  # Serve dist/ folder

# 3. No uncommitted changes
git status

# 4. Stage files
git add .

# 5. Commit & push
git commit -m "Refactor: modular structure for Vercel deployment"
git push origin main
```

---

## Post-Deployment

### Verification Steps
1. ✅ Visit `https://gulp-YOUR-PROJECT.vercel.app`
2. ✅ App loads without 404s
3. ✅ CSS (Tailwind) applied correctly
4. ✅ Icons (Lucide) render
5. ✅ Geolocation prompt appears
6. ✅ Chronometer button responds to clicks

### Testing
```bash
# Test on mobile device (QR to Vercel URL)
# Check Console (F12) for errors
# Test different network speeds (DevTools throttle)
```

### Monitoring
- **Vercel Dashboard:** Deployments, commits, status
- **Sentry** (optional): Runtime error tracking
- **Google Analytics** (optional): User engagement

---

## Next Steps After Deployment

1. **Domain Setup**
   ```
   Vercel Settings → Domains → Add domain
   gulp.app → Points to vercel.app
   ```

2. **Enable HTTPS** (automatic with Vercel)

3. **Setup CI/CD**
   - Push to main → auto-deploy
   - Preview deploys on PR branches

4. **Add Monitoring**
   ```bash
   npm install @sentry/react
   # Sentry.init() in main.jsx
   ```

---

## File Size Optimization (If Needed)

Current status:
- JS: 157.49 KB (51.20 KB gzipped) ✅
- CSS: 14.39 KB (3.39 KB gzipped) ✅

If exceeding limits, try:
```bash
# 1. Dynamic imports
import Gulp from './pages/Gulp.jsx'; // Becomes separate chunk

# 2. Remove unused packages
npm prune

# 3. Build analysis
npm install -D @vitejs/plugin-visualize
# In vite.config.js: visualizer({ open: true })
```

---

## Production Readiness Checklist

- [ ] No console.error in development
- [ ] No sensitive data in code
- [ ] Lighthouse score > 90
- [ ] Mobile viewport properly configured
- [ ] Touch events work (buttons, scrolling)
- [ ] Geolocation works (ask permission on first load)
- [ ] Dark mode works correctly
- [ ] No layout shifts (CLS good)
- [ ] Load time target: LCP < 2.5s
- [ ] SEO meta tags in index.html

---

## Emergency Rollback

If deployment has issues:
```bash
# Revert to previous commit
git revert HEAD
git push origin main

# Vercel auto-redeploys
# Check deployment history in Vercel dashboard
```

---

## Support

- **Vercel Errors:** Check build logs in Vercel dashboard
- **Local Build Issue:** `npm run build` locally first
- **Git Issues:** `git status` and `git log --oneline`

---

**Status:** ✅ Ready for Vercel Deployment  
**Last Verified:** March 4, 2026  
**Build Output:** dist/ (157KB JS, 14KB CSS)
