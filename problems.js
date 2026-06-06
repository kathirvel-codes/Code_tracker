// ==================== SORT STATE ====================
let sortField = 'id';
let sortDir   = 1;   // 1 = ascending, -1 = descending

// ==================== RENDER PROBLEMS PAGE ====================

function renderProblems() {
  populateTopicFilter();
  filterProblems();
}

/** Dynamically populate the topic dropdown from current problems */
function populateTopicFilter() {
  const sel      = document.getElementById('topicFilter');
  const existing = Array.from(sel.options).map(o => o.value);
  const allTags  = [...new Set(problems.flatMap(p => p.tags))].sort();

  allTags.forEach(tag => {
    if (!existing.includes(tag)) {
      const opt      = document.createElement('option');
      opt.value      = tag;
      opt.textContent = tag;
      sel.appendChild(opt);
    }
  });
}

/** Filter + sort the table based on current search/filter values */
function filterProblems() {
  const q      = document.getElementById('searchInput').value.toLowerCase();
  const diff   = document.getElementById('diffFilter').value;
  const status = document.getElementById('statusFilter').value;
  const topic  = document.getElementById('topicFilter').value;

  let filtered = problems.filter(p => {
    if (q      && !p.title.toLowerCase().includes(q) && !String(p.num).includes(q)) return false;
    if (diff   && p.difficulty !== diff)    return false;
    if (status && p.status !== status)      return false;
    if (topic  && !p.tags.includes(topic))  return false;
    return true;
  });

  // Sort
  filtered.sort((a, b) => {
    let av = a[sortField];
    let bv = b[sortField];
    if (av === null || av === undefined) av = sortDir > 0 ? Infinity : -Infinity;
    if (bv === null || bv === undefined) bv = sortDir > 0 ? Infinity : -Infinity;
    if (typeof av === 'string') return sortDir * av.localeCompare(bv);
    return sortDir * (av - bv);
  });

  const tbody = document.getElementById('problemsTable');
  const empty = document.getElementById('emptyProblems');

  if (filtered.length === 0) {
    tbody.innerHTML  = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  tbody.innerHTML = filtered.map(p => {
    const statusIcon  = p.status === 'Solved' ? '✓' : p.status === 'Attempted' ? '~' : '○';
    const statusClass = p.status === 'Solved'
      ? 'dot-solved'
      : p.status === 'Attempted'
        ? 'dot-attempted'
        : 'dot-unsolved';
    const diffColor = p.difficulty === 'Easy'
      ? 'var(--easy)'
      : p.difficulty === 'Medium'
        ? 'var(--medium)'
        : 'var(--hard)';
    const tagsHtml = p.tags.slice(0, 3)
      .map(t => `<span class="tag-chip">${t}</span>`)
      .join('');

    return `
      <tr onclick="openEditModal(${p.id})">
        <td style="font-family:var(--font-mono); color:var(--text3); font-size:13px;">${p.num}</td>
        <td class="prob-title">${p.title}</td>
        <td style="color:${diffColor}; font-weight:600; font-size:13px;">${p.difficulty}</td>
        <td><span class="${statusClass}" style="font-size:13px; font-weight:600;">${statusIcon} ${p.status}</span></td>
        <td>${tagsHtml}</td>
        <td style="font-family:var(--font-mono); font-size:13px; color:var(--text2);">${p.time !== null ? p.time + 'ms' : '—'}</td>
        <td style="font-size:13px; color:var(--text2);">${p.solvedAt || '—'}</td>
      </tr>`;
  }).join('');
}

/** Toggle sort direction or set a new sort field */
function sortTable(field) {
  if (sortField === field) {
    sortDir *= -1;
  } else {
    sortField = field;
    sortDir   = 1;
  }
  filterProblems();
}

// ==================== MODAL: ADD / EDIT ====================
let editingId   = null;
let currentTags = [];

function openAddModal() {
  editingId   = null;
  currentTags = [];

  document.getElementById('modalTitle').textContent = 'Add Problem';
  document.getElementById('saveBtn').textContent    = 'Add Problem';
  document.getElementById('pNum').value    = '';
  document.getElementById('pTitle').value  = '';
  document.getElementById('pDiff').value   = 'Medium';
  document.getElementById('pStatus').value = 'Solved';
  document.getElementById('pLang').value   = 'Python';
  document.getElementById('pTime').value   = '';
  document.getElementById('pMemory').value = '';
  document.getElementById('pNotes').value  = '';

  renderTagsInput();
  document.getElementById('addModal').classList.add('open');
}

function openEditModal(id) {
  const p = problems.find(x => x.id === id);
  if (!p) return;

  editingId   = id;
  currentTags = [...p.tags];

  document.getElementById('modalTitle').textContent = 'Edit Problem';
  document.getElementById('saveBtn').textContent    = 'Save Changes';
  document.getElementById('pNum').value    = p.num;
  document.getElementById('pTitle').value  = p.title;
  document.getElementById('pDiff').value   = p.difficulty;
  document.getElementById('pStatus').value = p.status;
  document.getElementById('pLang').value   = p.lang;
  document.getElementById('pTime').value   = p.time   || '';
  document.getElementById('pMemory').value = p.memory || '';
  document.getElementById('pNotes').value  = p.notes;

  renderTagsInput();
  document.getElementById('addModal').classList.add('open');
}

function closeModal() {
  document.getElementById('addModal').classList.remove('open');
  editingId = null;
}

// ==================== TAG INPUT ====================

function handleTagInput(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const val = e.target.value.trim().replace(/,$/, '');
    if (val && !currentTags.includes(val)) {
      currentTags.push(val);
      renderTagsInput();
    }
    e.target.value = '';
  }
}

