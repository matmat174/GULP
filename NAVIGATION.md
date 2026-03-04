# GULP - Navigation Architecture (5 Tabs)

## 🎯 Navigation Structure

```
┌─────────────────────────────────────────────────────────────┐
│                         GULP APP (5 TABS)                   │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                     ACTIVE CONTENT                  │   │
│  │                                                     │   │
│  │  activeTab === 'discover'  → <Discover />          │   │
│  │  activeTab === 'groups'    → <Groups />            │   │
│  │  activeTab === 'gulp'      → <Gulp />              │   │
│  │  activeTab === 'ranking'   → <Ranking />           │   │
│  │  activeTab === 'profile'   → <Profile />           │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
├─────────────────────────────────────────────────────────────┤
│  NAVBAR (FIXED AT BOTTOM)                                   │
│                                                               │
│  [🗺️ DÉCOUVRIR] [👥 GROUPES] [🍺 GULP!]⭐ [🏆 RANKING] [👤 PROFIL] │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 📱 Detailed Tab Layout

### Tab 1: DÉCOUVRIR (Map Icon)
```
src/pages/Discover.jsx
├── Status: 🚧 Stub (ready to implement)
├── Features (planned):
│   ├── Map view (Leaflet/Mapbox)
│   ├── List view (toggle)
│   ├── Filter by: distance, partners, rating
│   └── Click bar → show details
└── Components to create:
    ├── BarsMap.jsx
    └── BarsGrid.jsx
```

### Tab 2: GROUPES (Users Icon)
```
src/pages/Groups.jsx
├── Status: 🚧 Stub (ready to implement)
├── Features (planned):
│   ├── "Mes Clans" list
│   ├── Create / Join clan
│   ├── Members list
│   └── Clan leaderboard
└── Components to create:
    ├── GroupCard.jsx
    └── InviteModal.jsx
```

### Tab 3: GULP! (Timer Icon) ⭐ CENTRAL FEATURE
```
src/pages/Gulp.jsx
├── Status: ✅ COMPLETE (220 lines)
├── Features:
│   ├── Hold 0.5s to start
│   ├── Click to stop
│   ├── Geofencing (<100m)
│   ├── Dynamic colors by performance
│   ├── Confetti for elites
│   └── Save/Share/Delete result
└── Sub-components:
    ├── Timer display
    ├── Format selector (Galopin/Demi/Pinte/Litre)
    ├── Bar selector
    └── Result card
```

### Tab 4: CLASSEMENT (Trophy Icon)
```
src/pages/Ranking.jsx
├── Status: ✅ COMPLETE (25 lines)
├── Features (current):
│   ├── Display MOCK_RANKING
│   ├── Show position, name, time, format
│   └── Color code by performance
├── Features (planned):
│   ├── Global leaderboard
│   ├── Local leaderboard (by bar)
│   ├── Filter by format
│   └── Real-time updates
└── Data source: MOCK_RANKING (future: API)
```

### Tab 5: PROFIL (User Icon)
```
src/pages/Profile.jsx
├── Status: ✅ COMPLETE (25 lines)
├── Features (current):
│   ├── User avatar (placeholder)
│   ├── Username
│   ├── Level display
│   ├── QR code (static)
│   └── Pro mode toggle
├── Features (planned):
│   ├── Statistics card
│   │   ├── Volume consommé
│   │   ├── XP progress bar
│   │   ├── Badges earned
│   │   └── Exploration points
│   ├── Edit profile
│   ├── Logout button
│   └── Settings
└── Pro Mode Features:
    ├── QR scanner
    ├── Orders log
    └── Commission tracker
```

---

## 🔄 State Management

### Global State (UserContext)
```
<UserProvider>
  user: {
    id: "u_123",
    name: "Arthur_Flow",
    avatar: "url",
    level: 12,
    xp: 1250,
    badges: [...]
  }
  
  login(userData)
  logout()
</UserProvider>
```

### Local State (App.jsx)
```
activeTab: 'gulp'        # Current tab
selectedBar: {id, name...}    # Currently selected bar
isProMode: false         # Pro/barman mode toggle
```

### Component State (individual pages)
```
Gulp.jsx:
  selectedFormat        # Galopin/Demi/Pinte/Litre
  time                  # Elapsed milliseconds
  isRunning             # Timer active?
  lastPerf              # Latest result
  
Profile.jsx:
  isProMode             # Toggle Pro mode
