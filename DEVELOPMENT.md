# GULP - Guide de Développement Complet

## 📋 Roadmap de Développement

Ce document décrit les étapes pour finaliser l'application GULP avec les 5 modules de navigation.

---

## Phase 1: Authentification & Comptes (Priorité 1)

### Tâches
1. Créer `src/pages/Auth.jsx` (Login/Register)
   - Écran de connexion initial
   - Formulaires avec validation
   - État utilisateur via UserContext
   
2. Intégrer Firebase/Supabase
   - Setup auth backend
   - Stockage des IDs utilisateurs
   - Sessions persistantes

3. Modifier `src/App.jsx`
   - Ajouter route conditionnelle: non-authentifié → Auth
   - Sauvegarder userId dans UserContext

### Code Exemple
```jsx
// src/pages/Auth.jsx
export default function Auth() {
  const { login } = useUser();
  
  const handleRegister = async (email, pseudo, avatar) => {
    // API call → backend
    login({ id: 'user_123', name: pseudo, avatar });
  };
  
  return (/* formulaires + validation */);
}
```

---

## Phase 2: Système de Points & Statistiques (Priorité 2)

### Tâches
1. Créer `src/utils/statistics.js`
   - Calcul volume total (semaine, mois, trimestre, année)
   - Points d'exploration (+10 par bar unique)
   - Système XP & badges

2. Modifier `src/contexts/UserContext.jsx`
   - Ajouter state: `stats`, `xp`, `badges`
   - Fonctions: `recordGulp()`, `visitBar()`, `calculateLevel()`

3. Mettre à jour `src/pages/Profile.jsx`
   - Afficher statistiques détaillées
   - Progression XP visuelle
   - Badge display

### Formules
```javascript
// XP = nombre de Gulps + points d'exploration
totalXP = gulpsCount + (uniqueBarsVisited * 10);

// Niveau basé sur XP
level = Math.floor(totalXP / 100) + 1;

// Volume consommé
volumeLiters = gulps.reduce((sum, g) => sum + FORMAT_VOLUMES[g.format], 0);
```

---

## Phase 3: Découvrir - Carte & Liste Fusionnées (Priorité 1)

### Tâches
1. Développer `src/pages/Discover.jsx`
   ```jsx
   - Mode CARTE (Leaflet ou Google Maps)
   - Mode LISTE avec toggle
   - Filtres: tous/partenaires, distance, rating
   - Clic bar → détail + "Visiter"
   ```

2. Créer `src/components/BarsMap.jsx`
   - Intégrer Leaflet/Mapbox
   - Markers dynamiques (partenaires vs standard)
   - Zoom/pan interaction

3. Créer `src/components/BarsGrid.jsx`
   - Affichage liste ou grille
   - Tri par distance/rating
   - Quick action: "Naviguer", "Visiter"

4. Créer `src/hooks/useNearbyBars.js`
   - Fetch bars via API
   - Calcul distances en temps réel
   - Caching et mise à jour

### Données API à Créer
```json
{
  "bars": [
    {
      "id": 1,
      "name": "Le Ninkasi Gerland",
      "lat": 45.730,
      "lng": 4.830,
      "isPartner": true,
      "offer": "-0.50€",
      "rating": 4.8,
      "recordsCount": 234
    }
  ]
}
```

---

## Phase 4: Groupes/Clans (Priorité 3)

### Tâches
1. Créer `src/pages/Groups.jsx`
   - Liste "mes clans"
   - Créer/rejoindre clan
   - Modal invite amis

2. Créer `src/components/GroupCard.jsx`
   - Affichage membres
   - Comparaison scores
   - Notifications activité

3. Intégrer Firebase Realtime DB
   - Stockage clans & membres
   - Sync temps réel leaderboard groupe

### Structure DB
```javascript
/clans/{clanId}
  /members/{userId}: { pseudo, avatar, joinedAt }
  /performances/{perfId}: { userId, time, timestamp }
  /metadata: { name, createdBy, createdAt }
```

---

## Phase 5: Mode Pro & QR Codes (Priorité 4)

### Tâches
1. Créer `src/pages/ScannerMode.jsx`
   - Intégrer qr-code scanner
   - Valider QR code utilisateur
   - Enregistrer commande

2. Implémenter `src/utils/qrGenerator.js`
   - Générer QR code unique par utilisateur
   - Encoder userId + checksum

