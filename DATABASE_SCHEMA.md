# 📊 Schéma de Base de Données GULP

## Vue d'ensemble

GULP utilise **Firestore** (NoSQL) pour stocker les données en temps réel.

### Collections principales:

```
firestore/
├── bars/              # Bars et lieux
├── groups/            # Clans/Groupes d'utilisateurs
└── performances/      # Temps et records
```

---

## 1. Collection: `bars`

### Documenter les bars, partenaires, et leurs emplacements

| Champ | Type | Description | Exemple |
|-------|------|-------------|---------|
| `name` | String | Nom du bar | "Le Ninkasi Gerland" |
| `address` | String | Adresse complète | "267 Rue Marcel Mérieux" |
| `city` | String | Ville | "Lyon" |
| `lat` | Number | Latitude | 45.730 |
| `lng` | Number | Longitude | 4.830 |
| `isPartner` | Boolean | Est partenaire GULP ? | true |
| `offer` | String \| null | Offre partenaire | "-0,50€ sur votre conso" |
| `rating` | Number | Moyenne des avis (0-5) | 4.5 |
| `reviews` | Number | Nombre d'avis | 12 |
| `createdAt` | Timestamp | Date de création | 2026-03-04T... |
| `updatedAt` | Timestamp | Dernière modification | 2026-03-04T... |

### Exemple JSON complet

```json
{
  "id": "bar_001_ninkasi",
  "name": "Le Ninkasi Gerland",
  "address": "267 Rue Marcel Mérieux",
  "city": "Lyon",
  "lat": 45.730,
  "lng": 4.830,
  "isPartner": true,
  "offer": "-0,50€ sur votre conso",
  "rating": 4.5,
  "reviews": 12,
  "createdAt": {
    "_seconds": 1742760305,
    "_nanoseconds": 0
  },
  "updatedAt": {
    "_seconds": 1742760305,
    "_nanoseconds": 0
  }
}
```

### Requêtes typiques

```javascript
// Tous les bars
const allBars = await getAllBars();

// Bars partenaires seulement
const partners = await getPartnerBars();

// Bars à Lyon
const lyonBars = await getBarsByCity("Lyon");

// Écouter les mises à jour en temps réel
subscribeToAllBars((bars) => {
  console.log('Bars updated:', bars);
});
```

---

## 2. Collection: `groups`

### Clans/groupes privés pour partager les performances

| Champ | Type | Description | Exemple |
|-------|------|-------------|---------|
| `name` | String | Nom du clan | "Le Clan des Vikings" |
| `joinCode` | String | Code d'invitation 6 chiffres | "234567" |
| `creatorId` | String | ID du créateur | "user_123_abc" |
| `members` | Array | Liste des membres | [{ id, name, isCreator, joinedAt }] |
| `isActive` | Boolean | Groupe actif ? | true |
| `createdAt` | Timestamp | Date création | 2026-03-04T... |
| `updatedAt` | Timestamp | Dernière modif | 2026-03-04T... |

### Exemple JSON complet

```json
{
  "id": "group_001_vikings",
  "name": "Le Clan des Vikings",
  "joinCode": "234567",
  "creatorId": "user_123_alex",
  "members": [
    {
      "id": "user_123_alex",
      "name": "Alex_Vortex",
      "isCreator": true,
      "joinedAt": {
        "_seconds": 1742760305,
        "_nanoseconds": 0
      }
    },
    {
      "id": "user_456_julie",
      "name": "Julie_Chug",
      "isCreator": false,
      "joinedAt": {
        "_seconds": 1742760360,
        "_nanoseconds": 0
      }
    }
  ],
  "isActive": true,
  "createdAt": {
    "_seconds": 1742760305,
    "_nanoseconds": 0
  },
  "updatedAt": {
    "_seconds": 1742760360,
    "_nanoseconds": 0
  }
}
```

### Requêtes typiques

```javascript
// Créer un groupe
const group = await createGroup({ name: "Mon Clan" }, userId);

// Récupérer les groupes de l'utilisateur
const userGroups = await getUserGroups(userId);

// Joindre un groupe par code
const group = await getGroupByJoinCode("234567");

// Ajouter un membre
await addMemberToGroup(groupId, { id: newUserId, name: "NewMember" });

// Écouter les mises à jour du groupe
subscribeToGroup(groupId, (group) => {
  console.log('Group updated:', group);
});
```

---

## 3. Collection: `performances`

### Records, temps, et statistiques de consommation

| Champ | Type | Description | Exemple |
|-------|------|-------------|---------|
| `userId` | String | ID utilisateur | "user_123_alex" |
| `userName` | String | Nom utilisateur | "Alex_Vortex" |
| `groupId` | String | ID du groupe | "group_001_vikings" |
| `barId` | String | ID du bar | "bar_001_ninkasi" |
| `barName` | String | Nom du bar | "Le Ninkasi" |
| `format` | String | Format (Galopin/Demi/Pinte/Litre) | "Pinte" |
| `timeInSeconds` | Number | Temps en secondes | 4.32 |
| `color` | String | Couleur (elite/vert/orange/rouge) | "elite" |
| `distance` | Number | Distance bar en mètres | 45 |
| `latitude` | Number | Latitude enregistrement | 45.730 |
| `longitude` | Number | Longitude enregistrement | 4.830 |
| `notes` | String | Commentaires | "Super ambiance!" |
| `createdAt` | Timestamp | Date enregistrement | 2026-03-04T... |

