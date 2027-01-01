(() => {
  const byId = id => document.getElementById(id);
  const grid = byId('rosterGrid');
  const count = byId('summaryCount');
  const project = byId('projectName');
  const currentTask = byId('currentTask');
  const currentTaskDetail = byId('currentTaskDetail');
  const currentTaskStatus = byId('currentTaskStatus');
  const currentTaskUpdated = byId('currentTaskUpdated');
  const taskHistory = byId('taskHistory');
  const activeCount = byId('activeCount');
  const doneCount = byId('doneCount');
  const overviewFill = byId('overviewFill');
  const connection = byId('connection');
  const connectionLabel = byId('connectionLabel');
  const lastCheck = byId('lastCheck');
  const footerSync = byId('footerSync');
  const toast = byId('toast');

  const POLL_INTERVAL_MS = 2000;
  const statusLabels = {
    active: 'Çalışıyor',
    done: 'Tamamlandı',
    waiting: 'Bekliyor',
    blocked: 'Engellendi',
    review: 'İncelemede'
  };
  let previousSignature = '';
  let toastTimer;
  let refreshInProgress = false;
  const taskStatusLabels = {
    active: '\u00c7al\u0131\u015f\u0131yor',
    waiting: 'Bekliyor',
    done: 'Tamamland\u0131',
    blocked: 'Engellendi',
    review: '\u0130ncelemede'
  };

  const text = (value, fallback = '') => typeof value === 'string' ? value : fallback;
  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
  const progressValue = value => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.min(100, Math.round(number))) : 0;
  };
  const initials = member => {
    const explicit = text(member.initials).trim();
    if (explicit) return explicit.slice(0, 3);
    const words = text(member.name, '??').trim().split(/\s+/).filter(Boolean);
    return words.slice(0, 2).map(word => Array.from(word)[0]).join('').toLocaleUpperCase('tr-TR') || '??';
  };
  const cleanStatus = value => {
    const status = text(value, 'waiting').toLowerCase();
    return Object.hasOwn(statusLabels, status) ? status : 'waiting';
  };
  const timeNow = () => new Date().toLocaleTimeString('tr-TR', {
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  const formatTimestamp = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('tr-TR', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
    });
  };

  function setConnection(state, message) {
    if (connection) connection.dataset.state = state;
    if (connectionLabel) connectionLabel.textContent = message;
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function memberMarkup(member, index) {
    const name = text(member.name, 'İsimsiz ekip üyesi');
    const role = text(member.role, 'Ekip üyesi');
    const task = text(member.task, 'Görev bekleniyor');
    const detail = text(member.detail, '');
    const status = cleanStatus(member.status);
    const progress = progressValue(member.progress);
    const label = statusLabels[status];
    const delay = Math.min(index * 75, 600);
    const hue = (index * 47 + 166) % 360;

    return `<article class="workstation member-card status-${status}" data-status="${status}" style="--seat-delay:${delay}ms;--seat-hue:${hue}">
      <div class="station-art" aria-hidden="true">
        <span class="station-shadow"></span>
        <span class="person-figure">
          <span class="person-head">${escapeHtml(initials(member))}</span>
          <span class="person-body"></span>
          <span class="person-arm"></span>
        </span>
        <span class="desk-furniture">
          <span class="desk-monitor"><i></i><b></b></span>
          <span class="desk-top"></span>
          <span class="desk-leg desk-leg-left"></span>
          <span class="desk-leg desk-leg-right"></span>
          <span class="desk-mug"></span>
        </span>
        <span class="desk-chair"></span>
      </div>
      <div class="station-copy">
        <div class="worker-heading">
          <div class="worker-identity">
            <h3 class="worker-name">${escapeHtml(name)}</h3>
            <p class="worker-role">${escapeHtml(role)}</p>
          </div>
          <span class="worker-status ${status}" aria-label="Durum: ${escapeHtml(label)}"><i aria-hidden="true"></i>${escapeHtml(label)}</span>
        </div>
        <div class="worker-task-block">
          <span class="field-label">ŞU ANKİ GÖREV</span>
          <p class="worker-task">${escapeHtml(task)}</p>
          <p class="worker-detail">${escapeHtml(detail || 'Ek görev ayrıntısı yok.')}</p>
        </div>
        <div class="worker-progress-row">
          <span class="field-label">İLERLEME</span>
          <div class="worker-progress" role="progressbar" aria-label="${escapeHtml(name)} ilerlemesi" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">
            <span style="width:${progress}%"></span>
          </div>
          <b class="progress-value">${progress}%</b>
        </div>
      </div>
    </article>`;
  }

  function render(data) {
    const members = Array.isArray(data.members) ? data.members : [];
    if (currentTask) currentTask.textContent = text(data.currentTask, 'Yeni g\u00f6rev bekleniyor');
    if (currentTaskDetail) currentTaskDetail.textContent = text(data.taskDetail, 'Yeni bir i\u015f verdi\u011finde burada g\u00f6r\u00fcnecek.');
    const taskStatus = cleanStatus(data.taskStatus);
    if (currentTaskStatus) {
      currentTaskStatus.textContent = taskStatusLabels[taskStatus];
      currentTaskStatus.dataset.status = taskStatus;
    }
    if (currentTaskUpdated) {
      const updated = formatTimestamp(data.updatedAt);
      currentTaskUpdated.textContent = updated ? `G\u00fcncellendi ${updated}` : 'Hen\u00fcz g\u00f6rev yok';
    }
    const history = Array.isArray(data.taskHistory) ? data.taskHistory.slice(0, 8) : [];
    if (taskHistory) {
      taskHistory.innerHTML = history.map(item => {
        const title = escapeHtml(text(item.title, 'Ba\u015fl\u0131ks\u0131z i\u015f'));
        const detail = escapeHtml(text(item.summary, ''));
        const when = escapeHtml(formatTimestamp(item.updatedAt));
        return `<article class="history-item"><strong>${title}</strong>${detail ? `<p>${detail}</p>` : ''}${when ? `<time>${when}</time>` : ''}</article>`;
      }).join('') || '<p class="history-empty">Tamamlanan i\u015fler burada birikecek.</p>';
    }
    if (project) project.textContent = text(data.project, 'Ekip çalışma alanı');
    if (count) count.textContent = String(members.length).padStart(2, '0');

    const active = members.filter(member => cleanStatus(member.status) === 'active').length;
    const done = members.filter(member => cleanStatus(member.status) === 'done').length;
    if (activeCount) activeCount.textContent = String(active);
    if (doneCount) doneCount.textContent = String(done);
    if (overviewFill) overviewFill.style.width = members.length ? `${Math.round(done / members.length * 100)}%` : '0%';

    if (grid) {
      grid.innerHTML = members.map(memberMarkup).join('') || '<p class="empty-state">Şu anda panoda ekip üyesi yok.</p>';
      grid.setAttribute('aria-busy', 'false');
    }
  }

  async function refresh() {
    if (refreshInProgress) return;
    refreshInProgress = true;
    try {
      const response = await fetch(`/status.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const signature = JSON.stringify(data);

      if (signature !== previousSignature) {
        render(data);
        if (previousSignature) showToast('Ekip durumu güncellendi');
        previousSignature = signature;
      }

      const checkedAt = timeNow();
      setConnection('live', 'CANLI');
      if (lastCheck) lastCheck.textContent = `Son kontrol ${checkedAt}`;
      if (footerSync) footerSync.textContent = checkedAt;
    } catch (error) {
      setConnection('offline', 'BAĞLANTI YOK');
      if (lastCheck) lastCheck.textContent = 'Durum dosyası okunamadı';
      if (grid && !previousSignature) {
        grid.innerHTML = '<p class="error-state">Pano verisi alınamadı. Yerel sunucunun ve status.json dosyasının erişilebilir olduğunu kontrol et.</p>';
        grid.setAttribute('aria-busy', 'false');
      }
    } finally {
      refreshInProgress = false;
    }
  }

  refresh();
  window.setInterval(refresh, POLL_INTERVAL_MS);
})();
