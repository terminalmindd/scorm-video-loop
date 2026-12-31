(() => {
  'use strict';

  const KEY = 'scormLoopEnabled';
  const state = { enabled: true, speed: 1, lastClick: 0, timer: null, lastQuestionNotice: 0 };

  const isVisible = (element) => {
    if (!element) return false;
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      Number(style.opacity || 1) > 0 &&
      rect.width > 0 && rect.height > 0;
  };

  const isEndScreenVisible = () => {
    const candidates = [
      document.querySelector('.ovb'),
      [...document.querySelectorAll('body *')].find((el) =>
        el.textContent?.trim() === 'BİLGİNİ TEST ET'
      )
    ];
    return candidates.some(isVisible);
  };

  let attempted = '';
  const clickReplay = async () => {
    if (!state.enabled || location.hostname !== 'medianew.vidobu.com') return;
    const overlay = document.querySelector('#ov');
    const panel = document.querySelector('#ovb');
    if (!overlay?.classList.contains('on') || !panel) {
      attempted = '';
      return;
    }
    const continueButton = panel.querySelector('button.ocont:not(:disabled)');
    if (continueButton) {
      continueButton.click();
      attempted = '';
      return;
    }
    const cards = [...panel.querySelectorAll('.ocard:not(.flip)')];
    if (cards.length) {
      cards.forEach(card => card.click());
      return;
    }
    const choices = [...panel.querySelectorAll('button.oopt:not(:disabled)')];
    if (choices.length < 2) return;
    const prompt = panel.innerText;
    if (attempted === prompt) return;
    attempted = prompt;
    let index = /üç gecedir az uyuyor/i.test(prompt) && /fatura tutarlarını/i.test(prompt)
      ? choices.findIndex(b => b.innerText.includes('küçük tutarsızlıkları fark etmemesi')) : -1;
    if (index < 0 && /beş iş gününün sonunda uyku borcu/i.test(prompt)) {
      index = choices.findIndex(b => /5 saat/i.test(b.innerText));
    }
    if (index < 0 && /hafta sonu uzun uyuyup pazar gecesi uyuyamadınız/i.test(prompt)) {
      index = choices.findIndex(b => /akşamları biraz erken yatar, kalkışı az kaydırırım/i.test(b.innerText));
    }
    if (index < 0) {
      index = await chrome.runtime.sendMessage({ type: 'answer', prompt,
        choices: choices.map(b => b.innerText), lesson: document.body.innerText.slice(0, 8000) }).catch(() => null);
    }
    if (Number.isInteger(index) && panel.innerText === prompt && choices[index]?.isConnected &&
        !choices[index].disabled) choices[index].click();
  };

  const acceleratePlayback = () => {
    if (!state.enabled) return;
    if (location.hostname === 'boschakademi.vidobu.com') {
      const media = [...document.querySelectorAll('video, audio')].filter(isVisible);
      if (!media.length) return;
      for (const item of media) {
        item.playbackRate = state.speed;
        item.loop = false;
        if (item.paused && !item.ended && !document.querySelector('[role="dialog"]')) {
          const controls = [...document.querySelectorAll(
            'button[aria-label="Oynat"], button[aria-label="Play"], button[title="Oynat"], button[title="Play"]'
          )].filter(isVisible);
          controls.at(-1)?.click();
          item.play().catch(() => undefined);
        }
      }
      return;
    }
    if (location.hostname !== 'medianew.vidobu.com') return;
    document.querySelectorAll('audio, video').forEach(media => {
      const mediaRate = Math.min(state.speed, 4);
      if (media.playbackRate !== mediaRate) media.playbackRate = mediaRate;
    });
    document.dispatchEvent(new CustomEvent('scorm-extension-speed', { detail: state.speed }));
    const startButton = document.querySelector('#intro:not(.hide) #bstart');
    const playButton = document.querySelector('#bp');
    if (document.querySelector('#ov.on')) return;
    if (startButton && isVisible(startButton)) {
      startButton.click();
      return;
    }
    if (playButton && /[▶►]/.test(playButton.textContent || '') && isVisible(playButton)) {
      playButton.click();
    }
  };

  const reportQuestionState = () => {
    if (location.hostname !== 'medianew.vidobu.com') return;
    const active = isEndScreenVisible();
    const now = Date.now();
    if (active && now - state.lastQuestionNotice > 5000) {
      state.lastQuestionNotice = now;
      void chrome.storage.local.set({ scormQuestionActive: true });
    } else if (!active) {
      void chrome.storage.local.set({ scormQuestionActive: false });
    }
  };

  const showQuestionNotice = () => {
    if (document.getElementById('scorm-loop-question-notice')) return;
    const notice = document.createElement('div');
    notice.id = 'scorm-loop-question-notice';
    notice.textContent = 'SCORM sorusu ekranda — yanıtlamanız bekleniyor.';
    Object.assign(notice.style, {
      position: 'fixed', zIndex: '2147483647', right: '16px', bottom: '16px',
      padding: '10px 14px', borderRadius: '8px', color: '#fff',
      background: '#7c3aed', font: '14px system-ui, sans-serif',
      boxShadow: '0 2px 12px rgba(0,0,0,.3)'
    });
    document.documentElement.appendChild(notice);
  };

  const pendingCourse = 'scormLoopFinishedCourse';
  let clickedLesson = null;

  const openCourseFromCatalog = () => {
    if (!['/', '/courses', '/courses/'].includes(location.pathname)) return false;
    if (sessionStorage.getItem('scormLoopAutoCourse')) return false;
    const links = [...document.querySelectorAll('a[href]')].filter(isVisible);
    const candidates = [...new Map(links.map(link => {
      const url = new URL(link.href);
      return [url.href, { link, url }];
    })).values()].filter(({ url }) =>
      url.origin === location.origin && /^\/courses\/[^/]+(?:\/[^/]+)?$/.test(url.pathname));
    if (!candidates.length) return false;
    sessionStorage.setItem('scormLoopAutoCourse', '1');
    candidates[Math.floor(Math.random() * candidates.length)].link.click();
    return true;
  };

  const handleTopLevelFlow = () => {
    if (!state.enabled || window !== window.top || location.hostname !== 'boschakademi.vidobu.com') return;
    const coursePath = path => path.match(/^\/courses\/([^/]+)/)?.[1];
    const course = coursePath(location.pathname);
    const finished = sessionStorage.getItem(pendingCourse);
    if (location.pathname === '/' && finished) {
      const links = [...document.querySelectorAll('a[href]')].filter(isVisible);
      const candidates = new Map();
      for (const link of links) {
        const url = new URL(link.href);
        const id = coursePath(url.pathname);
        if (url.origin === location.origin && id && id !== finished) candidates.set(id, link);
      }
      const choices = [...candidates.values()];
      if (choices.length) {
        sessionStorage.removeItem(pendingCourse);
        sessionStorage.removeItem('scormLoopAutoCourse');
        choices[Math.floor(Math.random() * choices.length)].click();
      }
      return;
    }
    if (openCourseFromCatalog()) return;
    if (!course) return;
    const rows = [...document.querySelectorAll('main button')].filter(button =>
      /(?:Şu an görüntüleniyor|Tamamlandı|Erişilebilir)/u.test(button.innerText) &&
      /\d+:\d{2}/.test(button.innerText));
    const currentViewing = rows.find(row => row.innerText.includes('Şu an görüntüleniyor'));
    if (currentViewing) {
      sessionStorage.setItem('scormLoopCurrentLesson', currentViewing.innerText.split('\n')[0].trim());
    }
    const title = document.querySelector('main iframe[title]')?.title.trim() ||
      document.querySelector('main h2, main [role="heading"][aria-level="2"]')?.innerText.trim() ||
      sessionStorage.getItem('scormLoopCurrentLesson');
    if (!title) return;
    const current = rows.find(row => row.innerText.split('\n')[0].trim() === title) || currentViewing;
    const completed = current && isVisible(current) &&
      current.innerText.split('\n').some(line => line.trim() === 'Tamamlandı');
    if (!completed) {
      clickedLesson = null;
      return;
    }
    if (/Müfredat\s*%\s*100\b/i.test(document.body.innerText)) {
      sessionStorage.setItem(pendingCourse, course);
      location.assign('/');
      return;
    }
    const next = rows.slice(rows.indexOf(current) + 1).find(row =>
      !row.disabled && row.innerText.includes('Erişilebilir') && !row.innerText.includes('Tamamlandı'));
    if (next && clickedLesson !== next) {
      clickedLesson = next;
      next.click();
    }
  };

  const attachNativeVideoFallback = () => {
    document.querySelectorAll('video').forEach((video) => {
      if (video.dataset.scormLoopAttached) return;
      video.dataset.scormLoopAttached = '1';
      video.addEventListener('ended', () => {
        if (!state.enabled) return;
        if (location.hostname !== 'medianew.vidobu.com') return;
        video.currentTime = 0;
        void video.play().catch(() => {});
      });
      if (location.hostname === 'boschakademi.vidobu.com') {
        video.addEventListener('ended', () => {
          window.setTimeout(handleTopLevelFlow, 500);
          window.setTimeout(handleTopLevelFlow, 1500);
        });
        ['loadedmetadata', 'canplay', 'loadeddata'].forEach(eventName => {
          video.addEventListener(eventName, acceleratePlayback, { once: true });
        });
      }
    });
  };

  const start = async () => {
    const saved = await chrome.storage.local.get([KEY, 'scormSpeed']);
    state.enabled = saved[KEY] !== false;
    state.speed = [1, 2, 4, 8, 10, 20, 40].includes(saved.scormSpeed) ? saved.scormSpeed : 1;
    chrome.storage.onChanged.addListener((changes) => {
      if (changes[KEY]) {
        state.enabled = changes[KEY].newValue !== false;
      }
      if (changes.scormSpeed) {
        state.speed = [1, 2, 4, 8, 10, 20, 40].includes(changes.scormSpeed.newValue)
          ? changes.scormSpeed.newValue : 1;
        acceleratePlayback();
      }
    });

    acceleratePlayback();
    attachNativeVideoFallback();
    state.timer = window.setInterval(() => {
      acceleratePlayback();
      attachNativeVideoFallback();
      reportQuestionState();
      clickReplay();
      handleTopLevelFlow();
    }, 500);

    new MutationObserver(() => {
      acceleratePlayback();
      attachNativeVideoFallback();
      reportQuestionState();
      clickReplay();
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true });

    if (location.hostname === 'boschakademi.vidobu.com') {
      chrome.storage.onChanged.addListener((changes) => {
        if (changes.scormQuestionActive?.newValue === true) showQuestionNotice();
        if (changes.scormQuestionActive?.newValue === false) {
          document.getElementById('scorm-loop-question-notice')?.remove();
        }
      });
    }
  };

  start();
})();
