/* ============================================================
   lms_courses.js — LMS Admin Manage Courses Page Logic
   ============================================================ */

/* ══════════════════════════════════════════════
   COURSE DATA  (replace with Django API fetch)
══════════════════════════════════════════════ */
let courses = [
  {
    id:        3,
    title:     'Java',
    trainer:   'Sowmya_S',
    price:     0.00,
    students:  2,
    updated:   '1 June 2026, 12:01 PM',
    desc:      'Core and advanced Java programming concepts.',
  },
  {
    id:        2,
    title:     'Python',
    trainer:   'Sowmya_S',
    price:     0.00,
    students:  1,
    updated:   '1 June 2026, 12:00 PM',
    desc:      'Python fundamentals for beginners.',
  },
];

/* ══════════════════════════════════════════════
   PAGINATION STATE
══════════════════════════════════════════════ */
const ROWS_PER_PAGE = 10;
let currentPage  = 1;
let filteredData = [...courses];

/* ══════════════════════════════════════════════
   HELPERS
══════════════════════════════════════════════ */
function formatPrice(price) {
  return price === 0 ? '₹0.00' : `₹${parseFloat(price).toFixed(2)}`;
}

function nextId() {
  return courses.length > 0 ? Math.max(...courses.map(c => c.id)) + 1 : 1;
}

function nowTimestamp() {
  const d   = new Date();
  const day = d.getDate().toString().padStart(2, '0');
  const mon = d.toLocaleString('en-GB', { month: 'short' });
  const yr  = d.getFullYear();
  let   hrs = d.getHours();
  const min = d.getMinutes().toString().padStart(2, '0');
  const ampm = hrs >= 12 ? 'PM' : 'AM';
  hrs = hrs % 12 || 12;
  return `${day} ${mon} ${yr}, ${hrs}:${min} ${ampm}`;
}