function renderTagsInput() {
  const container = document.getElementById('tagsInput');
  container.innerHTML =
    currentTags.map(t => `<span class="tag-remove" onclick="removeTag('${t}')">${t} ×</span>`).join('') +
    `<input class="tags-text-input" id="tagTextInput"
            placeholder="${currentTags.length ? '' : 'e.g. Array, Hash Map'}"
            onkeydown="handleTagInput(event)">`;
}

function removeTag(tag) {
  currentTags = currentTags.filter(t => t !== tag);
  renderTagsInput();
}

// ==================== SAVE PROBLEM ====================

function saveProblem() {
  const num    = parseInt(document.getElementById('pNum').value);
  const title  = document.getElementById('pTitle').value.trim();
  const diff   = document.getElementById('pDiff').value;
  const status = document.getElementById('pStatus').value;
  const lang   = document.getElementById('pLang').value;
  const time   = document.getElementById('pTime').value   ? parseInt(document.getElementById('pTime').value)     : null;
  const memory = document.getElementById('pMemory').value ? parseFloat(document.getElementById('pMemory').value) : null;
  const notes  = document.getElementById('pNotes').value.trim();

  if (!num || !title) {
    showToast('Problem number and title are required', 'error');
    return;
  }

  const solvedAt = status === 'Solved' ? new Date().toISOString().split('T')[0] : null;

  if (editingId !== null) {
    const idx = problems.findIndex(p => p.id === editingId);
    problems[idx] = {
      ...problems[idx],
      num, title, difficulty: diff, status, lang, time, memory, notes,
      tags: currentTags,
      solvedAt: status === 'Solved' ? (problems[idx].solvedAt || solvedAt) : null
    };
    showToast('Problem updated ✓', 'success');
  } else {
    problems.push({ id: nextId++, num, title, difficulty: diff, status, lang, time, memory, notes, tags: currentTags, solvedAt });
    showToast('Problem added ✓', 'success');
  }

  saveUserData();
  closeModal();
  filterProblems();
  populateTopicFilter();
}
