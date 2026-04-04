# 🧪 Testing Guide - Firebase Services

Guide rapide pour tester chaque service Firebase dans la console du navigateur.

## 🔍 Accéder à la console

Ouvrez le navigateur:
- **F12** (ou Cmd+Option+I sur Mac) → **Console**

## ✅ Tests pratiques

### Test 1: Utilisateur autorisé

```javascript
// Dans la console du navigateur:
import { getOrCreateUser } from '/src/services/authService.js';

const user = await getOrCreateUser();
console.log(user);
// Résultat: { id: "...", name: "User_abc123" }
```

### Test 2: Créer un bar

```javascript
import { createBar } from '/src/services/barService.js';

const newBar = await createBar({
  name: "Le Testing Bar",
  address: "123 Rue Test",
  city: "Lyon",
  lat: 45.75,
  lng: 4.84,
  isPartner: false,
  offer: null
});
console.log("Bar créé:", newBar);
```

### Test 3: Récupérer tous les bars

```javascript
import { getAllBars } from '/src/services/barService.js';

const bars = await getAllBars();
console.log("Nombre de bars:", bars.length);
console.log(bars);
```

### Test 4: S'abonner aux bars (temps réel)

```javascript
import { subscribeToAllBars } from '/src/services/barService.js';

const unsubscribe = subscribeToAllBars((bars) => {
  console.log("Bars mises à jour:", bars.length);
});

// Arrêter après 10 secondes
setTimeout(() => {
  unsubscribe();
  console.log("Abonnement arrêté");
}, 10000);
```

### Test 5: Créer un groupe

```javascript
import { getOrCreateUser } from '/src/services/authService.js';
import { createGroup } from '/src/services/groupService.js';

const user = await getOrCreateUser();
const group = await createGroup({
  name: "Mon Clan de Test"
}, user.id);

console.log("Groupe créé:", group);
```

### Test 6: Enregistrer une performance

```javascript
import { recordPerformance, getPerformanceColor } from '/src/services/performanceService.js';
import { getOrCreateUser } from '/src/services/authService.js';

const user = await getOrCreateUser();

// Déterminer la couleur
const color = getPerformanceColor(4.32, "Pinte");

try {
  await recordPerformance({
    userId: user.id,
    userName: user.name,
    groupId: "test_group_123", // À remplacer
    barId: "test_bar_123",      // À remplacer
    barName: "Test Bar",
    format: "Pinte",
    timeInSeconds: 4.32,
    distance: 50, // Doit être < 100 !
    latitude: 45.75,
    longitude: 4.84,
    notes: "Test performance"
  });
  console.log("Performance enregistrée!");
} catch (err) {
  console.error(err.message);
}
```

### Test 7: Vérifier Firestore dans la console

1. Allez dans [Firebase Console](https://console.firebase.google.com)
2. Sélectionnez `gulp-app`
3. Cliquez **Firestore Database**
4. Vous devriez voir:
   - Collection `bars` (avec vos tests)
   - Collection `groups` (avec vos clans)
   - Collection `performances` (avec vos records)

---

## 🔄 Tester les mises à jour en temps réel

### Script de test (dans la console)

```javascript
// 1. S'abonner au leaderboard
import { subscribeToGroupLeaderboard } from '/src/services/performanceService.js';

const groupId = "YOUR_GROUP_ID"; // À remplacer
subscribeToGroupLeaderboard(groupId, (leaderboard) => {
  console.clear();
  console.log("📊 LEADERBOARD MISE À JOUR:");
  leaderboard.forEach((user, i) => {
    console.log(`${i+1}. ${user.userName} - ${user.bestTime.toFixed(2)}s (${user.totalPerformances} perfs)`);
  });
});

// 2. Dans un autre onglet, ajouter une performance avec recordPerformance()
// 3. Vous verrez le leaderboard mis à jour en temps réel!
```

---

## 📋 Checklist de test complet

### 1️⃣ Configuration
- [ ] `.env` créé avec clés Firebase
- [ ] `npm run dev` fonctionne
- [ ] Pas d'erreurs dans la console du navigateur

### 2️⃣ Utilisateur
- [ ] `getOrCreateUser()` retourne un utilisateur
- [ ] ID de l'utilisateur sauvegardé dans localStorage

### 3️⃣ Bars
- [ ] `createBar()` crée un bar dans Firestore
- [ ] `getAllBars()` retourne la liste
- [ ] `subscribeToAllBars()` met à jour en temps réel
- [ ] Bar visible dans Firebase Console

### 4️⃣ Groupes
- [ ] `createGroup()` crée un groupe
- [ ] `joinCode` unique généré
- [ ] `getUserGroups()` retourne les groupes
- [ ] Groupe visible dans Firestore

### 5️⃣ Performances
- [ ] `recordPerformance()` crée un record
- [ ] `distance < 100m` obligatoire
- [ ] `getPerformanceColor()` retourne la bonne couleur
- [ ] `getGroupWeeklyLeaderboard()` agrège les perfs
- [ ] Leaderboard mis à jour en temps réel

### 6️⃣ Composants
- [ ] Discover affiche les bars depuis Firestore
- [ ] Groupes affiche les clans depuis Firestore
- [ ] Classements mises à jour en direct

---

## 🐛 Déboguer

### Voir tous les logs Firestore

```javascript
// Activer les logs détaillés
import { enableLogging } from 'firebase/firestore';
enableLogging(true);
```

### Vérifier localStorage

```javascript
// Voir ce qui est stocké localement
console.log(localStorage.getItem('gulp_user_id'));
console.log(localStorage.getItem('gulp_user_name'));
```

### Vérifier les abonnements actifs

```javascript
// Si vous avez 20 abonnements ouverts, ça consomme beaucoup!
// Utilisez toujours le cleanup:
useEffect(() => {
  const unsub = subscribeToAllBars(...);
  return () => unsub(); // IMPORTANT!
}, []);
```

---

## 📊 Vérifier les quotas

Allez dans Firebase Console → **Utilisation** → Voir:
- Lectures/jour
- Écritures/jour
- Suppressions/jour

Le plan gratuit (Spark) offre:
- 50k lectures/jour ✅
- 20k écritures/jour ✅
- 1 GB stockage ✅

---

## 🚀 Avant d'aller en production

1. **S'abonner** = Toujours faire `unsubscribe()` au cleanup
2. **Erreurs** = Entourer try/catch chaque `await`
3. **Validation** = Vérifier la `distance` < 100m avant enregistrement
4. **Règles de sécurité** = Remplacer le mode test par règles restrictives
5. **Authentification** = Mettre en place Google/Facebook Auth

---

Pour plus d'infos: Voir [SERVICES_GUIDE.md](SERVICES_GUIDE.md)
