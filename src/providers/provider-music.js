class ProviderMusic {
  constructor({ nomSource, adresseApi, fetchImpl = globalThis.fetch }) {
    if (new.target === ProviderMusic) {
      throw new TypeError('ProviderMusic est une classe abstraite.');
    }
    if (typeof fetchImpl !== 'function') throw new TypeError('Une fonction fetch doit être fournie.');
    this.nomSource = nomSource;
    this.adresseApi = adresseApi;
    this.fetch = fetchImpl;
  }

  async getTopMusic() {
    const response = await this.fetch(this.adresseApi, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`${this.nomSource} a répondu avec le statut ${response.status}`);
    return this.transformer(await response.json());
  }

  transformer() {
    throw new Error('transformer() doit être implémentée par un provider.');
  }
}

module.exports = ProviderMusic;
