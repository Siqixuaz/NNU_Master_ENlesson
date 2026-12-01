(() => {
  const examTime = Date.parse('2026-12-02T08:40:00+08:00');
  const section = document.querySelector('.exam-countdown');
  const title = document.getElementById('countdown-title');
  const units = ['days', 'hours', 'minutes', 'seconds'].map(unit => document.getElementById(`exam-${unit}`));
  let remainingMs = 0;
  let tickTimer;
  let calibrationTimer;
  function render() {
    const remaining = Math.max(0, Math.ceil(remainingMs / 1000));
    const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
    values.forEach((value, i) => { units[i].textContent = String(value).padStart(2, '0'); });
    title.textContent = remaining > 0 ? '距离2026年考试' : '考试时间已到';
    section.classList.toggle('exam-arrived', remaining === 0);
  }
  function synchronize() {
    remainingMs = Math.max(0, examTime - Date.now());
    render();
    // Restart both timers so repeated navigation never creates duplicate ticks.
    clearInterval(tickTimer);
    clearTimeout(calibrationTimer);
    tickTimer = setInterval(() => {
      remainingMs = Math.max(0, remainingMs - 1000);
      render();
    }, 1000);
    calibrationTimer = setTimeout(synchronize, 60000);
  }
  synchronize();
  window.addEventListener('translation:pagechange', synchronize);
  window.addEventListener('pageshow', synchronize);
  window.addEventListener('focus', synchronize);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) synchronize(); });
})();
