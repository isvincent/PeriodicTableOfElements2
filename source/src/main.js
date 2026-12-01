import '@fontsource-variable/outfit';
import '@fontsource-variable/noto-sans-tc';
import './style.css';
import { elements, families } from './data.js';
import { createAudio } from './audio.js';
import { configurePwa } from './pwa.js';

const strokes = {
  atom: '<ellipse cx="12" cy="12" rx="10" ry="4.4"/><ellipse cx="12" cy="12" rx="10" ry="4.4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  box: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Z"/><path d="m3 7 9 5 9-5M12 12v10M7.5 4.5l9 5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  muted: '<path d="M11 5 6 9H3v6h3l5 4V5Zm5 4 5 6m0-6-5 6"/>',
  sound: '<path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9.1a3 3 0 0 1 5.8 1c0 1.7-2.9 2.4-2.9 4m0 2.9h.01"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  focus: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="3"/>',
  move: '<path d="M12 3v18M3 12h18m-12-6 3-3 3 3m-6 12 3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3"/>',
  person:
    '<circle cx="12" cy="7.5" r="3.3"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m-8 0 1-5 1 5"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  flask:
    '<path d="M9 3h6m-5 0v6l-5.6 9.3A1.8 1.8 0 0 0 6 21h12a1.8 1.8 0 0 0 1.6-2.7L14 9V3M7 15h10"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${strokes[name]}</svg>`;
}
document.querySelectorAll('[data-icon]').forEach((node) => {
  node.innerHTML = icon(node.dataset.icon);
});

const $ = (id) => document.getElementById(id);
const search = $('element-search');
const grid = $('element-grid');
const detail = $('detail-content');
const viewport = $('viewport');
const markers = Object.fromEntries(
  [...$('hotspots').querySelectorAll('button')].map((button) => [button.dataset.action, button]),
);
const actions = [...document.querySelectorAll('button[data-action]')];
const byNumber = new Map();
const activity = $('classroom-activity');
configurePwa();

const audio = createAudio();
let classroom,
  ready = false,
  family = '',
  selected = elements[7],
  matchCount = elements.length,
  currentMatches = elements;
let active = '',
  guideStep = 0,
  scanning = false,
  docked = false,
  signal = 24;
const topics = [
  '元素按照原子序由小到大排列。原子序等於原子核內的質子數。',
  '橫列叫週期，直欄叫族。同一族的許多元素有相似的化學性質。',
  '試著選擇氦、氖和氬。它們都在第 18 族，屬於惰性氣體。',
];
const familyStyle = (key) =>
  `--family-fill:${families[key].fill};--family-ink:${families[key].ink};--family-color:${families[key].color}`;

function label(text, column, row, className = 'axis-label') {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  span.style.gridColumn = column;
  span.style.gridRow = row;
  span.setAttribute('aria-hidden', 'true');
  grid.append(span);
}
for (let group = 1; group <= 18; group++) label(group, group + 1, 1);
for (let period = 1; period <= 7; period++) label(period, 1, period + 1);
label('＊', 4, 7, 'series-slot');
label('†', 4, 8, 'series-slot');
label('＊ 鑭系', '1 / 4', 10, 'series-label');
label('† 錒系', '1 / 4', 11, 'series-label');

for (const item of elements) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'element-cell';
  button.dataset.z = item.z;
  const name = `${item.z} ${item.name} ${item.symbol}`;
  button.title = `${name} · ${item.english}`;
  button.setAttribute('aria-label', name);
  button.style.cssText = `${familyStyle(item.family)};grid-column:${item.column + 1};grid-row:${item.row + 1}`;
  button.innerHTML = `<small>${item.z}</small><span>${item.symbol}</span>`;
  button.tabIndex = -1;
  button.addEventListener('click', () => select(item));
  byNumber.set(item.z, button);
  grid.append(button);
}
for (const [key, group] of Object.entries(families)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.style.cssText = familyStyle(key);
  button.dataset.family = key;
  button.setAttribute('aria-pressed', 'false');
  button.innerHTML = `<i></i><span>${group.label}</span>`;
  button.addEventListener('click', () => {
    family = family === key ? '' : key;
    applyFilters();
  });
  $('legend').append(button);
}

