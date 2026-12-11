// --- НАСТРОЙКИ (Синхронизация с Firebase) ---
(function() {
  const DEFAULT = { theme: 'dark', accent: '#66c0f4', size: 'medium', bgTheme: 'default' };
  const KEY = 'oboi_settings';
  let s = { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') };

  window.saveSettingsToCloud = async () => {
    if (window.currentUser) await window.saveSettings(window.currentUser.uid, s);
  };

  function applySettings() {
    const b = document.body;
    b.classList.toggle('light', s.theme === 'light');
    document.documentElement.style.setProperty('--accent', s.accent);
    
    // Второй цвет для градиента
    const hexToRgb = hex => {
      let c = hex.substring(1).split('');
      if (c.length === 3) c = [c[0], c[0], c[1], c[1], c[2], c[2]];
      c = '0x' + c.join('');
      return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
    };
    const rgb = hexToRgb(s.accent);
    document.documentElement.style.setProperty('--accent-2', `rgb(${Math.max(0, rgb[0]-50)}, ${Math.max(0, rgb[1]-50)}, ${Math.max(0, rgb[2]-50)})`);

    b.classList.remove('size-small', 'size-medium', 'size-large');
    if (s.size !== 'medium') b.classList.add('size-' + s.size);
    
    if (s.bgTheme === 'default') {
      document.body.style.backgroundImage = 'linear-gradient(135deg,var(--bg-1),var(--bg-2),var(--bg-3))';
    } else {
      document.body.style.backgroundImage = `url('backgrounds/${s.bgTheme}')`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundPosition = 'center';
      document.body.style.backgroundAttachment = 'fixed';
    }

    document.querySelectorAll('.setting-opt').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.value === s[btn.parentElement.dataset.setting]);
    });
    
    const colorInput = document.getElementById('customAccentColor');
    if (colorInput) colorInput.value = s.accent;
  }

  window.updateSetting = (key, value) => {
    s[key] = value;
    localStorage.setItem(KEY, JSON.stringify(s));
    applySettings();
    window.saveSettingsToCloud();
  };

  window.initSettings = () => {
    applySettings();
    document.querySelectorAll('.setting-opt').forEach(btn => {
      btn.addEventListener('click', () => updateSetting(btn.parentElement.dataset.setting, btn.dataset.value));
    });
    
    const colorInput = document.getElementById('customAccentColor');
    if (colorInput) colorInput.addEventListener('input', (e) => updateSetting('accent', e.target.value));
    
    window.addEventListener('user-logged-in', async (e) => {
      if (window.loadSettings) {
        const cloudS = await window.loadSettings(e.detail.uid);
        if (cloudS) { s = { ...s, ...cloudS }; applySettings(); }
      }
    });
  };
})();

// --- СНЕЖИНКИ И КНОПКА ВВЕРХ ---
(function() {
  setInterval(() => {
    const snow = document.createElement('div');
    snow.className = 'snowflake';
    snow.innerHTML = '❅';
    snow.style.left = Math.random() * 100 + 'vw';
    snow.style.animation = `fall ${Math.random() * 3 + 4}s linear infinite`;
    snow.style.opacity = Math.random() * 0.8 + 0.2;
    snow.style.fontSize = Math.random() * 10 + 10 + 'px';
    document.body.appendChild(snow);
    setTimeout(() => snow.remove(), 8000);
  }, 200);

  window.addEventListener('scroll', () => {
    const stBtn = document.getElementById('scrollTopBtn');
    if (stBtn) stBtn.style.display = window.scrollY > 300 ? 'flex' : 'none';
  });
  document.getElementById('scrollTopBtn')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

// --- ФУНКЦИЯ ДЛЯ ОТРИСОВКИ КАРТОЧЕК (ТОЛЬКО ОДНА!) ---
window.renderGrid = function(items, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  container.innerHTML = '';
  if (!items || items.length === 0) return;

  items.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.animation = `fadeUp 0.5s ease ${index * 0.05}s both`; 
    
    card.innerHTML = `
      <div class="thumb">
        <img src="${item.img}" alt="${item.title}" loading="lazy" onerror="this.src='banner.png'">
        <div class="overlay"><a class="download-btn" href="${item.img}" download onclick="event.stopPropagation()">⬇️ Скачать</a></div>
      </div>
      <div class="card-info">
        <span class="card-title">${item.title}</span>
        <span class="card-cat">${item.cat || 'ОБОИ'}</span>
      </div>
    `;
    
    card.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = item.img; 
      a.download = item.title + '.jpg';
      document.body.appendChild(a); a.click(); a.remove();
    });
    
    container.appendChild(card);
  });
};