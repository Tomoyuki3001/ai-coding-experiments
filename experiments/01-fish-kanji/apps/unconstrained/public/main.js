const elements = {
  search: document.querySelector('#search'),
  clear: document.querySelector('#clear'),
  status: document.querySelector('#status'),
  count: document.querySelector('#count'),
  results: document.querySelector('#results'),
  empty: document.querySelector('#empty'),
};

const dataUrl = new URL('../../data/fish-kanji.json', document.baseURI);
let entries = [];

function toHiragana(value) {
  return value.replace(/[\u30a1-\u30f6]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0x60)
  );
}

function normalize(value) {
  return toHiragana(value.normalize('NFKC').trim().toLowerCase());
}

function matches(entry, query) {
  if (!query) return true;
  const clues = [entry.tsukuri, ...(entry.tsukuriReadings ?? [])];
  return clues.some((clue) => normalize(clue).includes(query));
}

function createCard(entry) {
  const card = document.createElement('li');
  card.className = 'card';

  const composition = document.createElement('div');
  composition.className = 'composition';
  const left = document.createElement('span');
  left.className = 'piece left';
  left.textContent = '魚';
  const plus = document.createElement('span');
  plus.className = 'plus';
  plus.textContent = '+';
  const part = document.createElement('span');
  part.className = 'piece part';
  part.textContent = entry.tsukuri;
  composition.append(left, plus, part);

  const clue = document.createElement('p');
  clue.className = 'clue';
  clue.textContent = (entry.tsukuriReadings ?? []).join(' / ');

  const kanji = document.createElement('p');
  kanji.className = 'kanji';
  kanji.textContent = entry.kanji;

  const reading = document.createElement('p');
  reading.className = 'reading';
  reading.textContent = entry.hiragana;

  const katakana = document.createElement('p');
  katakana.className = 'katakana';
  katakana.textContent = entry.katakana;

  card.append(composition, clue, kanji, reading, katakana);
  return card;
}

function render() {
  const query = normalize(elements.search.value);
  const found = entries.filter((entry) => matches(entry, query));

  elements.results.replaceChildren(...found.map(createCard));
  elements.count.textContent = `${found.length}件`;
  elements.empty.hidden = found.length !== 0;
  elements.clear.hidden = elements.search.value.length === 0;
}

async function load() {
  try {
    const response = await fetch(dataUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    entries = await response.json();
    elements.status.textContent = '';
    elements.search.disabled = false;
    render();
  } catch (error) {
    elements.status.textContent =
      'データの読み込みに失敗しました。npm start でサーバーを起動してアクセスしてください。';
    elements.status.classList.add('error');
  }
}

elements.search.addEventListener('input', render);
elements.clear.addEventListener('click', () => {
  elements.search.value = '';
  elements.search.focus();
  render();
});

load();