function applyFilters() {
  const query = search.value.trim().toLowerCase();
  const terms = (item) => [item.name, item.symbol.toLowerCase(), item.english.toLowerCase()];
  currentMatches = elements.filter(
    (item) =>
      (!family || item.family === family) &&
      (!query ||
        (/^\d+$/.test(query)
          ? item.z === Number(query)
          : terms(item).some((term) => term.includes(query)))),
  );
  if (query)
    currentMatches.sort(
      (a, b) => Number(terms(b).includes(query)) - Number(terms(a).includes(query)),
    );
  matchCount = currentMatches.length;
  const matches = new Set(currentMatches.map((item) => item.z));
  const tabTarget = matches.has(selected.z) ? selected.z : currentMatches[0]?.z;
  for (const [z, button] of byNumber) {
    const matched = matches.has(z);
    button.classList.toggle('is-dim', !matched);
    button.disabled = !matched;
    button.tabIndex = z === tabTarget ? 0 : -1;
  }
  $('element-count').textContent =
    query || family ? `${matchCount} / ${elements.length} 種` : `${elements.length} 種元素`;
  $('search-empty').hidden = matchCount !== 0;
  $('legend')
    .querySelectorAll('button')
    .forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.family === family)),
    );
}
search.addEventListener('input', applyFilters);
search.addEventListener('keydown', (event) => {
  const first = currentMatches[0];
  if (event.key === 'Enter' && first) {
    event.preventDefault();
    select(first);
    byNumber.get(first.z).focus();
  }
});
grid.addEventListener('keydown', (event) => {
  const rowKey = event.key === 'ArrowUp' || event.key === 'ArrowDown';
  const columnKey = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
  const item = elements[Number(event.target.dataset.z) - 1];
  if (!item || (!rowKey && !columnKey)) return;
  event.preventDefault();
  const sign = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 1;
  const candidates = currentMatches.filter((other) =>
    rowKey
      ? other.column === item.column && (other.row - item.row) * sign > 0
      : other.row === item.row && (other.column - item.column) * sign > 0,
  );
  candidates.sort((a, b) => sign * (rowKey ? a.row - b.row : a.column - b.column));
  if (candidates[0]) byNumber.get(candidates[0].z).focus();
});

function select(item, quiet = false) {
  byNumber.get(selected.z).setAttribute('aria-pressed', 'false');
  selected = item;
  byNumber.get(item.z).setAttribute('aria-pressed', 'true');
  $('detail-index').textContent = `原子序 ${String(item.z).padStart(3, '0')}`;
  detail.innerHTML = `<div style="${familyStyle(item.family)}">
    <div class="detail-main"><div class="element-tile"><small>${item.z}</small>${item.symbol}</div><div><p class="element-name">${item.name}</p><p class="element-english">${item.english}</p><span class="family-name">${families[item.family].label}</span></div><div class="atom-drawing" aria-hidden="true"><span style="--orbit:0deg"></span><span style="--orbit:60deg"></span><span style="--orbit:120deg"></span><b></b></div></div>
    <dl class="element-metrics"><div><dt>原子序</dt><dd>${item.z}</dd></div><div><dt>標準原子量</dt><dd>${item.mass}</dd></div><div><dt>週期</dt><dd>${item.period}</dd></div><div><dt>族</dt><dd>${item.group ?? '—'}</dd></div></dl>
    <p class="element-note">${item.note}${item.mass === '—' ? ' 此元素無標準原子量。' : ''}</p></div>`;
  classroom?.select(item);
  if (active === 'bench' || active === 'board') updateActivity();
  applyFilters();
  if (!quiet) audio.cue([410 + item.period * 38, 565 + item.period * 43]);
}
for (const button of byNumber.values()) button.setAttribute('aria-pressed', 'false');
select(selected, true);

