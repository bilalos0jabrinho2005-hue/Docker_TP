class MusicService {
  constructor(providers) {
    if (!providers || typeof providers !== 'object' || Object.keys(providers).length === 0) {
      throw new TypeError('MusicService attend au moins un provider.');
    }
    this.providersParNom = new Map(Object.entries(providers).map(([name, provider]) => {
      if (!provider || typeof provider.getTopMusic !== 'function') {
        throw new TypeError(`Le provider "${name}" doit fournir getTopMusic().`);
      }
      return [name.toLowerCase(), provider];
    }));
  }

  listerSources() {
    return [...this.providersParNom.keys()];
  }

  getTop(source) {
    const provider = this.providersParNom.get(String(source).toLowerCase());
    if (!provider) throw new RangeError(`Source inconnue : ${source}`);
    return provider.getTopMusic();
  }
}

module.exports = MusicService;