/* ══════════════════════════════════════════════
   RENDER TABLE
══════════════════════════════════════════════ */
function renderTable() {
  const tbody      = document.getElementById('courses-tbody');
  const emptyState = document.getElementById('empty-state');
  const countEl    = document.getElementById('course-count');
  const pageInfo   = document.getElementById('page-info');
  const prevBtn    = document.getElementById('prev-btn');
  const nextBtn    = document.getElementById('next-btn');

  const totalPages = Math.max(1, Math.ceil(filteredData.length / ROWS_PER_PAGE));
  if (currentPage > totalPages) currentPage = totalPages;

  const start  = (currentPage - 1) * ROWS_PER_PAGE;
  const end    = start + ROWS_PER_PAGE;
  const pageData = filteredData.slice(start, end);

  /* Update count & pagination */
  countEl.textContent  = `(${filteredData.length})`;
  pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  prevBtn.disabled     = currentPage <= 1;
  nextBtn.disabled     = currentPage >= totalPages;

  if (filteredData.length === 0) {
    tbody.innerHTML  = '';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';
  tbody.innerHTML = pageData.map(c => `
    <tr>
      <td>${c.id}</td>
      <td>${escHtml(c.title)}</td>
      <td>${escHtml(c.trainer)}</td>
      <td>${formatPrice(c.price)}</td>
      <td>${c.students}</td>
      <td>${escHtml(c.updated)}</td>
      <td>
        <div class="actions-cell">
          <button class="btn-view"   onclick="handleView(${c.id})">View</button>
          <button class="btn-edit"   onclick="handleEdit(${c.id})">Edit</button>
          <button class="btn-delete" onclick="handleDeletePrompt(${c.id})">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ══════════════════════════════════════════════
   SEARCH
══════════════════════════════════════════════ */
function runSearch() {
  const q = document.getElementById('search-input').value.trim().toLowerCase();
  filteredData = q
    ? courses.filter(c =>
        c.title.toLowerCase().includes(q)   ||
        c.trainer.toLowerCase().includes(q) ||
        (c.desc && c.desc.toLowerCase().includes(q))
      )
    : [...courses];
  currentPage = 1;
  renderTable();
}

/* ══════════════════════════════════════════════
   MODAL HELPERS
══════════════════════════════════════════════ */
let editingId = null;

function openModal(title) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('form-error').textContent  = '';
  document.getElementById('modal-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.body.style.overflow = '';
  clearForm();
  editingId = null;
}

function clearForm() {
  document.getElementById('f-title').value    = '';
  document.getElementById('f-trainer').value  = '';
  document.getElementById('f-price').value    = '';
  document.getElementById('f-students').value = '';
  document.getElementById('f-desc').value     = '';
  document.getElementById('form-error').textContent = '';
}

/* ══════════════════════════════════════════════
   CREATE COURSE
══════════════════════════════════════════════ */
function handleCreate() {
  editingId = null;
  clearForm();
  openModal('Create Course');
}

/* ══════════════════════════════════════════════
   VIEW COURSE
══════════════════════════════════════════════ */
function handleView(id) {
  const c = courses.find(x => x.id === id);
  if (!c) return;
  alert(
    `Course Details\n` +
    `──────────────\n` +
    `ID:       ${c.id}\n` +
    `Title:    ${c.title}\n` +
    `Trainer:  ${c.trainer}\n` +
    `Price:    ${formatPrice(c.price)}\n` +
    `Students: ${c.students}\n` +
    `Updated:  ${c.updated}\n` +
    `Desc:     ${c.desc || '—'}`
  );
}

/* ══════════════════════════════════════════════
   EDIT COURSE
══════════════════════════════════════════════ */
function handleEdit(id) {
  const c = courses.find(x => x.id === id);
  if (!c) return;
  editingId = id;
  document.getElementById('f-title').value    = c.title;
  document.getElementById('f-trainer').value  = c.trainer;
  document.getElementById('f-price').value    = c.price;
  document.getElementById('f-students').value = c.students;
  document.getElementById('f-desc').value     = c.desc || '';
  openModal('Edit Course');
}

/* ══════════════════════════════════════════════
   SAVE COURSE (create or update)
══════════════════════════════════════════════ */
function handleSave() {
  const title    = document.getElementById('f-title').value.trim();
  const trainer  = document.getElementById('f-trainer').value.trim();
  const price    = parseFloat(document.getElementById('f-price').value) || 0;
  const students = parseInt(document.getElementById('f-students').value) || 0;
  const desc     = document.getElementById('f-desc').value.trim();
  const errEl    = document.getElementById('form-error');

  if (!title)   { errEl.textContent = 'Title is required.';   return; }
  if (!trainer) { errEl.textContent = 'Trainer is required.'; return; }
  errEl.textContent = '';

  if (editingId !== null) {
    /* Update existing */
    const idx = courses.findIndex(c => c.id === editingId);
    if (idx !== -1) {
      courses[idx] = { ...courses[idx], title, trainer, price, students, desc, updated: nowTimestamp() };
    }
  } else {
    /* Create new */
    courses.unshift({ id: nextId(), title, trainer, price, students, desc, updated: nowTimestamp() });
  }

  runSearch();
  closeModal();
}

/* ══════════════════════════════════════════════
   DELETE COURSE
══════════════════════════════════════════════ */
let deleteTargetId = null;

function handleDeletePrompt(id) {
  const c = courses.find(x => x.id === id);
  if (!c) return;
  deleteTargetId = id;
  document.getElementById('delete-msg').textContent =
    `Are you sure you want to delete "${c.title}"? This action cannot be undone.`;
  document.getElementById('delete-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDeleteModal() {
  document.getElementById('delete-overlay').classList.remove('open');
  document.body.style.overflow = '';
  deleteTargetId = null;
}

function handleDeleteConfirm() {
  if (deleteTargetId === null) return;
  courses = courses.filter(c => c.id !== deleteTargetId);
  runSearch();
  closeDeleteModal();
}

/* ══════════════════════════════════════════════
   SIDEBAR TOGGLE (mobile)
══════════════════════════════════════════════ */
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

/* ══════════════════════════════════════════════
   DARK MODE
══════════════════════════════════════════════ */
function toggleTheme() {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  document.getElementById('themeToggle').textContent = isDark ? '☀' : '☾';
  localStorage.setItem('lms-theme', isDark ? 'dark' : 'light');
}

/* ══════════════════════════════════════════════
   NAV ITEM ACTIVE STATE
══════════════════════════════════════════════ */
function initNavItems() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function (e) {
      e.preventDefault();
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      this.classList.add('active');
    });
  });
}

/* ══════════════════════════════════════════════
   INIT
══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {

  /* Restore theme */
  const saved = localStorage.getItem('lms-theme');
  if (saved === 'dark') {
    document.body.classList.add('dark');
    document.getElementById('themeToggle').textContent = '☀';
  }

  /* Initial table render */
  runSearch();

  /* Nav items */
  initNavItems();

  /* Buttons */
  document.getElementById('btn-create').addEventListener('click', handleCreate);
  document.getElementById('btn-search').addEventListener('click', runSearch);
  document.getElementById('btn-save').addEventListener('click', handleSave);
  document.getElementById('btn-cancel').addEventListener('click', closeModal);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('btn-delete-confirm').addEventListener('click', handleDeleteConfirm);
  document.getElementById('btn-delete-cancel').addEventListener('click', closeDeleteModal);
  document.getElementById('delete-close').addEventListener('click', closeDeleteModal);
  document.getElementById('hamburger').addEventListener('click', toggleSidebar);
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
  document.querySelector('.btn-logout-top').addEventListener('click', () => {
    sessionStorage.removeItem('currentRole');
    window.location.href = 'signin.html';
  });

  /* Search on Enter */
  document.getElementById('search-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') runSearch();
  });

  /* Pagination */
  document.getElementById('prev-btn').addEventListener('click', () => {
    if (currentPage > 1) { currentPage--; renderTable(); }
  });
  document.getElementById('next-btn').addEventListener('click', () => {
    const total = Math.ceil(filteredData.length / ROWS_PER_PAGE);
    if (currentPage < total) { currentPage++; renderTable(); }
  });

  /* Close modals on backdrop click */
  document.getElementById('modal-overlay').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
  });
  document.getElementById('delete-overlay').addEventListener('click', function (e) {
    if (e.target === this) closeDeleteModal();
  });

  /* Close sidebar on outside click (mobile) */
  document.addEventListener('click', function (e) {
    const sidebar = document.getElementById('sidebar');
    const hamburger = document.getElementById('hamburger');
    if (
      sidebar.classList.contains('open') &&
      !sidebar.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      sidebar.classList.remove('open');
    }
  });
});
