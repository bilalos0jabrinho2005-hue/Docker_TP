# SONORA — classements musicaux

Application Express affichant les titres d’Apple/iTunes ou de Deezer. Le menu de l’interface sélectionne le provider; chaque provider convertit sa réponse externe vers le même format de chanson.

## Lancer l’application

```bash
npm install
npm start
```

Puis ouvrir `http://localhost:3000`. Avec Docker :

```bash
docker build -t music-api .
docker run --rm -p 3000:3000 music-api
```

## API

- `GET /api/sources` — retourne les providers configurés (`apple`, `deezer`).
- `GET /api/top/:source` — retourne le Top 10 de `apple` ou `deezer`.
- `GET /api/songs/top10` et `GET /api/songs` — alias historiques vers Apple.
- Toute source inconnue retourne 404; une erreur du provider externe retourne 502.

## Injection de dépendances

`src/server.js` est le point de composition. Il construit `AppleProvider` et `DeezerProvider`, les injecte dans `MusicService`, puis injecte ce service dans `MusicController`. Les paramètres de `createApp()` permettent de fournir des providers/service/controller simulés. Chaque provider accepte aussi une fonction `fetch` injectable.

### Diagramme de classes

```mermaid
classDiagram
    class server {
        +createApp(dependencies)
        +startServer(options)
    }
    class MusicController {
        -musicService
        +getTop(req, res)
        +getSources(req, res)
    }
    class MusicService {
        -providersParNom: Map
        +getTop(source)
        +listerSources()
    }
    class ProviderMusic {
        <<abstract>>
        #nomSource
        #adresseApi
        #fetch
        +getTopMusic()
        #transformer(data)*
    }
    class AppleProvider {
        +transformer(data)
    }
    class DeezerProvider {
        +transformer(data)
    }
    class Chanson {
        +rank
        +title
        +artist
        +album
        +artwork
        +preview
        +albumUrl
        +genre
    }

    server ..> MusicController : construit et injecte
    server ..> MusicService : construit et injecte
    server ..> AppleProvider : construit
    server ..> DeezerProvider : construit
    MusicController --> MusicService : délègue
    MusicService o--> ProviderMusic : providersParNom (1..*)
    ProviderMusic <|-- AppleProvider
    ProviderMusic <|-- DeezerProvider
    AppleProvider ..> Chanson : transforme en
    DeezerProvider ..> Chanson : transforme en
```

### Diagramme de séquence — sélection de Deezer

```mermaid
sequenceDiagram
    actor Navigateur
    participant App as public/app.js
    participant Express as src/server.js (Express)
    participant Controller as MusicController
    participant Service as MusicService
    participant Provider as DeezerProvider
    participant API as API Deezer

    Note over Express,Provider: Au démarrage, server.js injecte les providers apple et deezer dans MusicService, puis le service dans MusicController.
    Navigateur->>App: sélectionne « Deezer » / clique Actualiser
    App->>Express: GET /api/top/deezer
    Express->>Controller: getTop(req, res)
    Controller->>Service: getTop("deezer")
    Service->>Service: providersParNom.get("deezer")
    Service->>Provider: getTopMusic()
    Provider->>API: fetch(adresseApi, headers, timeout 10 s)
    API-->>Provider: réponse JSON
    Provider->>Provider: transformer(data.data)
    Provider-->>Service: Chanson[]
    Service-->>Controller: Chanson[]
    Controller-->>App: res.json(chansons) — 200
    App->>App: renderSongs()

    alt Source inconnue
        Service-->>Controller: RangeError
        Controller-->>App: JSON erreur — 404
    else Erreur réseau ou réponse API non OK
        Provider-->>Service: Error
        Service-->>Controller: propage Error
        Controller-->>App: JSON erreur — 502
    end
```
