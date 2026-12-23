class MusicController {
  constructor(musicService) {
    this.musicService = musicService;
    this.getTop = this.getTop.bind(this);
    this.getSources = this.getSources.bind(this);
  }

  async getTop(req, res) {
    try {
      res.json(await this.musicService.getTop(req.params.source));
    } catch (error) {
      const status = error instanceof RangeError ? 404 : 502;
      res.status(status).json({ error: error.message });
    }
  }

  getSources(req, res) {
    res.json(this.musicService.listerSources());
  }
}

module.exports = MusicController;
