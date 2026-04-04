# 🔌 Guide des Services Firebase

Ce guide explique comment utiliser chaque service pour interagir avec la base de données Firebase.

## 📁 Structure des Services

```
src/services/
├── authService.js           # Authentification utilisateur
├── barService.js            # Gestion des bars
├── groupService.js          # Gestion des groupes
├── performanceService.js    # Enregistrement des performances
└── ...
```

---

## 🔐 authService.js

**Authentification simple avec localStorage + Firebase**

### Fonctions disponibles

#### `getOrCreateUser()`
Récupère l'utilisateur courant ou en crée un anonyme.

```javascript
import { getOrCreateUser } from '../services/authService';

const user = await getOrCreateUser();
console.log(user); 
// { id: "user_123_abc...", name: "User_a3f2b1" }
```

#### `getCurrentUser()`
Récupère l'utilisateur stocké localement.

```javascript
const user = getCurrentUser();
if (!user) console.log('Not logged in');
```

#### `updateUserName(newName)`
Change le nom d'affichage de l'utilisateur.

```javascript
updateUserName("Alex_Vortex");
```

#### `logoutUser()`
Déconnecte l'utilisateur.

```javascript
await logoutUser();
```

---

## 🍺 barService.js

**Gestion complète des bars**

### Fonctions CRUD

#### `createBar(barData)`
Crée un nouveau bar dans Firestore.

```javascript
import { createBar } from '../services/barService';

const newBar = await createBar({
  name: "Le Brooklyn Bar",
  address: "15 Rue de la Soif",
  city: "Lyon",
  lat: 45.755,
  lng: 4.842,
  isPartner: false,
  offer: null
});
// Retourne: { id: "auto_generated", name: "Le Brooklyn Bar", ... }
```

#### `getAllBars()`
Récupère tous les bars.

```javascript
const bars = await getAllBars();
console.log(bars); // Array de 50+ bars
```

#### `getBarById(barId)`
Récupère un bar spécifique.

```javascript
const bar = await getBarById("bar_001");
```

#### `getBarsByCity(city)`
Récupère les bars d'une ville.

```javascript
const lyonBars = await getBarsByCity("Lyon");
```

#### `getPartnerBars()`
Récupère seulement les bars partenaires.

```javascript
const partners = await getPartnerBars();
```

#### `updateBar(barId, updates)`
Met à jour un bar.

```javascript
await updateBar("bar_001", {
  rating: 4.8,
  reviews: 25
});
```

#### `deleteBar(barId)`
Supprime un bar.

```javascript
await deleteBar("bar_001");
```

### Fonctions Real-Time (abonnements)

#### `subscribeToAllBars(callback)`
S'abonne aux mises à jour de tous les bars.

```javascript
useEffect(() => {
  const unsubscribe = subscribeToAllBars((bars) => {
    setBars(bars); // Mis à jour automatiquement
  });
  return () => unsubscribe(); // Cleanup
}, []);
```

#### `subscribeToBarsInCity(city, callback)`
S'abonne aux bars d'une ville.

```javascript
const unsubscribe = subscribeToBarsInCity("Lyon", (bars) => {
  console.log("Lyon bars updated:", bars);
});
```

---

## 👥 groupService.js

**Gestion des groupes/clans**

### Fonctions disponibles

#### `createGroup(groupData, userId)`
Crée un nouveau groupe.

```javascript
import { createGroup } from '../services/groupService';

const group = await createGroup(
  { name: "Le Clan des Vikings" },
  user.id
);
// Retourne: { id: "auto", name: "...", joinCode: "234567", ... }
```

#### `getUserGroups(userId)`
Récupère tous les groupes d'un utilisateur.

```javascript
const groups = await getUserGroups("user_123");
```

#### `getGroupByJoinCode(joinCode)`
Récupère un groupe par son code d'invitation.

```javascript
const group = await getGroupByJoinCode("234567");
if (group) {
  // Proposer d'ajouter l'utilisateur au groupe
}
```

#### `getGroupById(groupId)`
Récupère un groupe spécifique.

```javascript
const group = await getGroupById("group_001");
```

#### `addMemberToGroup(groupId, member)`
Ajoute un membre à un groupe.

```javascript
await addMemberToGroup("group_001", {
  id: "user_456",
  name: "Julie_Chug"
});
```

