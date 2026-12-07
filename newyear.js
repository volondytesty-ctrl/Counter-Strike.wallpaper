// newyear.js
(function() {
  // 1. Добавляем снежинки
  const style = document.createElement('style');
  style.innerHTML = `
    .snowflake {
      position: fixed; top: -10px; z-index: 9999; pointer-events: none;
      color: #fff; text-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
    }
    @keyframes fall { to { transform: translateY(100vh); } }
  `;
  document.head.appendChild(style);

  function createSnowflake() {
    const snowflake = document.createElement('div');
    snowflake.classList.add('snowflake');
    snowflake.innerHTML = '❅';
    snowflake.style.left = Math.random() * 100 + 'vw';
    snowflake.style.animation = `fall ${Math.random() * 3 + 4}s linear infinite`;
    snowflake.style.opacity = Math.random() * 0.8 + 0.2;
    snowflake.style.fontSize = Math.random() * 10 + 10 + 'px';
    document.body.appendChild(snowflake);
    setTimeout(() => snowflake.remove(), 8000);
  }
  setInterval(createSnowflake, 200);

  // 2. Плавно меняем фон на новогодний (без изменения CSS файлов)
  document.body.style.background = 'linear-gradient(135deg, #050a14, #0d1b2a, #1b263b)';
  document.body.style.backgroundAttachment = 'fixed';
})();