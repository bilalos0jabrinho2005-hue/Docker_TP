const list = document.querySelector('#song-list');
const search = document.querySelector('#search');
const resultCount = document.querySelector('#result-count');
const errorBox = document.querySelector('#error-box');
const refreshButton = document.querySelector('#refresh');
const sourceSelect = document.querySelector('#source');
let songs = [];
let currentAudio = null;

function renderSongs() {
  const query = search.value.trim().toLocaleLowerCase('fr');
  const filtered = songs.filter((song) =>
    `${song.title} ${song.artist} ${song.album}`.toLocaleLowerCase('fr').includes(query),
  );

  resultCount.textContent = `${filtered.length} titre${filtered.length === 1 ? '' : 's'}`;
  if (!filtered.length) {
    list.innerHTML = '<div class="loading">Aucun titre ne correspond à votre recherche.</div>';
    return;
  }

  list.innerHTML = filtered.map((song) => `
    <article class="song-row">
      <span class="rank ${song.rank === 1 ? 'first' : ''}">${String(song.rank).padStart(2, '0')}</span>
      <img class="cover" src="${escapeHtml(song.artwork)}" alt="Pochette de ${escapeHtml(song.album)}" loading="lazy">
      <div><div class="song-title">${escapeHtml(song.title)}</div><div class="song-artist">${escapeHtml(song.artist)}</div></div>
      <div class="album-name" title="${escapeHtml(song.album)}">${escapeHtml(song.album)}</div>
      <span class="genre">${escapeHtml(song.genre)}</span>
      <button class="play-button" type="button" data-preview="${escapeHtml(song.preview || '')}" aria-label="Écouter un extrait de ${escapeHtml(song.title)}" title="Écouter un extrait">▶</button>
    </article>`).join('');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

async function loadSongs() {
  refreshButton.disabled = true;
  errorBox.hidden = true;
  list.innerHTML = `<div class="loading"><span class="spinner"></span> Récupération du classement ${sourceSelect.value}…</div>`;
  try {
    const response = await fetch(`/api/top/${encodeURIComponent(sourceSelect.value)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Une erreur est survenue.');
    songs = data;
    renderSongs();
  } catch (error) {
    list.innerHTML = '';
    resultCount.textContent = 'Indisponible';
    errorBox.textContent = `${error.message} Vérifiez votre connexion puis réessayez.`;
    errorBox.hidden = false;
  } finally {
    refreshButton.disabled = false;
  }
}

search.addEventListener('input', renderSongs);
refreshButton.addEventListener('click', loadSongs);
sourceSelect.addEventListener('change', loadSongs);
list.addEventListener('click', (event) => {
  const button = event.target.closest('.play-button');
  if (!button) return;
  const url = button.dataset.preview;
  if (!url) {
    errorBox.textContent = 'Aucun extrait audio n’est disponible pour ce titre.';
    errorBox.hidden = false;
    return;
  }
  errorBox.hidden = true;
  if (currentAudio && currentAudio.dataset.button === button.dataset.preview) {
    currentAudio.pause();
    currentAudio = null;
    button.classList.remove('playing');
    button.textContent = '▶';
    return;
  }
  document.querySelectorAll('.play-button.playing').forEach((item) => {
    item.classList.remove('playing');
    item.textContent = '▶';
  });
  if (currentAudio) currentAudio.pause();
  currentAudio = new Audio(url);
  currentAudio.dataset.button = url;
  button.classList.add('playing');
  button.textContent = 'Ⅱ';
  currentAudio.play().catch(() => {
    errorBox.textContent = 'La lecture de cet extrait n’a pas pu démarrer.';
    errorBox.hidden = false;
    button.classList.remove('playing');
    button.textContent = '▶';
  });
  currentAudio.addEventListener('ended', () => {
    button.classList.remove('playing');
    button.textContent = '▶';
    currentAudio = null;
  });
});

loadSongs();
