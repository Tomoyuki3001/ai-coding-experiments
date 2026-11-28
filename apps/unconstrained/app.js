const elements = {
  search: document.querySelector('#search'),
  clear: document.querySelector('#clear'),
  status: document.querySelector('#status'),
  count: document.querySelector('#count'),
  results: document.querySelector('#results'),
  empty: document.querySelector('#empty'),
};

let fishKanji = [];

function toHiragana(value) {
  return value.replace(/[\u30a1-\u30f6]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0x60)
  );
}

function normalize(value) {
  return toHiragana(value.trim().toLowerCase());
}

function matches(item, query) {
  if (!query) return true;
  return [item.kanji, item.hiragana, item.katakana].some((field) =>
    normalize(field).includes(query)
  );
}

function createCard(item) {
  const card = document.createElement('li');
  card.className = 'card';

  const kanji = document.createElement('div');
  kanji.className = 'card-kanji';
  kanji.textContent = item.kanji;

  const readings = document.createElement('div');
  readings.className = 'card-readings';

  const hiragana = document.createElement('span');
  hiragana.className = 'reading reading-hira';
  hiragana.textContent = item.hiragana;

  const katakana = document.createElement('span');
  katakana.className = 'reading reading-kata';
  katakana.textContent = item.katakana;

  readings.append(hiragana, katakana);
  card.append(kanji, readings);
  return card;
}

function render() {
  const query = normalize(elements.search.value);
  const found = fishKanji.filter((item) => matches(item, query));

  elements.results.replaceChildren(...found.map(createCard));
  elements.count.textContent = `${found.length}件`;
  elements.empty.hidden = found.length !== 0;
  elements.clear.hidden = elements.search.value.length === 0;
}

async function loadData() {
  try {
    const response = await fetch('../../data/fish-kanji.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    fishKanji = await response.json();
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

loadData();
