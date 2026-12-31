// 판본 3의 기록은 읽기만 한다. 두 창이 동시에 진행해도 서로의 다른 항목을 덮어쓰지 않는다.
const progressPrefix = 'underground-school-v4:',
  placeKey = progressPrefix + 'place';
const recordTypes = ['bookmarks', 'won', 'found', 'errors', 'read'];
let durable = true,
  placeStamp = '',
  syncPending;
function initialProgress(legacyKey) {
  let base = {};
  try {
    base = JSON.parse(localStorage.getItem(legacyKey)) || {};
    const place = JSON.parse(localStorage.getItem(placeKey));
    if (place) Object.assign(base, place);
    const sets = Object.fromEntries(recordTypes.map((name) => [name, new Set(base[name] || [])]));
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(progressPrefix)) applyItem(sets, key, localStorage.getItem(key));
    }
    for (const name of recordTypes) base[name] = [...sets[name]];
  } catch {
    durable = false;
  }
  return base;
}
function applyItem(sets, key, value) {
  if (!key?.startsWith(progressPrefix)) return;
  const [kind, k] = key.slice(progressPrefix.length).split('/');
  if (!recordTypes.includes(kind) || !k || value === null) return;
  const id = kind === 'errors' || kind === 'won' ? k : Number(k);
  if (value === '1') sets[kind].add(id);
  else if (value === '0') sets[kind].delete(id);
}
function records() {
  return { bookmarks, won, found, errors, read };
}
function storeItem(name, k, include = true) {
  const group = records()[name];
  if (group.has(k) === include) return;
  if (include) group.add(k);
  else group.delete(k);
  try {
    localStorage.setItem(progressPrefix + name + '/' + k, include ? '1' : '0');
  } catch {
    durable = false;
  }
}
// 빠른 스크롤이나 쪽 넘기기로 스친 장면은 읽은 본문에서 제외한다.
let readTimer;
function countReading() {
  clearTimeout(readTimer);
  if (teacher || questionMode || document.hidden || !bodyPage(pos)) return;
  const inCut = $('focus').open;
  const visible = inCut ? [frameN] : ids.filter(bodyPage);
  readTimer = setTimeout(() => {
    if (teacher || questionMode || document.hidden || $('drawer').open || $('lab').open) return;
    if ($('focus').open !== inCut) return;
    for (const i of visible) if (inCut ? frameN === i : ids.includes(i)) storeItem('read', i);
  }, 900);
}
function storePlace() {
  if (teacher || questionMode) return true;
  syncLink();
  const data = JSON.stringify({
    pos,
    style,
    modeChoice,
    anchor: mode2 === 'scroll' && bodyPage(pos) ? lastAnchor : null,
    typeSize,
    bookFit,
  });
  if (data !== placeStamp) {
    try {
      localStorage.setItem(placeKey, data);
      placeStamp = data;
    } catch {
      durable = false;
    }
  }
  return durable;
}
function bindProgress() {
  document.addEventListener('visibilitychange', countReading);
  for (const id of ['drawer', 'lab']) $(id).addEventListener('close', countReading);
  window.addEventListener('storage', (e) => {
    if ((!e.key?.startsWith(progressPrefix) && !e.key?.startsWith(studyKey)) || e.key === placeKey) return;
    try {
      applyItem(records(), e.key, localStorage.getItem(e.key));
    } catch {
      return;
    }
    clearTimeout(syncPending);
    syncPending = setTimeout(() => {
      if (teacher || questionMode) return;
      if (draft && won.has(keyOf(draft.c, draft.l)) && !draft.retry) rememberDraft(null);
      syncPosition();
      const count = $('rail').querySelector('small');
      if (count) count.textContent = new Set([...won].map((k) => k.split('-')[0])).size + ' / 12';
      if ($('lab').open && $('labBody').querySelector('.chest')) {
        const y = $('labBody').scrollTop;
        bag();
        $('labBody').scrollTop = y;
      }
      if ($('lab').open && $('questSel')) {
        $('labBody')
          .querySelectorAll('[data-level]')
          .forEach(
            (btn, i) =>
              (btn.textContent = ['기초', '기본', '도전'][i] + (won.has(keyOf(quest, i)) ? ' ✓' : '')),
          );
      }
      for (const el of $('book').querySelectorAll('[data-star]'))
        if (found.has(+el.dataset.star)) el.setAttribute('opacity', '.4');
    }, 50);
  });
}