#### `removeMemberFromGroup(groupId, memberId)`
Supprime un membre.

```javascript
await removeMemberFromGroup("group_001", "user_456");
```

#### `updateGroup(groupId, updates)`
Met à jour le groupe.

```javascript
await updateGroup("group_001", {
  name: "Nouveau nom du clan"
});
```

#### `deleteGroup(groupId)`
Supprime entièrement le groupe.

```javascript
await deleteGroup("group_001");
```

### Abonnements Real-Time

#### `subscribeToGroup(groupId, callback)`
S'abonne aux changements d'un groupe.

```javascript
useEffect(() => {
  const unsubscribe = subscribeToGroup(selectedGroupId, (group) => {
    setSelectedGroup(group); // Mis à jour auto
  });
  return () => unsubscribe();
}, [selectedGroupId]);
```

#### `subscribeToUserGroups(userId, callback)`
S'abonne à tous les groupes de l'utilisateur.

```javascript
useEffect(() => {
  if (!user) return;
  
  const unsubscribe = subscribeToUserGroups(user.id, (groups) => {
    setGroups(groups); // Mis à jour auto
  });
  return () => unsubscribe();
}, [user]);
```

---

## 🏆 performanceService.js

**Enregistrement des temps et classements**

### Constants

#### `PERFORMANCE_THRESHOLDS`
Les seuils de couleur par format.

```javascript
import { PERFORMANCE_THRESHOLDS } from '../services/performanceService';

console.log(PERFORMANCE_THRESHOLDS);
// {
//   'Galopin': { elite: 1.7, vert: 2.2, orange: 2.8 },
//   'Demi': { elite: 2.8, vert: 3.4, orange: 4.1 },
//   'Pinte': { elite: 4.5, vert: 5.3, orange: 6.4 },
//   'Litre': { elite: 8, vert: 9.2, orange: 11.4 }
// }
```

### Fonctions de couleur

#### `getPerformanceColor(timeInSeconds, format)`
Retourne la couleur basée sur le temps.

```javascript
const color = getPerformanceColor(4.32, "Pinte");
console.log(color); // "elite"
```

### Enregistrement de performance

#### `recordPerformance(performanceData)`
Enregistre une nouvelle performance.

```javascript
import { recordPerformance } from '../services/performanceService';

try {
  await recordPerformance({
    userId: user.id,
    userName: user.name,
    groupId: group.id,
    barId: bar.id,
    barName: bar.name,
    format: "Pinte",
    timeInSeconds: 4.32,
    distance: 45, // IMPORTANT: < 100m requis!
    latitude: userLat,
    longitude: userLng,
    notes: "Super ambiance!"
  });
  console.log("Performance enregistrée!");
} catch (err) {
  console.log(err.message);
  // "Trop loin du bar (> 100m). Performance non enregistrée."
}
```

**⚠️ IMPORTANT**: La `distance` doit être **< 100 mètres** !

### Récupération des classements

#### `getGroupLeaderboard(groupId, limit)`
Récupère le meilleur classement d'un groupe (tous les temps).

```javascript
const top20 = await getGroupLeaderboard("group_001", 20);
// Retourne les 20 meilleures perfs du groupe
```

#### `getGroupWeeklyLeaderboard(groupId)`
Récupère le classement de la semaine.

```javascript
const weekly = await getGroupWeeklyLeaderboard("group_001");
// Retourne les perfs des 7 derniers jours, agrégées par user
```

#### `getUserPerformances(userId, limit)`
Récupère les perfs de l'utilisateur.

```javascript
const myPerfs = await getUserPerformances(user.id, 50);
```

#### `getBestPerformanceByFormat(userId, format)`
Récupère la meilleure perf d'un user par format.

```javascript
const bestPinte = await getBestPerformanceByFormat(user.id, "Pinte");
console.log(bestPinte.timeInSeconds); // 4.32
```

### Abonnements Real-Time

#### `subscribeToGroupLeaderboard(groupId, callback)`
S'abonne au classement en temps réel.

```javascript
useEffect(() => {
  const unsubscribe = subscribeToGroupLeaderboard(groupId, (leaderboard) => {
    setLeaderboard(leaderboard); // Mis à jour auto à chaque perf!
  });
  return () => unsubscribe();
}, [groupId]);
```

---

## 🎯 Cas d'usage complets