function setReady(usable, message) {
  ready = usable;
  $('stage-message').hidden = usable;
  $('stage-message').textContent = message;
  $('scene-state').textContent = usable ? '3D 場景就緒' : '場景無法顯示';
  $('scene-state').parentElement.classList.toggle('is-error', !usable);
  document.querySelectorAll('[data-camera]').forEach((button) => {
    button.disabled = !usable;
  });
  if (!usable)
    Object.values(markers).forEach((button) => {
      button.hidden = true;
    });
  if (active === 'bench' || active === 'board') updateActivity();
}

function changeSignal(value) {
  signal = value;
  const meter = $('scan-meter'),
    reading = $('scan-value');
  if (meter) meter.value = signal;
  if (reading) reading.textContent = `${signal}%`;
}

function updateActivity() {
  activity.hidden = !active;
  if (!active) return;
  const hasFocus = activity.contains(document.activeElement);
  const focusedAction = hasFocus ? document.activeElement.dataset.activity : null;
  let title,
    description,
    controls = '';
  if (active === 'teacher') {
    title = `老師導覽 · ${guideStep + 1} / ${topics.length}`;
    description = topics[guideStep];
    if (guideStep > 0) controls += '<button type="button" data-activity="previous">上一段</button>';
    controls +=
      guideStep < topics.length - 1
        ? '<button type="button" data-activity="next">下一段</button>'
        : '<button type="button" data-activity="catalog">找找第 18 族</button>';
  } else if (active === 'board') {
    title = '元素展示牆';
    description = ready
      ? `目前標示 ${selected.name}（${selected.symbol}）。點牆上的色塊可切換元素。`
      : `目前選取 ${selected.name}（${selected.symbol}）。`;
    controls = '<button type="button" data-activity="catalog">搜尋元素</button>';
  } else {
    title = '原子實驗台';
    description = `樣本 ${selected.symbol} · 原子序 ${selected.z}。示意模型用於觀察儀器。`;
    if (ready)
      controls = `<div class="meter"><span>模擬訊號</span><progress id="scan-meter" max="100" value="${signal}" aria-label="模擬訊號"></progress><span id="scan-value">${signal}%</span></div><div class="activity-actions">
      <button type="button" data-activity="scan" aria-pressed="${scanning}">${scanning ? '停止掃描' : '啟動掃描'}</button><button type="button" data-activity="dock" aria-pressed="${docked}">${docked ? '移回燒瓶' : '移動燒瓶'}</button></div>`;
  }
  activity.innerHTML = `<div class="activity-header"><strong>${title}</strong><button type="button" class="utility icon-only" data-activity="close" aria-label="關閉互動面板">${icon('close')}</button></div><p>${description}</p>${active === 'bench' ? controls : `<div class="activity-actions">${controls}</div>`}`;
  if (focusedAction)
    (
      activity.querySelector(`[data-activity="${focusedAction}"]`) ??
      activity.querySelector('.activity-actions button')
    )?.focus({ preventScroll: true });
}

function activate(name) {
  if (active !== name && name === 'teacher') guideStep = 0;
  active = name;
  goTo('classroom');
  actions.forEach((button) => {
    const on = button.dataset.action === name;
    button.classList.toggle('is-active', on);
    button.setAttribute('aria-expanded', String(on));
  });
  $('view-label').textContent = { teacher: '老師導覽', board: '元素展示牆', bench: '原子實驗台' }[
    name
  ];
  classroom?.guide(name === 'teacher');
  classroom?.setView(name);
  updateActivity();
  audio.cue([328, 492]);
}
function closeActivity() {
  active = '';
  actions.forEach((button) => {
    button.classList.remove('is-active');
    button.setAttribute('aria-expanded', 'false');
  });
  classroom?.guide(false);
  updateActivity();
}
function reset() {
  closeActivity();
  $('view-label').textContent = '教室全景';
  classroom?.setView('home');
}
actions.forEach((button) => {
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', activity.id);
  button.addEventListener('click', (event) => {
    activate(button.dataset.action);
    if (event.detail === 0)
      activity.querySelector('.activity-actions button')?.focus({ preventScroll: true });
  });
});
document.querySelectorAll('[data-camera]').forEach((button) =>
  button.addEventListener('click', () => {
    if (button.dataset.camera === 'home') reset();
    else classroom?.zoom(button.dataset.camera === 'in' ? 0.83 : 1.2);
  }),
);

