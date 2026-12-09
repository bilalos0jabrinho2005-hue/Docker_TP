# SONORA — Classement musical iTunes

Interface responsive en français affichant les 10 titres du flux RSS iTunes. Express récupère le flux côté serveur et `map` transforme chaque entrée RSS en données simples pour l’interface. Les boutons permettent d’écouter les extraits fournis par Apple lorsqu’ils sont disponibles.

## Lancer dans VS Code

1. Ouvrir le dossier dans VS Code.
2. Dans le terminal intégré, lancer `npm install` puis `npm start`.
3. Ouvrir `http://localhost:3000`.

## Avec Docker Desktop

Démarrer Docker Desktop puis, depuis le terminal de ce dossier, construire et démarrer :

```bash
docker build -t music-api .
docker run --name music-api-container -p 3000:3000 music-api
```

Ouvrir `http://localhost:3000`. Pour arrêter le conteneur : `Ctrl+C`. Pour le supprimer : `docker rm music-api-container`.

Si un conteneur du même nom existe déjà, le supprimer avant de le relancer avec la commande ci-dessus.

## API

- `GET /api/songs/top10` — classement iTunes transformé en 10 chansons.
- `GET /api/songs` — le classement complet récupéré.

Source : le flux iTunes RSS Top Songs (`/WebObjects/MZStoreServices.woa/ws/RSS/topsongs/limit=10/json`). L’application utilise `itunes.apple.com` comme nom d’hôte sécurisé pour ce même flux.
