# GULP - Social Gaming Leaderboard

**Application mobile de chronométrage compétitif pour bars**

Plateforme sociale permettant aux utilisateurs de chronométrer leur performance de "descente" en bar, se comparer entre amis et explorer de nouveaux établissements.

## 🎯 Stack Technique

- **React 18** (Vite) - Frontend moderne
- **Tailwind CSS 3** - Styling et design system
- **Lucide-React** - Iconographie
- **Geolocation API** - Positionnement GPS
- **Canvas Confetti** - Animations celebratoires
- **Vercel** - Déploiement (Framework Preset: Vite)

## 📁 Architecture

```
/
├─ package.json              # Dépendances et scripts
├─ vite.config.js            # Config Vite (build, dev)
├─ tailwind.config.js        # Thème Tailwind + couleur néon
├─ postcss.config.js         # PostCSS (Tailwind processor)
├─ index.html                # Point d'entrée (markup root)
├─ .env.example              # Exemple variables d'env
├─ .gitignore                # Fichiers ignorés Git
│
└─ src/
    ├─ main.jsx              # Bootstrap React + DOM
    ├─ App.jsx               # Composant racine + navigation
    ├─ index.css             # Imports Tailwind + styles globaux
    │
    ├─ pages/                # Pages principales (onglets de navigation)
    │   ├─ Discover.jsx      # Carte + Liste bars (à développer)
    │   ├─ Groups.jsx        # Clans/Groupes (à développer)
    │   ├─ Gulp.jsx          # ⭐ Chronomètre - cœur de l'app
    │   ├─ Ranking.jsx       # Leaderboard local/mondial
    │   └─ Profile.jsx       # Profil utilisateur + QR code
    │
    ├─ components/
    │   ├─ Navbar.jsx        # Barre de navigation (5 onglets)
    │   └─ ui/               # Composants UI réutilisables
    │       ├─ Button.jsx    # Bouton (variants: primary, secondary, danger, outline)
    │       └─ Card.jsx      # Conteneur stylisé
    │
    ├─ contexts/             # React Context API
    │   └─ UserContext.jsx   # État utilisateur (auth, profil)
    │
    ├─ hooks/                # Custom React hooks
    │   └─ useGeolocation.js # Hook geolocation avec cleanup
    │
    └─ utils/                # Logique partagée
        ├─ performance.js    # Seuils de perf + utilitaires de couleur
        └─ mockData.js       # Données fictives (bars, ranking)
```

## 🎮 Fonctionnalités Clés

### 1️⃣ Chronomètre (Gulp.jsx)
- ✅ **Appui long (0.5s)** → Démarrage avec feedback visuel
- ✅ **Simple clic** → Stop et résultat
- ✅ **Couleurs dynamiques** selon seuils de perf
- ✅ **Confettis** pour élites

### 2️⃣ Seuils de Performance (Couleurs)

| Format | Élite (<) | Vert (<) | Orange (<) | Rouge (>) |
|--------|-----------|----------|-----------|-----------|
| **Galopin** | 1.7s | 2.2s | 2.8s | 2.8s+ |
| **Demi** | 2.8s | 3.4s | 4.1s | 4.1s+ |
| **Pinte** | 4.5s | 5.3s | 6.4s | 6.4s+ |
| **Litre** | 8.0s | 9.2s | 11.4s | 11.4s+ |

**Couleurs appliquées:**
- `#CEFF00` (Néon Volt élite)
- `text-green-400` (Bon)
- `text-orange-500` (Moyen)
- `text-red-500` (Échec)

### 3️⃣ Géofencing GPS
- ✅ Détection position utilisateur en temps réel
- ✅ Rayon maximal: **<100m** pour valider une perf
- ✅ Alerte rouge "Hors-Zone" si distance dépassée
- ✅ Statut vert/rouge dynamique

### 4️⃣ Navigation 5 Onglets
1. **[DÉCOUVRIR]** - Fusion carte/liste bars proches
2. **[GROUPES]** - Clans privés (style BeerBuddy)
3. **[GULP!]** - Chronomètre central ⭐
4. **[CLASSEMENT]** - Leaderboard mondial + local
5. **[PROFIL]** - Stats joueur, QR code, mode barman

### 5️⃣ Design
- 🌙 **Dark Mode** (fond noir pur)
- ⚡ **Néon Volt** (#CEFF00) pour accents vifs
- 📱 **Mobile-first** (max-width: 448px)
- ✨ **Animations Tailwind** (fade, slide, bounce)

## 🚀 Installation & Déploiement

### Développement Local

```bash
# 1. Cloner et installer
git clone https://github.com/matmat174/GULP.git
cd GULP
npm install

# 2. Variables d'env (optionnel)
cp .env.example .env
# Éditer .env si nécessaire

# 3. Serveur dev (port 5173)
npm run dev

# 4. Build production
npm run build

# 5. Preview local (dist/)
npm run preview
```

### Vercel (Déploiement)

**Configuration Vercel:**
- Framework: **Vite** (détecté automatiquement)
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment: ajouter variables de `.env.example` si nécessaire

**Connexion GitHub:**
```bash
git push origin main  # Trigger auto-deploy
```

## 🔧 Configuration

### Vite (`vite.config.js`)
- Port dev: 5173
- Sourcemaps: Désactivés en prod
- Outdir: `dist/`

### Tailwind (`tailwind.config.js`)
- Couleur néon personnalisée ✅
- Dark mode par défaut ✅
- Content paths: `src/**/*.{js,jsx}`

### Lint & Format (optionnel)
```bash
# ESLint + Prettier (à ajouter ultérieurement)
npm install -D eslint prettier
```

## 📊 État du Projet

### ✅ Complété
- Chronomètre avec appui long + géofencing
- Seuils de perf + couleurs dynamiques
- Navigation 5 onglets
- Profil + QR code
- Classement mock
- Design dark mode néon
- **Structure modulaire refactorisée**
- **Build sans erreurs sur Vercel**

### 🚧 À Développer
- **Authentification** (Login/Register)
- **Découvrir** (Carte + Liste fusionnées avec toggle)
- **Groupes/Clans** (Système d'invités, comparaisons)
- **DB Backend** (Firebase/Supabase pour perfs, users, bars)
- **Génération Story Cards** (Instagram 9:16)
- **Mode Pro** (Scanner QR, gestion commandes)
- **Statistiques** (Volume total, XP, badges)
- **Notifications Push** (PWA)

## 🌐 Variables d'Environnement

Exemple `.env`:
```env
VITE_API_URL=https://api.gulp.app
VITE_GEOFENCE_RADIUS=100
```

## 📦 Dépendances Principales

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "lucide-react": "^0.284.0",
  "canvas-confetti": "^1.6.0",
  "tailwindcss": "^3.3.3",
  "vite": "^4.4.5"
}
```

## 🆘 Troubleshooting Vercel

| Erreur | Solution |
|--------|----------|
| `Cannot find module 'src/App.jsx'` | Vérifier `index.html` pointe vers `/src/main.jsx` ✅ |
| `dist/index.html not found` | Vercel détecte bien `vite` ? Relancer build |
| Port 5173 occupé | `npm run dev -- --port 5174` |

## 📝 Avertissement Légal

⚠️ **L'abus d'alcool est dangereux pour la santé.**
Ne consommer qu'avec modération. Cette app est à titre ludique uniquement.

---

**Maintaineur:** @matmat174  
**License:** MIT  
**Dernier update:** Mars 2026
