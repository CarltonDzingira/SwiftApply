// SwiftApply Dashboard

let allJobs = [];
let filteredJobs = [];

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();
  attachFilterEvents();
});

async function loadDashboard() {
  const result = await chrome.storage.local.get(['swiftApplyTracker']);
  allJobs = result.swiftApplyTracker || [];
  filteredJobs = [...allJobs];
  renderAll();

  const lastUpdated = document.getElementById('dash-last-updated');
  if (lastUpdated) lastUpdated.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
}

function renderAll() {
  renderStats();
  renderScoreChart();
  renderTopCompanies();
  renderActivity();
}

function renderStats() {
  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;

  document.getElementById('stat-total').textContent = allJobs.length;
  document.getElementById('stat-applied').textContent = allJobs.filter(j => j.status === 'applied').length;
  document.getElementById('stat-interviews').textContent = allJobs.filter(j => j.status === 'interview').length;
  document.getElementById('stat-week').textContent = allJobs.filter(j => new Date(j.savedAt).getTime() > weekAgo).length;
}

function renderScoreChart() {
  const el = document.getElementById('score-chart');
  if (!el) return;

  const buckets = [
    { label: 'Perfect', min: 90, max: 100, color: '#16a34a' },
    { label: 'Strong',  min: 75, max: 89,  color: '#22c55e' },
    { label: 'Decent',  min: 60, max: 74,  color: '#eab308' },
    { label: 'Weak',    min: 40, max: 59,  color: '#f97316' },
    { label: 'Poor',    min: 1,  max: 39,  color: '#ef4444' },
    { label: 'Auto Fail', min: 0, max: 0, color: '#94a3b8', isFail: true }
  ];

  const counts = buckets.map(b => {
    if (b.isFail) return allJobs.filter(j => j.autoFail || j.score === 0).length;
    return allJobs.filter(j => !j.autoFail && j.score >= b.min && j.score <= b.max).length;
  });

  const max = Math.max(...counts, 1);

  el.innerHTML = buckets.map((b, i) => `
    <div class="score-row">
      <span class="score-row-label">${b.label}</span>
      <div class="score-bar-track">
        <div class="score-bar-fill" style="width:${Math.round(counts[i] / max * 100)}%;background:${b.color}"></div>
      </div>
      <span class="score-row-count">${counts[i]}</span>
    </div>
  `).join('');
}

function renderTopCompanies() {
  const el = document.getElementById('top-companies');
  if (!el) return;

  const counts = {};
  for (const job of allJobs) {
    const c = (job.company || 'Unknown').trim();
    if (c && c !== 'Unknown') counts[c] = (counts[c] || 0) + 1;
  }

  const top5 = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (top5.length === 0) {
    el.innerHTML = '<div style="color:#94a3b8;font-size:12px;padding:8px 0">No data yet</div>';
    return;
  }

  el.innerHTML = top5.map(([name, count]) => `
    <div class="company-row">
      <span class="company-name">${escHtml(name)}</span>
      <span class="company-count">${count}</span>
    </div>
  `).join('');
}

function renderActivity() {
  const tbody = document.getElementById('activity-body');
  const empty = document.getElementById('activity-empty');
  if (!tbody) return;

  if (filteredJobs.length === 0) {
    tbody.innerHTML = '';
    if (empty) empty.style.display = 'block';
    return;
  }
  if (empty) empty.style.display = 'none';

  tbody.innerHTML = filteredJobs.map(job => {
    const date = new Date(job.savedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' });
    const { color, label } = scoreBadge(job);
    const titleEl = job.url
      ? `<a href="${escHtml(job.url)}" target="_blank" class="job-link">${escHtml(job.title)}</a>`
      : `<span class="job-link">${escHtml(job.title)}</span>`;

    return `
      <tr>
        <td>${titleEl}</td>
        <td style="font-size:12px;color:#475569">${escHtml(job.company || '')}</td>
        <td><span class="score-badge" style="background:${color}22;color:${color}">${label}</span></td>
        <td>
          <select class="status-select" data-job-id="${job.id}">
            <option value="viewed"   ${job.status === 'viewed'    ? 'selected' : ''}>Viewed</option>
            <option value="applied"  ${job.status === 'applied'   ? 'selected' : ''}>Applied</option>
            <option value="interview"${job.status === 'interview' ? 'selected' : ''}>Interview</option>
            <option value="rejected" ${job.status === 'rejected'  ? 'selected' : ''}>Rejected</option>
            <option value="offer"    ${job.status === 'offer'     ? 'selected' : ''}>Offer</option>
          </select>
        </td>
        <td class="date-cell">${date}</td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.status-select').forEach(sel => {
    sel.addEventListener('change', async (e) => {
      const id = parseInt(e.target.dataset.jobId);
      const job = allJobs.find(j => j.id === id);
      if (job) {
        job.status = e.target.value;
        await chrome.storage.local.set({ swiftApplyTracker: allJobs });
        renderStats();
      }
    });
  });
}

function scoreBadge(job) {
  if (job.autoFail || job.score === 0) return { color: '#94a3b8', label: 'FAIL' };
  if (job.score >= 90) return { color: '#16a34a', label: job.score };
  if (job.score >= 75) return { color: '#22c55e', label: job.score };
  if (job.score >= 60) return { color: '#eab308', label: job.score };
  if (job.score >= 40) return { color: '#f97316', label: job.score };
  return { color: '#ef4444', label: job.score };
}

function attachFilterEvents() {
  const search = document.getElementById('filter-search');
  const status = document.getElementById('filter-status');
  const score  = document.getElementById('filter-score');
  const clear  = document.getElementById('filter-clear');

  [search, status, score].forEach(el => el?.addEventListener('input', applyFilters));
  clear?.addEventListener('click', () => {
    if (search) search.value = '';
    if (status) status.value = '';
    if (score)  score.value = '';
    applyFilters();
  });
}

function applyFilters() {
  const searchVal = (document.getElementById('filter-search')?.value || '').toLowerCase();
  const statusVal = document.getElementById('filter-status')?.value || '';
  const scoreVal  = document.getElementById('filter-score')?.value || '';

  filteredJobs = allJobs.filter(job => {
    if (searchVal) {
      const haystack = `${job.title} ${job.company}`.toLowerCase();
      if (!haystack.includes(searchVal)) return false;
    }
    if (statusVal && job.status !== statusVal) return false;
    if (scoreVal) {
      if (scoreVal === 'fail'    && !(job.autoFail || job.score === 0)) return false;
      if (scoreVal === 'perfect' && !(job.score >= 90 && !job.autoFail)) return false;
      if (scoreVal === 'strong'  && !(job.score >= 75 && job.score < 90 && !job.autoFail)) return false;
      if (scoreVal === 'decent'  && !(job.score >= 60 && job.score < 75 && !job.autoFail)) return false;
      if (scoreVal === 'weak'    && !(job.score >= 40 && job.score < 60 && !job.autoFail)) return false;
      if (scoreVal === 'poor'    && !(job.score > 0   && job.score < 40 && !job.autoFail)) return false;
    }
    return true;
  });

  renderActivity();
}

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
