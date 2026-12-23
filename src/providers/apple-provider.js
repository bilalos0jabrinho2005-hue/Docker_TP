const ProviderMusic = require('./provider-music');

class AppleProvider extends ProviderMusic {
  constructor(fetchImpl) {
    super({
      nomSource: 'apple',
      adresseApi: 'https://itunes.apple.com/WebObjects/MZStoreServices.woa/ws/RSS/topsongs/limit=10/json',
      fetchImpl,
    });
  }

  transformer(data) {
    return (data.feed?.entry || []).map((entry, index) => ({
      rank: index + 1,
      title: entry['im:name']?.label || 'Titre inconnu',
      artist: entry['im:artist']?.label || 'Artiste inconnu',
      album: entry['im:collection']?.['im:name']?.label || 'Single',
      artwork: entry['im:image']?.at(-1)?.label || '',
      preview: entry.link?.find((link) => link['im:duration'])?.attributes?.href || null,
      albumUrl: entry.link?.find((link) => link.attributes?.rel === 'alternate')?.attributes?.href || '#',
      genre: entry.category?.attributes?.label || 'Musique',
    }));
  }
}

module.exports = AppleProvider;
