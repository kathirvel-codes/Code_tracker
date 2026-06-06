// ==================== ANALYTICS ====================

function renderAnalytics() {
  const s             = getStats();
  const streak        = computeStreak();
  const longestStreak = computeLongestStreak();
  const activeDays    = computeActiveDays();
  const acceptRate    = s.solved.length + s.attempted.length > 0
    ? Math.round(s.solved.length / (s.solved.length + s.attempted.length) * 100)
    : 0;

  // Streak panel
  document.getElementById('streakBig').textContent       = streak;
  document.getElementById('longestStreakVal').textContent = longestStreak;
  document.getElementById('totalDays').textContent       = activeDays;
  document.getElementById('avgPerDay').textContent       = activeDays > 0
    ? (s.solved.length / activeDays).toFixed(1)
    : '0.0';

  // --- Submissions bar chart (problems solved per day of week) ---
  const dayBuckets = [0, 0, 0, 0, 0, 0, 0]; // index 0 = Sunday
  problems.filter(p => p.solvedAt).forEach(p => {
    const day = new Date(p.solvedAt).getDay();
    dayBuckets[day]++;
  });
  // Reorder to Mon–Sun for display
  const submissionsData = [
    dayBuckets[1], dayBuckets[2], dayBuckets[3],
    dayBuckets[4], dayBuckets[5], dayBuckets[6], dayBuckets[0]
  ];

  const ctx3 = document.getElementById('submissionsChart').getContext('2d');
  if (window.subChartInst) window.subChartInst.destroy();
  window.subChartInst = new Chart(ctx3, {
    type: 'bar',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{
        label: 'Submissions',
        data: submissionsData,
        backgroundColor: 'rgba(124,109,245,0.6)',
        borderColor: '#7c6df5',
        borderWidth: 1,
        borderRadius: 6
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

  // --- Language usage bar chart ---
  const langCounts = {};
  problems.forEach(p => {
    if (p.lang) langCounts[p.lang] = (langCounts[p.lang] || 0) + 1;
  });
  const langs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);

  const ctx4 = document.getElementById('langChart').getContext('2d');
  if (window.langChartInst) window.langChartInst.destroy();
  window.langChartInst = new Chart(ctx4, {
    type: 'bar',
    data: {
      labels: langs.map(l => l[0]),
      datasets: [{
        label: 'Problems',
        data: langs.map(l => l[1]),
        backgroundColor: [
          'rgba(124,109,245,0.7)', 'rgba(59,130,246,0.7)',
          'rgba(34,197,94,0.7)',  'rgba(245,158,11,0.7)',
          'rgba(239,68,68,0.7)'
        ],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8888aa' } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8888aa' }, beginAtZero: true }
      }
    }
  });

  // --- Performance metrics table ---
  const solvedWithTime = problems.filter(p => p.status === 'Solved' && p.time !== null);
  const avgTime = solvedWithTime.length > 0
    ? Math.round(solvedWithTime.reduce((a, b) => a + b.time, 0) / solvedWithTime.length)
    : 0;

  const metrics = [
    { label: 'Avg. Runtime',       val: avgTime > 0 ? avgTime + ' ms' : '—' },
    { label: 'Problems Solved',    val: s.solved.length },
    { label: 'Acceptance Rate',    val: acceptRate + '%' },
    { label: 'Easy Completion',    val: s.easy.total   > 0 ? Math.round(s.easy.solved   / s.easy.total   * 100) + '%' : '—' },
    { label: 'Medium Completion',  val: s.medium.total > 0 ? Math.round(s.medium.solved / s.medium.total * 100) + '%' : '—' },
    { label: 'Hard Completion',    val: s.hard.total   > 0 ? Math.round(s.hard.solved   / s.hard.total   * 100) + '%' : '—' },
  ];

  document.getElementById('perfMetrics').innerHTML = metrics.map(m => `
    <div class="perf-row">
      <span class="perf-label">${m.label}</span>
      <span class="perf-val">${m.val}</span>
    </div>`).join('');

  // --- Topic proficiency bars ---
  const tagStats = {};
  problems.forEach(p => p.tags.forEach(t => {
    if (!tagStats[t]) tagStats[t] = { solved: 0, total: 0 };
    tagStats[t].total++;
    if (p.status === 'Solved') tagStats[t].solved++;
  }));

  const topTags = Object.entries(tagStats)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 10);

  document.getElementById('topicProficiency').innerHTML = topTags.length === 0
    ? '<div style="color:var(--text3);font-size:13px;text-align:center;padding:20px;">No data yet — start adding problems</div>'
    : topTags.map(([tag, stat]) => {
        const pct   = Math.round(stat.solved / stat.total * 100);
        const color = pct >= 75 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444';
        return `
          <div style="margin-bottom:12px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:5px; font-size:13px;">
              <span>${tag}</span>
              <span style="color:${color}; font-weight:600; font-family:var(--font-mono);">${pct}% (${stat.solved}/${stat.total})</span>
            </div>
            <div style="background:var(--bg3); border-radius:4px; height:6px; overflow:hidden;">
              <div style="width:${pct}%; background:${color}; height:100%; border-radius:4px; transition:width 0.8s ease;"></div>
            </div>
          </div>`;
      }).join('');
}
