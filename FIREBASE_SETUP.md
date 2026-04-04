# 🔥 Configuration Firebase - GULP

Cette guide explique comment configurer Firebase pour la base de données GULP.

## 📋 Prérequis

- Un compte Google (gratuit)
- Node.js installé

## 🚀 Étapes de Configuration

### 1. Créer un projet Firebase

1. Allez sur [https://console.firebase.google.com](https://console.firebase.google.com)
2. Cliquez sur **"Ajouter un projet"**
3. Nommez-le `gulp-app`
4. Désactivez Google Analytics (optionnel)
5. Cliquez sur **"Créer"**

### 2. Activer les services Firebase

#### a) Firestore Database (pour stocker les données)

1. Dans le menu gauche, cliquez sur **"Firestore Database"**
2. Cliquez sur **"Créer une base"**
3. Sélectionnez **"Mode de test"** (pour développement)
4. Choisissez votre région (exemple: `europe-west1`)
5. Cliquez sur **"Créer"**

#### b) Authentification anonyme

1. Cliquez sur **"Authentication"** dans le menu gauche
2. Allez dans l'onglet **"Sign-in method"**
3. Activez **"Anonymous"**
4. Cliquez sur **"Save"**

### 3. Obtenir vos clés Firebase

1. Cliquez sur l'icône ⚙️ (Paramètres du projet) en haut à gauche
2. Allez dans l'onglet **"Général"**
3. Descendez jusqu'à **"Vos applications"**
4. Cliquez sur **"Web"** (icône </> )
5. Enregistrez votre application en tant que `gulp-app`
6. Vous verrez un bloc de configuration Firebase

### 4. Configurer les variables d'environnement

1. Créez un fichier `.env` à la racine du projet (copie de `.env.example`)
2. Remplissez les valeurs depuis la configuration Firebase :

```env
VITE_FIREBASE_API_KEY=AIzaSyC_xxxxxxxxxxxxxxxxxxxxx
VITE_FIREBASE_AUTH_DOMAIN=gulp-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=gulp-app
VITE_FIREBASE_STORAGE_BUCKET=gulp-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef0123456789
```

## 📊 Structure de la Base de Données

### Collections Firestore

#### 1. **bars** - Bars et lieux de consommation

```json
{
  "id": "unique_id",
  "name": "Le Ninkasi",
  "address": "267 Rue Marcel Mérieux",
  "city": "Lyon",
  "lat": 45.730,
  "lng": 4.830,
  "isPartner": true,
  "offer": "-0,50€ sur votre conso",
  "createdAt": "2026-03-04T...",
  "rating": 4.5,
  "reviews": 12
}
```

#### 2. **groups** - Clans et groupes

```json
{
  "id": "unique_id",
  "name": "Le Clan des Vikings",
  "joinCode": "234567",
  "creatorId": "user_123",
  "members": [
    {
      "id": "user_123",
      "name": "Alex_Vortex",
      "isCreator": true,
      "joinedAt": "2026-03-04T..."
    }
  ],
  "createdAt": "2026-03-04T...",
  "updatedAt": "2026-03-04T...",
  "isActive": true
}
```

#### 3. **performances** - Temps et records

```json
{
  "id": "unique_id",
  "userId": "user_123",
  "userName": "Alex_Vortex",
  "groupId": "group_456",
  "barId": "bar_789",
  "barName": "Le Ninkasi",
  "format": "Pinte",
  "timeInSeconds": 4.32,
  "color": "elite",
  "distance": 45,
  "latitude": 45.730,
  "longitude": 4.830,
  "notes": "Premier essai!",
  "createdAt": "2026-03-04T..."
}
```

## 🔐 Règles de Sécurité Firestore

Pour le développement initial, utilisez le **mode test** qui permet les lectures/écritures libres.

Pour la production, remplacez les règles dans **Firestore > Règles** par :

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Bars: readable by all, writable by admins
    match /bars/{document=**} {
      allow read: if true;
      allow create, update, delete: if false;
    }
    
    // Groups: readable/writable by members
    match /groups/{groupId} {
      allow read, write: if request.auth.uid in resource.data.members[].id || 
                            request.auth.uid == resource.data.creatorId;
      allow create: if request.auth != null;
    }
    
    // Performances: readable by group members
    match /performances/{document=**} {
      allow read: if true;
      allow create: if request.auth != null;
    }
  }
}
```

## 🎮 Utiliser la Base de Données

### Services disponibles

Le dossier `src/services/` contient les services pour interagir avec Firebase :

- **barService.js** - Gestion des bars (CRUD, recherche)
- **groupService.js** - Gestion des groupes (création, membres, suppression)
- **performanceService.js** - Enregistrement des performances et classements
- **authService.js** - Gestion de l'authentification simple

### Exemples d'utilisation

#### Créer un bar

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
```

#### S'abonner aux bars en temps réel

```javascript
import { subscribeToAllBars } from '../services/barService';

useEffect(() => {
  const unsubscribe = subscribeToAllBars((bars) => {
    console.log('Bars mises à jour:', bars);
  });
  
  return () => unsubscribe();
}, []);
```

#### Enregistrer une performance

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
  distance: 45,
  latitude: currentLat,
  longitude: currentLng,
  notes: "Super ambiance!"
});
```

#### Créer un groupe

```javascript
import { createGroup } from '../services/groupService';

const group = await createGroup({
  name: "Le Clan des Vikings"
}, userId);
```

## ⚠️ Dépannage

### "Authentification refusée"

- Vérifiez que vous êtes en **mode test** dans Firestore
- Ou vérifiez les **règles de sécurité**

### "Collection not found"

- Les collections se créent automatiquement lors du premier document
- Vérifiez l'orthographe exacte des noms

### "Config Firebase manquantes"

- Vérifiez que `.env` existe et contient toutes les variables
- Redémarrez le serveur dev après modification du `.env`

### Test en mode anonyme

Firefox/Chrome private mode utilise firebaseConfig différent. Testez en mode public pour les tests.

## 📱 En Production

Avant de mettre en prod:

1. ✅ Changez le **mode test** → **règles restrictives**
2. ✅ Mettez en place **l'authentification réelle**
3. ✅ Configurez **les indexes Firestore** (auto-proposés)
4. ✅ Testez les **limites de lecture/écriture**
5. ✅ Mettez les clés Firebase dans les **variables d'environnement serveur**

## 🔗 Ressources

- [Firebase Console](https://console.firebase.google.com)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Authentication Docs](https://firebase.google.com/docs/auth)
- [Pricing](https://firebase.google.com/pricing) - Gratuit jusqu'à 50k lectures/jour

---

**Besoin d'aide ?** Consultez le [support Firebase](https://firebase.google.com/support) ou la [documentation officielle](https://firebase.google.com/docs).
