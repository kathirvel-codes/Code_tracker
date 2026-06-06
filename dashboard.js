// ==================== DASHBOARD ====================

function renderDashboard() {
  const s          = getStats();
  const streak     = computeStreak();
  const weekCount  = computeWeekSolved();
  const acceptRate = s.solved.length + s.attempted.length > 0
    ? Math.round(s.solved.length / (s.solved.length + s.attempted.length) * 100)
    : 0;

  // Stat cards
  document.getElementById('totalSolved').textContent  = s.solved.length;
  document.getElementById('totalProblems').textContent = s.total;
  document.getElementById('solvedPct').textContent    = s.total > 0
    ? Math.round(s.solved.length / s.total * 100) + '% solved'
    : 'Start adding!';
  document.getElementById('pSolved').textContent      = s.solved.length;
  document.getElementById('streakVal').textContent    = streak;
  document.getElementById('streakBadge').textContent  = streak > 0 ? '🔥 Keep going!' : 'Start solving!';
  document.getElementById('weekSolved').textContent   = weekCount;
  document.getElementById('weekBadge').textContent    = weekCount > 0 ? weekCount + ' this week!' : 'No solves yet';
  document.getElementById('acceptRate').textContent   = acceptRate + '%';

  // Difficulty breakdown bars
  const diffEl = document.getElementById('difficultyBreakdown');
  diffEl.innerHTML = ['Easy', 'Medium', 'Hard'].map(d => {
    const cnt   = problems.filter(p => p.difficulty === d && p.status === 'Solved').length;
    const total = problems.filter(p => p.difficulty === d).length;
    const pct   = total > 0 ? Math.round(cnt / total * 100) : 0;
    const color = d === 'Easy' ? '#22c55e' : d === 'Medium' ? '#f59e0b' : '#ef4444';
    return `
      <div class="diff-section">
        <div class="diff-info">
          <span class="diff-name">${d}</span>
          <span class="diff-count" style="color:${color}">${cnt}/${total}</span>
        </div>
        <div class="diff-bar-wrap">
          <div class="diff-bar" style="width:${pct}%; background:${color}"></div>
        </div>
      </div>`;
  }).join('');

  // Donut chart (difficulty distribution)
  const ctx1 = document.getElementById('diffChart').getContext('2d');
  if (window.diffChartInst) window.diffChartInst.destroy();
  window.diffChartInst = new Chart(ctx1, {
    type: 'doughnut',
    data: {
      labels: ['Easy', 'Medium', 'Hard'],
      datasets: [{
        data: [s.easy.solved, s.medium.solved, s.hard.solved],
        backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
        borderColor: '#1a1a26',
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      cutout: '70%'
    }
  });

  // Line chart (monthly solving trend)
  const monthlyData = computeMonthlyTrend();
  const ctx2 = document.getElementById('trendChart').getContext('2d');
  if (window.trendChartInst) window.trendChartInst.destroy();
  window.trendChartInst = new Chart(ctx2, {
    type: 'line',
    data: {
      labels: monthlyData.labels,
      datasets: [{
        label: 'Solved',
        data: monthlyData.counts,
        borderColor: '#7c6df5',
        backgroundColor: 'rgba(124,109,245,0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#7c6df5',
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8888aa' } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8888aa' } }
      }
    }
  });

  // Activity heatmap
  renderHeatmap();

  // Recent activity feed
  const recent = [...problems]
    .filter(p => p.solvedAt)
    .sort((a, b) => b.solvedAt.localeCompare(a.solvedAt))
    .slice(0, 5);

  const actEl = document.getElementById('recentActivity');
  if (recent.length === 0) {
    actEl.innerHTML = '<div style="color:var(--text3);font-size:13px;text-align:center;padding:20px;">No solved problems yet</div>';
  } else {
    actEl.innerHTML = recent.map(p => {
      const color = p.difficulty === 'Easy' ? '#22c55e' : p.difficulty === 'Medium' ? '#f59e0b' : '#ef4444';
      return `
        <div class="activity-item">
          <span class="activity-num">#${p.num}</span>
          <div class="diff-dot" style="background:${color}"></div>
          <span class="activity-title" onclick="nav('problems')">${p.title}</span>
          <span class="activity-date">${p.solvedAt}</span>
        </div>`;
    }).join('');
  }

  // Topic coverage cloud
  const tagCount = {};
  problems.forEach(p => p.tags.forEach(t => {
    tagCount[t] = (tagCount[t] || 0) + 1;
  }));
  const sorted = Object.entries(tagCount).sort((a, b) => b[1] - a[1]);
  const badgeColors = ['badge-purple', 'badge-blue', 'badge-green', 'badge-yellow'];

  document.getElementById('topicsCloud').innerHTML = sorted.map(([tag, cnt], i) => {
    const cls = badgeColors[i % badgeColors.length];
    return `<span class="topic-tag stat-badge ${cls}">${tag} <span style="opacity:0.6">${cnt}</span></span>`;
  }).join('');
}

// ==================== HEATMAP ====================

function renderHeatmap() {
  const container = document.getElementById('heatmapContainer');
  const today     = new Date();
  const WEEKS     = 26;

  // Map solvedAt dates → problem count per day
  const solvedDates = {};
  problems.forEach(p => {
    if (p.solvedAt) solvedDates[p.solvedAt] = (solvedDates[p.solvedAt] || 0) + 1;
  });

  // Build weeks × days grid
  const cells = [];
  for (let w = WEEKS - 1; w >= 0; w--) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const date    = new Date(today);
      date.setDate(date.getDate() - (w * 7 + (6 - d)));
      const dateStr = date.toISOString().split('T')[0];
      const count   = solvedDates[dateStr] || 0;
      const level   = count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
      week.push({ level, date: dateStr, count });
    }
    cells.push(week);
  }

  let html = '<div style="display:flex; gap:4px; overflow-x:auto;">';
  cells.forEach(week => {
    html += '<div class="heatmap-week">';
    week.forEach(cell => {
      html += `<div class="heatmap-cell cell-${cell.level}" title="${cell.date}: ${cell.count} problem${cell.count !== 1 ? 's' : ''}"></div>`;
    });
    html += '</div>';
  });
  html += '</div>';
  container.innerHTML = html;
}