```

---

## 🎨 Visual Hierarchy

```
┌─────────────────────────────────────────────────────┐
│  HEADER (Optional per page)                        │
├─────────────────────────────────────────────────────┤
│                                                      │
│                   MAIN CONTENT                      │
│                   (Scrollable)                      │
│                                                      │
│                 ↓ Page 1 ↓  Page 2 ↓  ...           │
│                                                      │
├─────────────────────────────────────────────────────┤
│  NAVBAR (Fixed)  🗺️  👥  🍺⭐  🏆  👤             │
└─────────────────────────────────────────────────────┘
```

---

## 🔀 Navigation Flow

```
App.jsx
├── [Select Tab: activeTab = 'discover']
│   └── <Discover />
│       ├── Show map or list
│       └── Click bar → update selectedBar
│
├── [Select Tab: activeTab = 'groups']
│   └── <Groups />
│       ├── Show my clans
│       └── Click clan → navigate to clan details
│
├── [Select Tab: activeTab = 'gulp'] ⭐
│   └── <Gulp selectedBar={bar} />
│       ├── Timer central feature
│       ├── Format selector
│       ├── Bar selector
│       └── Record performance
│
├── [Select Tab: activeTab = 'ranking']
│   └── <Ranking />
│       ├── Global leaderboard
│       └── Filter options
│
└── [Select Tab: activeTab = 'profile']
    └── <Profile isProMode={bool} />
        ├── User stats
        ├── QR code
        └── Pro mode toggle
```

---

## 💾 Data Flow

```
User Action (click tab)
  ↓
Navbar.jsx onClick
  ↓
App.jsx setActiveTab(tab)
  ↓
Re-render appropriate page
  ↓
Page fetches data (API or mock)
  ↓
Display content
```

---

## 🚧 Implementation Timeline

### Phase 1: Authentication (add before tabs)
```jsx
<App />
├── NOT logged in → <Auth />
└── Logged in → [5 TAB NAVIGATION]
```

### Phase 2: Backend Integration
```
Pages (Discover, Groups) → API calls
├── GET /api/bars/nearby
├── GET /api/clans/{userId}
├── GET /api/rankings/global
└── POST /api/gulps/record
```

### Phase 3: Real-time Updates
```
<UserContext> + WebSocket
├── Rank changes → notify users
├── New performances → leaderboard updates
└── Clan activities → activity feed
```

---

## 📦 Component Export Map

```
src/App.jsx
  export default App

src/components/Navbar.jsx
  export default Navbar
  
src/components/ui/Button.jsx
  export default Button
  
src/components/ui/Card.jsx
  export default Card
  
src/pages/*.jsx
  export default [PageName]
  
src/contexts/UserContext.jsx
  export { UserProvider, useUser }
  
src/hooks/useGeolocation.js
  export default useGeolocation
  
src/utils/performance.js
  export { PERFORMANCE_THRESHOLDS, getTimerColor }
  
src/utils/mockData.js
  export { MOCK_BARS, MOCK_RANKING }
```

---

## 🎮 Tab Styling

### Active Tab
```css
/* Text color: Neon yellow */
color: #CEFF00;

/* Optional: slightly larger/bolder */
font-weight: 600;
```

### Inactive Tab
```css
/* Text color: Gray */
color: rgb(113, 113, 122); /* zinc-600 */
```

### Navbar Container
```css
position: fixed;
bottom: 0;
background: rgba(0, 0, 0, 0.8);
backdrop-filter: blur(xl);
border-top: 1px solid rgb(24, 24, 27); /* zinc-900 */
```

---

## 🔜 Future Enhancements

### Nested Routes (optional upgrade)
```
Current: Single level (5 tabs)
Future:  /discover/bars/:id/details
         /groups/:groupId/members
```

### Animations
```
Tab switching: Fade + slide animations
Page transitions: Smooth snappiness
```

### Mobile Gestures
```
Swipe left/right: Navigate tabs
Long press tab: Show tab tooltip
```

---

## 📊 Navigation State Machine

```
START
  ↓
[User logs in]
  ↓ 
App mounted → activeTab = 'gulp' (default)
  ↓
┌─────────────────────┐
│  GULP TAB SELECTED  │
│  (default view)     │
└─────────────────────┘
  ↓ [click DISCOVER]
┌─────────────────────┐
│  DISCOVER TAB       │
│  (showing map)      │
└─────────────────────┘
  ↓ [click GULP]
┌─────────────────────┐
│  GULP TAB SELECTED  │
│  (back to timer)    │
└─────────────────────┘
  ...loop...
```

---

## ✨ Summary

- **5 main tabs** organized in Navbar
- **1 central feature**: GULP chronomètre (always accessible)
- **1 global context**: UserContext for state
- **Modular pages**: Each tab is independent component
- **Ready to extend**: Add nested routes, authentication, API integration

**Current Status:** ✅ Ready for development
**Next Phase:** Add authentication layer
**Timeline:** 2-3 weeks to MVP (with backend)

---

**Navigation Architecture Finalized:** March 4, 2026
