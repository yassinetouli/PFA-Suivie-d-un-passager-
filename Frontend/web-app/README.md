# AtlasTrack frontend

Frontend React/Vite de suivi GPS volontaire des passagers.

## Démarrage

```sh
npm install
npm run dev
```

Le mode démo utilise des passagers fictifs stockés dans le navigateur. Pour utiliser le backend Spring Boot, définir `VITE_API_URL` (URL de base de l’API REST) et `VITE_WS_URL` (URL de base WebSocket). Les appels REST sont regroupés dans `src/services/`; les positions sont transmises toutes les 3 secondes lorsque l’API est configurée. Le navigateur doit être autorisé à accéder à la géolocalisation.

Les comptes de démonstration sont listés dans `src/data/demoPassengers.js`. En mode démo, connectez-vous avec un de ces emails et un mot de passe de 8 caractères minimum.