function goTo(section) {
  document.querySelectorAll('.navigation a').forEach((link) => {
    if (link.dataset.nav === section) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
document
  .querySelectorAll('[data-nav]')
  .forEach((link) => link.addEventListener('click', () => goTo(link.dataset.nav)));
window.addEventListener('hashchange', () =>
  goTo(location.hash === '#periodic' ? 'periodic' : 'classroom'),
);
if (location.hash === '#periodic') goTo('periodic');

function focusSearch() {
  goTo('periodic');
  $('periodic').scrollIntoView({ block: 'start' });
  search.focus({ preventScroll: true });
}
function setScanning(on) {
  if (scanning === on) return;
  scanning = on;
  classroom?.scan(scanning);
  audio.scan(scanning);
  audio.cue(scanning ? [310, 520, 730] : [510, 310]);
  updateActivity();
}
function moveSample() {
  docked = !docked;
  classroom?.dock(docked);
  audio.cue([285, 420]);
  updateActivity();
}
function instrument(command) {
  if (active !== 'bench') activate('bench');
  if (command === 'dock') moveSample();
  else setScanning(command === 'start');
}
activity.addEventListener('click', (event) => {
  const command = event.target.closest('button')?.dataset.activity;
  if (command === 'close') {
    const returnTo = actions.find((button) => button.dataset.action === active && !button.hidden);
    closeActivity();
    returnTo?.focus({ preventScroll: true });
  }
  if (command === 'previous' || command === 'next') {
    guideStep += command === 'next' ? 1 : -1;
    updateActivity();
    audio.cue([420]);
  }
  if (command === 'catalog') {
    if (active === 'teacher') {
      search.value = '';
      family = 'noble';
      applyFilters();
    }
    focusSearch();
  }
  if (command === 'scan') setScanning(!scanning);
  if (command === 'dock') moveSample();
});

const audioToggle = $('audio-toggle');
audioToggle.setAttribute('aria-label', '音效關閉');
audioToggle.addEventListener('click', async () => {
  audioToggle.disabled = true;
  try {
    const enabled = await audio.toggle();
    const label = enabled ? '音效開啟' : '音效關閉';
    audioToggle.setAttribute('aria-pressed', String(enabled));
    audioToggle.setAttribute('aria-label', label);
    audioToggle.querySelector('[data-icon]').innerHTML = icon(enabled ? 'sound' : 'muted');
    audioToggle.querySelector('.utility-label').textContent = label;
  } catch {
    audioToggle.setAttribute('title', '瀏覽器無法啟動音訊');
  } finally {
    audioToggle.disabled = false;
  }
});
$('help-button').addEventListener('click', () => $('help-dialog').showModal());
document.addEventListener('keydown', (event) => {
  if (
    event.key === '/' &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !document.querySelector('dialog[open]') &&
    !event.target.closest('input, textarea, [contenteditable]')
  ) {
    event.preventDefault();
    focusSearch();
  }
});

try {
  const { createClassroom } = await import('./scene.js');
  classroom = createClassroom(viewport, markers, {
    firstRender: () => setReady(true, ''),
    select,
    activate,
    reset,
    instrument,
    signal: changeSignal,
    contextLost: () => setReady(false, '3D 顯示暫時中斷。請重新整理頁面，或繼續使用元素週期表。'),
    contextRestored: () => setReady(true, ''),
  });
  classroom.select(selected);
  if (active) {
    classroom.guide(active === 'teacher');
    classroom.setView(active, true);
  }
} catch (error) {
  console.warn('3D classroom unavailable:', error);
  setReady(false, '此瀏覽器無法啟用 3D 場景。你仍可搜尋 118 種元素並閱讀老師導覽。');
}
