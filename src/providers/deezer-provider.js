const ProviderMusic = require('./provider-music');

class DeezerProvider extends ProviderMusic {
  constructor(fetchImpl) {
    super({ nomSource: 'deezer', adresseApi: 'https://api.deezer.com/chart/0/tracks?limit=10', fetchImpl });
  }

  transformer(data) {
    return (data.data || []).map((track, index) => ({
      rank: index + 1,
      title: track.title || track.title_short || 'Titre inconnu',
      artist: track.artist?.name || 'Artiste inconnu',
      album: track.album?.title || 'Single',
      artwork: track.album?.cover_xl || track.album?.cover_big || '',
      preview: track.preview || null,
      albumUrl: track.link || '#',
      genre: 'Musique',
    }));
  }
}

module.exports = DeezerProvider;
