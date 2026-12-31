const buttons = [...document.querySelectorAll('[data-speed]')];
const controls = [...document.querySelectorAll('[data-enabled]')];

function showSpeed(speed) {
  buttons.forEach(button => {
    button.setAttribute('aria-pressed', Number(button.dataset.speed) === speed);
  });
}

function showEnabled(enabled) {
  controls.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.enabled === String(enabled)));
  });
}

chrome.storage.local.get(['scormSpeed', 'scormLoopEnabled']).then(saved => {
  showSpeed([1, 2, 4, 8, 10, 20, 40].includes(saved.scormSpeed) ? saved.scormSpeed : 1);
  showEnabled(saved.scormLoopEnabled !== false);
});

buttons.forEach(button => {
  button.addEventListener('click', async () => {
    const speed = Number(button.dataset.speed);
    await chrome.storage.local.set({ scormSpeed: speed });
    showSpeed(speed);
  });
});

controls.forEach(button => {
  button.addEventListener('click', async () => {
    const enabled = button.dataset.enabled === 'true';
    await chrome.storage.local.set({ scormLoopEnabled: enabled });
    showEnabled(enabled);
  });
});
