# 🚀 Quick Start - Firebase Setup pour GULP

Guide rapide pour configurer et utiliser Firebase dans GULP.

## ⚡ En 5 minutes

### 1. Créer un projet Firebase
1. Allez sur [console.firebase.google.com](https://console.firebase.google.com)
2. Cliquez **"Créer un projet"** → nommez-le `gulp-app`
3. Activez:
   - **Firestore Database** (mode test)
   - **Anonymous Authentication**

### 2. Copier les clés
1. Allez dans **Paramètres du projet** (⚙️)
2. Descendez jusqu'à **"Vos applications"** → cliquez **"Web"**
3. Copiez la configuration Firebase

### 3. Configurer .env
```bash
cp .env.example .env
```

Remplissez les valeurs:
```env
VITE_FIREBASE_API_KEY=AIzaSyC_...
VITE_FIREBASE_AUTH_DOMAIN=gulp-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=gulp-app
VITE_FIREBASE_STORAGE_BUCKET=gulp-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 4. Redémarrer l'app
```bash
npm run dev
```

**C'est fait!** 🎉

---

## 🎮 Utiliser la base de données

### Ajouter un bar
```javascript
import { createBar } from '../services/barService';

const bar = await createBar({
  name: "Le Ninkasi",
  address: "267 Rue Marcel Mérieux",
  city: "Lyon",
  lat: 45.730,
  lng: 4.830,
  isPartner: true,
  offer: "-0,50€"
});
```

### Créer un groupe
```javascript
import { createGroup } from '../services/groupService';
import { useUser } from '../contexts/UserContext';

const { user } = useUser();
const group = await createGroup({ name: "Mon Clan" }, user.id);
```

### Enregistrer une performance
```javascript
import { recordPerformance } from '../services/performanceService';

await recordPerformance({
  userId: user.id,
  userName: user.name,
  groupId: group.id,
  barId: bar.id,
  barName: bar.name,
  format: "Pinte",
  timeInSeconds: 4.32,
  distance: 45, // IMPORTANT: < 100m
  latitude: 45.730,
  longitude: 4.830,
  notes: "Super!"
});
```

### Lire les données en temps réel
```javascript
useEffect(() => {
  // S'abonner aux bars
  const unsubscribe = subscribeToAllBars((bars) => {
    console.log('Bars updated:', bars);
  });
  return () => unsubscribe(); // Cleanup!
}, []);
```

---

## 📚 Documentation complète

- **[FIREBASE_SETUP.md](FIREBASE_SETUP.md)** - Configuration détaillée du projet
- **[DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)** - Structure complète de la base de données
- **[SERVICES_GUIDE.md](SERVICES_GUIDE.md)** - Utilisation de chaque service Firebase

---

## ✅ Checklist de déploiement

- [ ] `.env` configuré avec clés Firebase
- [ ] `npm run dev` fonctionne sans erreurs
- [ ] Firestore créé en mode test
- [ ] Anonymous Auth activée
- [ ] Bars/Groupes/Performances  sauvegardés dans Firestore
- [ ] Classements affichés en temps réel
- [ ] Géofencing (<100m) testé

---

## 🆘 Dépannage

### Erreur: "Config Firebase manquante"
→ Vérifiez `.env` existe et redémarrez le serveur

### Erreur: "Permission denied"
→ Vous êtes en mode test? Vérifiez Firestore → Règles

### Erreur: "Collection not found"
→ Normal! Elle se crée au premier document. Testez `createBar()`.

### Aucune donnée affichée
→ Vérifiez la subscription n'a pas d'erreur dans la console

---

## 🔗 Ressources rapides

| Ressource | Lien |
|-----------|------|
| Console Firebase | https://console.firebase.google.com |
| Firestore Docs | https://firebase.google.com/docs/firestore |
| SDK JS | https://firebase.google.com/docs/web/setup |
| Pricing | https://firebase.google.com/pricing |

---

**Questions?** Consultez [FIREBASE_SETUP.md](FIREBASE_SETUP.md) pour le guide complet.
