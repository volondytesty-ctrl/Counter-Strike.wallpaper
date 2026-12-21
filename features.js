/* OBOI.TOP features.js — ядро */
(function () {
  const KEY = 'oboi_features';
  const SETTINGS_KEY = 'oboi_settings';
  const LIKES_LOCAL = 'oboi_likes_local';
  const DL_KEY = 'oboi_downloads';

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  /* ---------- ТОСТЫ ---------- */
  function toast(msg, type = 'ok') {
    let el = document.getElementById('toastBox');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toastBox';
      el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none;';
      document.body.appendChild(el);
    }
    const t = document.createElement('div');
    t.textContent = msg;
    const bg = type === 'err' ? '#ff5e5e' : '#2f7d32';
    t.style.cssText = `background:${bg};color:#fff;padding:10px 18px;border-radius:10px;font-size:14px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.4);opacity:0;transition:opacity .25s, transform .25s;transform:translateY(10px);`;
    el.appendChild(t);
    requestAnimationFrame(() => { t.style.opacity = '1'; t.style.transform = 'translateY(0)'; });
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(10px)'; setTimeout(() => t.remove(), 300); }, 2200);
  }
  window.toast = toast;

  /* ---------- КАСТОМНЫЙ КУРСОР ---------- */
  function initCursor() {
    const s = store.get(SETTINGS_KEY, {});
    if (s.cursor === false) return;
    if (matchMedia('(pointer: coarse)').matches) return;
    const c = document.createElement('div');
    c.id = 'oboiCursor';
    c.style.cssText = 'position:fixed;width:18px;height:18px;border-radius:50%;border:2px solid var(--accent);pointer-events:none;z-index:10000;transition:width .2s,height .2s,background .2s;transform:translate(-50%,-50%);';
    document.body.appendChild(c);
    document.addEventListener('mousemove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; });
    document.addEventListener('mousedown', () => { c.style.width = '10px'; c.style.height = '10px'; c.style.background = 'var(--accent)'; });
    document.addEventListener('mouseup', () => { c.style.width = '18px'; c.style.height = '18px'; c.style.background = 'transparent'; });
  }

  /* ---------- ЗВУКИ КЛИКА ---------- */
  let audioCtx = null;
  function clickSound() {
    const s = store.get(SETTINGS_KEY, {});
    if (s.sound === false) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = 660;
      g.gain.value = 0.04;
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + 0.06);
    } catch {}
  }
  document.addEventListener('click', e => {
    if (e.target.closest('button, a, .card, .nav-tab')) clickSound();
  });

  /* ---------- КОНФЕТТИ ---------- */
  function confetti(x, y) {
    const colors = ['#66c0f4', '#a64bff', '#ff4d6d', '#4cd964', '#ff9500'];
    for (let i = 0; i < 18; i++) {
      const d = document.createElement('div');
      d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:8px;height:8px;border-radius:2px;background:${colors[i % colors.length]};pointer-events:none;z-index:10001;`;
      document.body.appendChild(d);
      const angle = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 120;
      d.animate([
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist + 80}px) rotate(${Math.random() * 360}deg) scale(.4)`, opacity: 0 }
      ], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => d.remove();
    }
  }
  window.confetti = confetti;

  /* ---------- ЛАЙКИ БЕЗ РЕГИСТРАЦИИ ---------- */
  const localLikes = () => store.get(LIKES_LOCAL, {});
  window.getLocalLikes = localLikes;
  window.toggleLocalLike = (id, x, y) => {
    const l = localLikes();
    l[id] = !l[id];
    store.set(LIKES_LOCAL, l);
    if (l[id] && x != null) confetti(x, y);
    // background sync
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(reg => reg.sync?.register('sync-likes').catch(() => {}));
    }
    return l[id];
  };

  /* ---------- СИНХРОНИЗАЦИЯ ЛОКАЛЬНЫХ ЛАЙКОВ С АККАУНТОМ ---------- */
  window.syncLocalLikesToAccount = async function () {
    if (!window.currentUser || !window.saveLike) return;
    const l = localLikes();
    const ids = Object.keys(l).filter(id => l[id]);
    for (const id of ids) {
      try { await window.saveLike(window.currentUser.uid, id, true); } catch {}
    }
  };

  /* ---------- СЧЁТЧИК СКАЧИВАНИЙ ---------- */
  window.bumpDownload = function (id) {
    const d = store.get(DL_KEY, {});
    d[id] = (d[id] || 0) + 1;
    store.set(DL_KEY, d);
    return d[id];
  };
  window.getDownloads = function (id) {
    return store.get(DL_KEY, {})[id] || 0;
  };

  /* ---------- SHARE-ССЫЛКА ---------- */
  window.shareWallpaper = async function (w) {
    const url = new URL(location.href);
    url.hash = 'w=' + encodeURIComponent(w.id);
    const shareData = { title: 'OBOI.TOP — ' + w.title, text: 'Обои ' + w.title, url: url.toString() };
    if (navigator.share) {
      try { await navigator.share(shareData); return; } catch {}
    }
    try { await navigator.clipboard.writeText(url.toString()); toast('Ссылка скопирована'); }
    catch { prompt('Скопируй ссылку:', url.toString()); }
  };

  /* ---------- QR-КОД ---------- */
  window.showQR = function (text) {
    let box = document.getElementById('qrModal');
    if (!box) {
      box = document.createElement('div');
      box.id = 'qrModal';
      box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.8);backdrop-filter:blur(6px);z-index:12000;display:none;align-items:center;justify-content:center;padding:20px;';
      box.innerHTML = `<div style="background:#16202d;border-radius:16px;padding:22px;text-align:center;max-width:320px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.7);">
        <div style="font-weight:700;margin-bottom:12px;color:#c7d5e0;">📱 QR для скачивания</div>
        <img id="qrImg" style="width:240px;height:240px;background:#fff;border-radius:12px;padding:8px;display:block;margin:0 auto;" alt="QR">
        <button id="qrClose" style="margin-top:14px;padding:10px 18px;border-radius:8px;border:none;background:linear-gradient(90deg,#66c0f4,#a64bff);color:#fff;font-weight:700;cursor:pointer;">Закрыть</button>
      </div>`;
      document.body.appendChild(box);
      box.addEventListener('click', e => { if (e.target === box) box.style.display = 'none'; });
      box.querySelector('#qrClose').onclick = () => box.style.display = 'none';
    }
    const img = box.querySelector('#qrImg');
    img.src = 'https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=' + encodeURIComponent(text);
    box.style.display = 'flex';
  };

  /* ---------- АНИМАЦИЯ ПЕРЕХОДА СТРАНИЦ ---------- */
  function initPageTransitions() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity .25s';
    requestAnimationFrame(() => { document.body.style.opacity = '1'; });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href$=".html"]');
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      document.body.style.opacity = '0';
      setTimeout(() => location.href = a.href, 220);
    });
  }

  /* ---------- «ЧТО НОВОГО» ---------- */
  function initWhatsNew() {
    const VER = '2026.12';
    const seen = store.get('oboi_whatsnew', null);
    if (seen === VER) return;
    const m = document.createElement('div');
    m.id = 'whatsNewModal';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.8);backdrop-filter:blur(6px);z-index:12000;display:flex;align-items:center;justify-content:center;padding:20px;';
    m.innerHTML = `<div style="background:#16202d;border-radius:16px;max-width:440px;width:100%;padding:24px;color:#c7d5e0;box-shadow:0 20px 60px rgba(0,0,0,.7);">
      <h2 style="margin:0 0 10px;font-size:20px;">🎉 Что нового в OBOI.TOP</h2>
      <ul style="margin:0 0 16px 18px;line-height:1.7;font-size:14px;">
        <li>Избранное без регистрации</li>
        <li>Лайтбокс и «Показать оригинал»</li>
        <li>ZIP категории и выбранных обоев</li>
        <li>QR-код и share-ссылка</li>
        <li>Счётчик скачиваний</li>
        <li>Офлайн-режим и установка приложения</li>
      </ul>
      <button id="wnClose" style="width:100%;padding:12px;border-radius:8px;border:none;background:linear-gradient(90deg,#66c0f4,#a64bff);color:#fff;font-weight:700;cursor:pointer;">Понятно</button>
    </div>`;
    document.body.appendChild(m);
    m.querySelector('#wnClose').onclick = () => { store.set('oboi_whatsnew', VER); m.remove(); };
  }

  /* ---------- КНОПКА УСТАНОВКИ PWA ---------- */
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    let btn = document.getElementById('installBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'installBtn';
      btn.textContent = '📲 Установить';
      btn.style.cssText = 'position:fixed;bottom:24px;left:24px;z-index:600;padding:10px 16px;border-radius:10px;border:none;background:linear-gradient(90deg,#66c0f4,#a64bff);color:#fff;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(102,192,244,.4);';
      btn.onclick = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        btn.remove();
      };
      document.body.appendChild(btn);
    }
  });

  /* ---------- ЗАГЛУШКА ЗАГРУЗКИ ОБОЕВ ---------- */
  window.uploadWallpaper = async function (file) {
    toast('Загрузка обоев: требуется сервер/модерация', 'err');
    return null;
  };

  /* ---------- КОММЕНТАРИИ (заглушка) ---------- */
  window.getComments = async function () { return []; };
  window.addComment = async function () { toast('Комментарии: требуется бэкенд', 'err'); };

  /* ---------- ИНИЦИАЛИЗАЦИЯ ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initPageTransitions();
    initWhatsNew();
    // синхронизация лайков после входа
    const origCheck = window.checkAuth;
    if (typeof origCheck === 'function') {
      window.checkAuth = function (cb) {
        origCheck(async user => {
          if (user) {
            window.currentUser = user;
            await window.syncLocalLikesToAccount();
          }
          cb(user);
        });
      };
    }
  });
})();