3. Setup backend commandes
   - API `/api/orders/scan` → barman scanne QR
   - Stockage commandes: user_id, bar_id, timestamp
   - Commission tracking (0.50€ par commande)

### Code QR
```
Format: gulp:user:{userId}:{timestamp}:{checksum}
Exemple: gulp:user:u_12345:1677000000:a1b2c3d4
```

---

## Phase 6: Story Cards Instagram (Priorité 5)

### Tâches
1. Créer `src/utils/storyCard.js`
   - Générer image 9:16 (1080x1920px)
   - Template: nom, format, temps, seuil, avatar
   - Couleurs dynamiques par perf

2. Intégrer Canvas API
   ```javascript
   function generateStoryCard(gulp, userAvatar) {
     const canvas = createCanvas(1080, 1920);
     // Draw: bg, avatar, time, format, badge
     // Return blob for download/share
   }
   ```

3. Créer bouton Download/Share dans Gulp.jsx
   - Après performance enregistrée
   - Télécharger PNG ou partager via API

---

## Phase 7: Backend API (Priorité 1)

### Endpoints Essentiels

**Auth**
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
```

**Performances**
```
POST /api/gulps/record
GET /api/gulps/user/{userId}
GET /api/ranking/global
GET /api/ranking/local/{barId}
```

**Bars**
```
GET /api/bars/nearby?lat=X&lng=Y&radius=100
GET /api/bars/{barId}
POST /api/bars/{barId}/visit (enregistrer visite)
```

**Commandes (Pro)**
```
POST /api/orders/scan (valider QR code)
GET /api/orders/barman/{barId}
```

**Users**
```
GET /api/users/{userId}
PUT /api/users/{userId} (stats, badge, etc)
```

### Technologies Recommandées
- **Node.js + Express** ou **Firebase Functions**
- **PostgreSQL/MongoDB** pour persistence
- **Redis** pour cache/ranking temps réel
- **AWS S3** pour images (avatars, story cards)

---

## Phase 8: PWA & Offline (Priorité 4)

### Tâches
1. Créer `public/manifest.json`
   ```json
   {
     "name": "GULP",
     "short_name": "GULP",
     "icons": [/* 192x192, 512x512 */],
     "theme_color": "#CEFF00"
   }
   ```

2. Ajouter Service Worker
   - Cache assets (JS, CSS, fonts)
   - Offline fallback
   - Background sync pour perfs

3. Optimiser build
   - Code splitting par page
   - Lazy loading images
   - Mini CSS/JS

---

## Checklist de Qualité

### Code
- [ ] Pas de console.error
- [ ] Variables publi/prod séparées
- [ ] Sanitize inputs (sécurité)
- [ ] Erreurs gracieuses

### Performance
- [ ] Core Web Vitals: LCP < 2.5s
- [ ] Bundle < 100kb gzipped
- [ ] 0 layout shifts

### Design
- [ ] Responsive (320px - 800px)
- [ ] Accessibility (WCAG 2.1)
- [ ] Tests navigateurs (Chrome, Safari, Firefox)

### Tests
```bash
npm install -D vitest @testing-library/react
npm test
```

---

## Déploiement Progressif

### 1. Staging (Vercel Preview)
```bash
# Auto-deploy sur branches PR
```

### 2. Production (Main Branch)
```bash
git push origin main → auto-deploy vercel.com/gulp
```

### 3. Monitoring
- Sentry pour erreurs runtime
- LogRocket pour UX issues
- Google Analytics pour engagement

---

## Fichiers à Créer (Template)

```bash
# Utils
src/utils/api.js              # Axios client centralisé
src/utils/validation.js       # Email, pseudo, distances
src/utils/storage.js          # localStorage persistent state

# Hooks
src/hooks/useFetch.js         # Custom fetch hook
src/hooks/useAuth.js          # Wrapper useUserContext

# Components
src/components/LoadingSpinner.jsx
src/components/ErrorBoundary.jsx
src/components/Modal.jsx

# Pages complètes
src/pages/Auth.jsx
src/pages/Discover.jsx       # Refactor complet
src/pages/Groups.jsx         # Refactor complet
```

---

## Support & Questions

- 📧 Email: support@gulp.app
- 🐛 Issues: github.com/matmat174/GULP/issues
- 💬 Discord: [link]

---

**Dernière mise à jour:** Mars 2026
**Prochaine phase:** Authentification + Backend API
