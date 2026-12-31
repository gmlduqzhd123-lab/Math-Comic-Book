// 한 단원에 쓰는 원화는 읽기 화면과 같은 함수에서 찾는다. 캐시에 실제로 남은 파일만 센다.
const shelfCache = 'math-comic-v7';
const downloads = new Map();
const missingArt = new Set();
let activeDownload = false;
function lessonArt(ch) {
  if (!ch) return Object.values(assets);
  if (!downloads.has(ch)) {
    const files = new Set([assets.jacket]);
    const collect = html => {
      for (const m of html.matchAll(/href="(media\/[\w-]+\.webp)"/g)) files.add(m[1]);
    };
    for (const r of pages.filter(x => x.ch === ch)) {
      collect(draw(r.n + 3));
      collect(screenPage(r.n + 3, 0.5));
      collect(heroArt(r, 0, 0, 800, 400));
      for (const who of ['a','b']) collect(actorArt(r, who, 0, 0, 380, 350));
    }
    collect(reaction(ch, 0, 0, 800, 400));
    if (assets['W'+ch]) files.add(assets['W'+ch]);
    downloads.set(ch, [...files].filter(Boolean));
  }
  return downloads.get(ch);
}
function showArtNotice(msg) {
  const box = $('connection');
  if (!box) return;
  box.querySelector('span').textContent = msg;
  box.hidden = !msg;
}
let retryRun = 0;
async function retryArtwork() {
  const run = ++retryRun;
  const current = () => [...document.querySelectorAll('image[href^="media/"]')].filter(el => missingArt.has(el.getAttribute('href')));
  const paths = [...new Set(current().map(el => el.getAttribute('href')))];
  if (!paths.length) return showArtNotice('');
  showArtNotice('빠진 그림을 다시 불러오고 있어요.');
  await Promise.allSettled(paths.map(async path => {
    // SVG의 하위 image는 브라우저에 따라 load가 document까지 전달되지 않는다.
    const img = new Image();
    img.src = path;
    await img.decode();
    if (run !== retryRun) return;
    missingArt.delete(path);
    for (const el of document.querySelectorAll('image[href="' + path + '"]')) {
      el.removeAttribute('href');
      el.setAttribute('href', path);
    }
  }));
  if (run === retryRun) showArtNotice(current().length ? '남은 그림이 있어요. 다시 받아 보세요.' : '');
}
function bindArtRecovery() {
  const artEvent = e => e.target?.localName === 'image' && e.target.getAttribute('href');
  document.addEventListener('error', e => {
    const file = artEvent(e);
    if (!file || !file.startsWith('media/')) return;
    missingArt.add(file);
    showArtNotice('그림을 받지 못했어요. 연결되면 다시 불러올게요.');
  }, true);
  document.addEventListener('load', e => {
    const file = artEvent(e);
    if (!file || !missingArt.delete(file)) return;
    if (![...document.querySelectorAll('image')].some(el => missingArt.has(el.getAttribute('href')))) showArtNotice('');
  }, true);
  window.addEventListener('online', retryArtwork);
  $('retryArt').onclick = retryArtwork;
  $('closeNotice').onclick = () => showArtNotice('');
}
async function offlineShelf() {
  if ($('drawer').open) $('drawer').close();
  openLab('오프라인 책장', '<p>인터넷이 될 때 그림을 미리 받아 두세요. 이 브라우저의 사이트 데이터를 지우면 다시 받아야 해요.</p><div id="packs"></div><p id="packNote" role="status"></p>');
  const root = $('packs'), note = $('packNote');
  if (!('serviceWorker' in navigator) || !window.caches) {
    note.textContent = '이 브라우저에서는 미리 저장할 수 없어요. 온라인으로 읽어 주세요.';
    return;
  }
  const titles = ['전체 웹툰', ...units.map(u => 'B' + u.ch + ' · ' + u.math)];
  root.innerHTML = titles.map((t,ch) => '<button data-pack="'+ch+'"><span>'+esc(t)+'</span><small>확인 중</small></button>').join('');
  async function paint() {
    const cache = await caches.open(shelfCache);
    const urls = new Set((await cache.keys()).map(req=>req.url));
    const ready = !!navigator.serviceWorker.controller && urls.has(new URL('./', location.href).href);
    for (const b of root.children) {
      const files = lessonArt(+b.dataset.pack);
      const n = files.filter(f=>urls.has(new URL(f,location.href).href)).length;
      const done = ready && n === files.length;
      b.disabled = activeDownload || done;
      b.classList.toggle('packed',done);
      b.querySelector('small').textContent = done ? '✓ 준비 완료' : n + '/' + files.length + ' · 저장';
    }
  }
  const unavailable = () => note.textContent = '저장 공간과 인터넷 연결을 확인한 뒤 다시 시도하세요.';
  root.onclick = async e => {
    const button = e.target.closest('[data-pack]');
    if (!button || activeDownload) return;
    const ch = +button.dataset.pack, files = lessonArt(ch);
    activeDownload = true;
    try {
      await paint();
      note.textContent = '저장 준비 중…';
      await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,15000))]);
      const cache = await caches.open(shelfCache);
      let n = 0, errors = 0;
      const queue = [...files];
      async function take() {
        while (queue.length) {
          const file = queue.shift();
          try {
            if (!await cache.match(file)) {
              const res = await fetch(file,{cache:'force-cache'});
              if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) throw Error();
              await cache.put(file,res);
            }
            n++;
          } catch { errors++; }
          button.querySelector('small').textContent = n + ' / ' + files.length;
          note.textContent = titles[ch] + ' · 그림 ' + n + '개 저장';
        }
      }
      await Promise.all(Array.from({length:4},take));
      if (errors) unavailable();
      else {
        note.textContent = titles[ch] + ' 저장을 마쳤어요.';
        retryArtwork();
      }
    } catch { unavailable(); }
    finally {
      activeDownload = false;
      if (root.isConnected) await paint().catch(unavailable);
      else if ($('packs')) $('packs').dispatchEvent(new Event('updated'));
    }
  };
  root.addEventListener('updated',()=>paint().catch(unavailable));
  await paint().catch(unavailable);
}
document.addEventListener('DOMContentLoaded', bindArtRecovery);