### 👤 Initialiser un utilisateur

```javascript
import { useUser } from '../contexts/UserContext';

export function App() {
  const { user, loading } = useUser();
  
  if (loading) return <div>Chargement...</div>;
  
  return (
    <div>
      <p>Bienvenue {user.name}!</p>
      {/* Votre app */}
    </div>
  );
}
```

### 🗺️ Afficher les bars sur une carte

```javascript
import { subscribeToAllBars } from '../services/barService';

export function MapComponent() {
  const [bars, setBars] = useState([]);
  
  useEffect(() => {
    const unsubscribe = subscribeToAllBars(setBars);
    return () => unsubscribe();
  }, []);
  
  return (
    <MapContainer>
      {bars.map(bar => (
        <Marker key={bar.id} position={[bar.lat, bar.lng]} />
      ))}
    </MapContainer>
  );
}
```

### 📊 Afficher le classement d'un groupe

```javascript
import { subscribeToGroupLeaderboard } from '../services/performanceService';

export function Leaderboard({ groupId }) {
  const [leaderboard, setLeaderboard] = useState([]);
  
  useEffect(() => {
    const unsubscribe = subscribeToGroupLeaderboard(groupId, setLeaderboard);
    return () => unsubscribe();
  }, [groupId]);
  
  return (
    <div>
      {leaderboard.map((user, i) => (
        <div key={user.userId}>
          {i+1}. {user.userName} - {user.bestTime.toFixed(2)}s
        </div>
      ))}
    </div>
  );
}
```

### ➕ Enregistrer une performance

```javascript
import { recordPerformance } from '../services/performanceService';
import useGeolocation from '../hooks/useGeolocation';

export function RecordPerformance({ user, group, bar, timeInSeconds }) {
  const { lat, lng } = useGeolocation();
  const [loading, setLoading] = useState(false);
  
  const handleRecord = async () => {
    setLoading(true);
    try {
      // Calculer distance (exemple simple)
      const distance = calculateDistance(lat, lng, bar.lat, bar.lng);
      
      await recordPerformance({
        userId: user.id,
        userName: user.name,
        groupId: group.id,
        barId: bar.id,
        barName: bar.name,
        format: "Pinte",
        timeInSeconds,
        distance,
        latitude: lat,
        longitude: lng,
        notes: "Nice!"
      });
      alert("Performance enregistrée!");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  return <button onClick={handleRecord}>Valider</button>;
}
```

---

## 🔄 Gestion des erreurs

```javascript
try {
  const bar = await createBar(barData);
} catch (err) {
  console.error('Firebase error:', err.code, err.message);
  // err.code: 'permission-denied', 'not-found', etc.
  // err.message: Message d'erreur Firebase
}
```

### Messages d'erreur courants

| Code | Signification | Solution |
|------|---------------|----------|
| `permission-denied` | Pas de permission | Vérifier les règles de sécurité |
| `not-found` | Document/collection introuvable | Attendre la création auto |
| `failed-precondition` | État invalide | Redémarrer l'app |
| `unauthenticated` | Utilisateur non connecté | Appeler `getOrCreateUser()` |

---

## ⚡ Optimisation

### Désabonnement (Important!)

```javascript
useEffect(() => {
  const unsubscribe = subscribeToAllBars(callback);
  return () => unsubscribe(); // IMPORTANT: cleanup!
}, []);
```

### Limiter les lectures

```javascript
// ❌ Mauvais: Lit à chaque fois
const bars = await getAllBars();

// ✅ Bon: S'abonne une fois et écoute
const unsubscribe = subscribeToAllBars((bars) => {
  // Appelé une seule fois au démarrage, puis à chaque changement
});
```

### Batching

```javascript
// Regrouper les écritures
const promises = [
  createBar(bar1),
  createBar(bar2),
  createBar(bar3)
];
await Promise.all(promises);
```

---

## 🚀 Prochaines étapes

- [ ] Implémenter réelle authentification (Google, Facebook)
- [ ] Ajouter validation des données côté client
- [ ] Mettre en place les règles de sécurité en production
- [ ] Ajouter pagination pour les grandes listes
- [ ] Cacher les clés Firebase dans les variables d'env serveur

---

Pour plus d'info: [Documentation Firebase JS SDK](https://firebase.google.com/docs/firestore/quickstart)
