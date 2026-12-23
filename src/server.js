const express = require('express');
const AppleProvider = require('./providers/apple-provider');
const DeezerProvider = require('./providers/deezer-provider');
const MusicService = require('./services/music-service');
const MusicController = require('./controllers/music-controller');

// Composition root : les dépendances concrètes sont construites puis injectées.
function createApp({
  providers = { apple: new AppleProvider(), deezer: new DeezerProvider() },
  musicService = new MusicService(providers),
  musicController = new MusicController(musicService),
} = {}) {
  const app = express();

  app.use(express.static('public'));
  app.get('/api/sources', musicController.getSources);
  app.get('/api/top/:source', musicController.getTop);
  // Routes historiques conservées pour ne pas casser les clients existants.
  app.get('/api/songs', (req, res) => musicController.getTop({ ...req, params: { source: 'apple' } }, res));
  app.get('/api/songs/top10', (req, res) => musicController.getTop({ ...req, params: { source: 'apple' } }, res));

  return app;
}

function startServer({ port = process.env.PORT || 3000, ...dependencies } = {}) {
  const app = createApp(dependencies);
  return app.listen(port, '0.0.0.0', () => {
    console.log(`Music API disponible sur http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { createApp, startServer };