### Exemple JSON complet

```json
{
  "id": "perf_001_alex_pinte",
  "userId": "user_123_alex",
  "userName": "Alex_Vortex",
  "groupId": "group_001_vikings",
  "barId": "bar_001_ninkasi",
  "barName": "Le Ninkasi Gerland",
  "format": "Pinte",
  "timeInSeconds": 4.32,
  "color": "elite",
  "distance": 45,
  "latitude": 45.730,
  "longitude": 4.830,
  "notes": "Premier essai, super ambiance!",
  "createdAt": {
    "_seconds": 1742760305,
    "_nanoseconds": 250000000
  }
}
```

### Thresholds de couleurs

```
Format:  Galopin  |  Demi  |  Pinte  |  Litre
---------|--------|--------|---------|--------
Elite:   < 1.7s  | < 2.8s | < 4.5s  | < 8s
Vert:    < 2.2s  | < 3.4s | < 5.3s  | < 9.2s
Orange:  < 2.8s  | < 4.1s | < 6.4s  | < 11.4s
Rouge:   ≥ 2.8s  | ≥ 4.1s | ≥ 6.4s  | ≥ 11.4s
```

### Requêtes typiques

```javascript
// Enregistrer une performance (avec géofencing)
await recordPerformance({
  userId: "user_123",
  userName: "Alex_Vortex",
  groupId: "group_001",
  barId: "bar_001",
  barName: "Le Ninkasi",
  format: "Pinte",
  timeInSeconds: 4.32,
  distance: 45, // < 100m obligatoire!
  latitude: 45.730,
  longitude: 4.830,
  notes: "Super!"
});

// Classement hebdomadaire d'un groupe
const leaderboard = await getGroupWeeklyLeaderboard(groupId);

// Meilleure perf d'un user par format
const best = await getBestPerformanceByFormat(userId, "Pinte");

// Écouter le classement en temps réel
subscribeToGroupLeaderboard(groupId, (leaderboard) => {
  console.log('Leaderboard updated:', leaderboard);
});
```

---

## 4. Authentification

### User Storage (localStorage)

```javascript
{
  "gulp_user_id": "user_123_abc...",
  "gulp_user_name": "Alex_Vortex"
}
```

**Transition future**: Remplacer par Firebase Auth (Google, Facebook, etc.)

---

## 📐 Relations entre collections

```
┌─────────────┐
│   users     │ (stocké en localStorage pour maintenant)
└──────┬──────┘
       │ crée
       │
       ├──────────────────┐
       │                  │
       ↓                  ↓
    ┌──────┐         ┌────────┐
    │ bars │         │ groups │
    └──┬───┘         └──┬─────┘
       │                │
       └────────┬───────┘
                ↓
         ┌──────────────┐
         │performances  │
         └──────────────┘

- 1 user → N groupes
- 1 groupe → N members
- 1 groupe → N performances
- 1 bar → N performances
```

---

## 🔍 Indexes recommandés

Firestore créera automatiquement les indexes quand vous les utiliserez, mais voici ceux-ci importants:

### `performances` Collection

**Index 1: Recherche par groupe + tri par date**
- Fields: `(groupId, createdAt)`
- Type: Ascending, Descending

**Index 2: Recherche par user**
- Fields: `(userId, createdAt)`
- Type: Ascending, Descending

**Index 3: Leaderboard hebdomadaire**
- Fields: `(groupId, createdAt, timeInSeconds)`

### `bars` Collection

**Index 1: Recherche par ville**
- Fields: `(city, isPartner)`
- Type: Ascending, Ascending

---

## 💾 Limites et quotas (plan Spark gratuit)

| Opération | Limite | Coût |
|-----------|--------|------|
| Lectures | 50k par jour | Gratuit |
| Écritures | 20k par jour | Gratuit |
| Suppressions | 20k par jour | Gratuit |
| Stockage | 1 GB | Gratuit |

*Voir [tarification Firebase](https://firebase.google.com/pricing) pour plus.*

---

## 🔐 Sécurité des données

### Mode test (Développement)
```firestore
allow read, write: if true;
```

### Production - Règles recommandées
```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Bars: lecture publique
    match /bars/{doc=**} {
      allow read: if true;
      allow write: if false;
    }
    
    // Groups: lecture/écriture par membres
    match /groups/{groupId} {
      allow read: if request.auth.uid in resource.data.members[].id;
      allow update: if request.auth.uid in resource.data.members[].id;
      allow create: if request.auth != null;
    }
    
    // Performances: lecture/écriture privée
    match /performances/{doc=**} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth.uid == resource.data.userId;
    }
  }
}
```

---

## 📚 Documentation officielle

- [Firestore Structure Guide](https://firebase.google.com/docs/firestore/data-model)
- [Security Rules](https://firebase.google.com/docs/firestore/security/start)
- [Best Practices](https://firebase.google.com/docs/firestore/best-practices)
