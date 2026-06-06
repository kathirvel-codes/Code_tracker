// ==================== BASE STATS ====================

/**
 * Returns a summary object of the current user's problem counts
 * broken down by status and difficulty.
 */
function getStats() {
  const solved   = problems.filter(p => p.status === 'Solved');
  const attempted = problems.filter(p => p.status === 'Attempted');
  const todo     = problems.filter(p => p.status === 'Todo');

  const easy   = {
    solved: solved.filter(p => p.difficulty === 'Easy').length,
    total:  problems.filter(p => p.difficulty === 'Easy').length
  };
  const medium = {
    solved: solved.filter(p => p.difficulty === 'Medium').length,
    total:  problems.filter(p => p.difficulty === 'Medium').length
  };
  const hard   = {
    solved: solved.filter(p => p.difficulty === 'Hard').length,
    total:  problems.filter(p => p.difficulty === 'Hard').length
  };

  return { solved, attempted, todo, easy, medium, hard, total: problems.length };
}

// ==================== COMPUTED HELPERS ====================

/** Number of unique days on which at least one problem was solved */
function computeActiveDays() {
  const dates = new Set(problems.filter(p => p.solvedAt).map(p => p.solvedAt));
  return dates.size;
}

/** Current consecutive-day streak (counting back from today) */
function computeStreak() {
  const dates = new Set(problems.filter(p => p.solvedAt).map(p => p.solvedAt));
  if (dates.size === 0) return 0;

  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    if (dates.has(dateStr)) {
      streak++;
    } else if (i > 0) {
      break; // gap found — streak ends
    }
  }
  return streak;
}

/** Longest ever consecutive-day streak in the problem history */
function computeLongestStreak() {
  const dates = [...new Set(problems.filter(p => p.solvedAt).map(p => p.solvedAt))].sort();
  if (dates.length === 0) return 0;

  let longest = 1;
  let current = 1;

  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    const diffDays = (curr - prev) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return longest;
}

/** Number of problems solved in the last 7 days */
function computeWeekSolved() {
  const today   = new Date();
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  return problems.filter(p => p.solvedAt && new Date(p.solvedAt) >= weekAgo).length;
}

/**
 * Returns { labels, counts } for the last 6 calendar months.
 * Used to draw the solving-trend line chart on the dashboard.
 */
function computeMonthlyTrend() {
  const today  = new Date();
  const labels = [];
  const counts = [];

  for (let i = 5; i >= 0; i--) {
    const d     = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const label = d.toLocaleString('default', { month: 'short' });
    const year  = d.getFullYear();
    const month = d.getMonth();

    const count = problems.filter(p => {
      if (!p.solvedAt) return false;
      const sd = new Date(p.solvedAt);
      return sd.getFullYear() === year && sd.getMonth() === month;
    }).length;

    labels.push(label);
    counts.push(count);
  }
  return { labels, counts };
}
