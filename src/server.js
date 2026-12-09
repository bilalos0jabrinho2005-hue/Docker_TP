const express = require('express');

const app = express();
const port = process.env.PORT || 3000;
const ITUNES_TOP_SONGS_URL = 'https://itunes.apple.com/WebObjects/MZStoreServices.woa/ws/RSS/topsongs/limit=10/json';

app.use(express.static('public'));

async function getTopSongs() {

  //promise fetch qui récupère les chansons,s'il depasse 10 secondes on stoppe
  const response = await fetch(ITUNES_TOP_SONGS_URL, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`iTunes a répondu avec le statut ${response.status}`);
  }
// en cas de succès ,on récupère chansons
  const data = await response.json();
  const entries = data.feed?.entry || [];
//retourner les chansons en format convenable apès transformation
  return entries.map((entry, index) => {
    const preview = entry.link?.find((link) => link['im:duration'])?.attributes?.href;
    const albumUrl = entry.link?.find((link) => link.attributes?.rel === 'alternate')?.attributes?.href;
    const artwork = entry['im:image']?.at(-1)?.label || '';
//pour chaque chanson on ajoute le rank
    return {
      rank: index + 1,
      title: entry['im:name']?.label || 'Titre inconnu',
      artist: entry['im:artist']?.label || 'Artiste inconnu',
      album: entry['im:collection']?.['im:name']?.label || 'Single',
      artwork,
      preview: preview || null,
      albumUrl: albumUrl || '#',
      genre: entry.category?.attributes?.label || 'Musique',
    };
  });
}

app.get('/api/songs', async (req, res) => {
  try {
    res.json(await getTopSongs());
  } catch (error) {
    console.error('Erreur iTunes:', error.message);
    res.status(502).json({ error: 'Impossible de récupérer le classement iTunes pour le moment.' });
  }
});

app.get('/api/songs/top10', async (req, res) => {
  try {
    res.json((await getTopSongs()).slice(0, 10));
  } catch (error) {
    console.error('Erreur iTunes:', error.message);
    res.status(502).json({ error: 'Impossible de récupérer le classement iTunes pour le moment.' });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Music API disponible sur http://localhost:${port}`);
});
