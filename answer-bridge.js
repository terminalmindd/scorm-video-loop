(() => {
  'use strict';

  const normalize = text => text?.replace(/\s+/g, ' ').trim();
  let speed = 1;
  let last = performance.now();

  document.addEventListener('scorm-extension-speed', event => {
    if ([1, 2, 4, 8, 10, 20, 40].includes(event.detail)) speed = event.detail;
  });

  function answerVisibleQuestion() {
    const overlay = document.querySelector('#ov.on');
    const panel = overlay?.querySelector('#ovb');
    const question = normalize(panel?.querySelector('.oq')?.textContent);
    if (!question || panel.dataset.done || !Array.isArray(window.STOPS)) return;

    const stop = window.STOPS.find(item =>
      item.type === 'q' && normalize(item.q) === question);
    if (!Number.isInteger(stop?.a)) return;

    const choice = panel.querySelector(`button.oopt[data-i="${stop.a}"]:not(:disabled)`);
    choice?.click();
  }

  function advancePlayback() {
    const now = performance.now();
    const elapsed = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (speed <= 4 || document.querySelector('#ov.on')) return;
    if (document.querySelector('#bp')?.textContent.trim() !== '❚❚') return;
    if (!Array.isArray(window.STOPS) || !window.ALIGN?.dur || !window.__seek) return;

    const audio = document.querySelector('#au');
    const progress = parseFloat(document.querySelector('#prog')?.style.width) || 0;
    const current = Math.max(audio?.currentTime || 0, progress * window.ALIGN.dur / 100);
    const nextStop = window.STOPS.find(stop => !stop.done && stop.t > current);
    const limit = nextStop ? nextStop.t - 0.15 : window.ALIGN.dur;
    const target = Math.min(current + (speed - 4) * elapsed, limit);
    if (target > current) window.__seek(target);
  }

  window.setInterval(() => {
    answerVisibleQuestion();
    advancePlayback();
  }, 100);
})();
