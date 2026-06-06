// ==================== PROFILE ====================

function renderProfile() {
  const s             = getStats();
  const longestStreak = computeLongestStreak();
  const acceptRate    = s.solved.length + s.attempted.length > 0
    ? Math.round(s.solved.length / (s.solved.length + s.attempted.length) * 100)
    : 0;

  // Stat numbers
  document.getElementById('pSolved').textContent     = s.solved.length;
  document.getElementById('pBestStreak').textContent = longestStreak;
  document.getElementById('pAccept').textContent     = acceptRate + '%';

  // SVG progress rings
  const CIRCUMFERENCE = 251.2; // 2 * π * 40
  const easyPct  = s.easy.total   > 0 ? s.easy.solved   / s.easy.total   : 0;
  const medPct   = s.medium.total > 0 ? s.medium.solved / s.medium.total : 0;
  const hardPct  = s.hard.total   > 0 ? s.hard.solved   / s.hard.total   : 0;

  document.getElementById('easyCircle').style.strokeDashoffset = CIRCUMFERENCE * (1 - easyPct);
  document.getElementById('medCircle').style.strokeDashoffset  = CIRCUMFERENCE * (1 - medPct);
  document.getElementById('hardCircle').style.strokeDashoffset = CIRCUMFERENCE * (1 - hardPct);

  document.getElementById('easyCircleLabel').textContent = `${s.easy.solved}/${s.easy.total}`;
  document.getElementById('medCircleLabel').textContent  = `${s.medium.solved}/${s.medium.total}`;
  document.getElementById('hardCircleLabel').textContent = `${s.hard.solved}/${s.hard.total}`;

  // Language preference bars
  const langCounts = {};
  problems.forEach(p => {
    if (p.lang) langCounts[p.lang] = (langCounts[p.lang] || 0) + 1;
  });
  const langs     = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);
  const maxCount  = langs.length > 0 ? langs[0][1] : 1;
  const langColors = ['#7c6df5', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444'];

  document.getElementById('langList').innerHTML = langs.length === 0
    ? '<div style="color:var(--text3);font-size:13px;text-align:center;padding:20px;">No problems logged yet</div>'
    : langs.map(([lang, cnt], i) => `
        <div>
          <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:5px;">
            <span style="font-weight:500;">${lang}</span>
            <span style="color:var(--text2); font-family:var(--font-mono);">${cnt} problems</span>
          </div>
          <div style="background:var(--bg3); border-radius:4px; height:5px; overflow:hidden;">
            <div style="width:${Math.round(cnt / maxCount * 100)}%; background:${langColors[i % langColors.length]}; height:100%; border-radius:4px;"></div>
          </div>
        </div>`).join('');
}
