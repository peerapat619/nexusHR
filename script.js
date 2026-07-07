/**
 * NexusHR — Premium Employee Management Dashboard
 * Vanilla JS | Local Storage | Chart.js
 */

(function () {
  'use strict';

  /* ==================== Constants ==================== */
  const STORAGE_KEY = 'employeeHub_data';
  const SETTINGS_KEY = 'employeeHub_settings';
  const DARK_KEY = 'employeeHub_darkMode';
  const ACTIVITY_KEY = 'employeeHub_activity';
  const NOTIF_KEY = 'employeeHub_notifications';

  const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'Human Resources', 'Finance', 'Operations', 'IT'];

  let employees = [];
  let currentPage = 1;
  let currentWizardStep = 1;
  let deleteTargetId = null;
  let profileTargetId = null;
  let searchTimer = null;

  const charts = {};
  const miniCharts = {};

  const DEFAULT_EMPLOYEES = [
    { id: 'EMP001', fullName: 'Sarah Johnson', email: 'sarah.j@company.com', phone: '+1 (555) 123-4567', address: '123 Main St, NY', dob: '1990-05-15', gender: 'Female', department: 'Engineering', position: 'Senior Developer', salary: 95000, startDate: '2022-03-10', employmentType: 'Full-time', employmentStatus: 'Active', notes: '', profileImage: '', createdAt: '2022-03-10T00:00:00.000Z' },
    { id: 'EMP002', fullName: 'Michael Chen', email: 'michael.c@company.com', phone: '+1 (555) 234-5678', address: '456 Oak Ave, SF', dob: '1988-11-22', gender: 'Male', department: 'Marketing', position: 'Marketing Manager', salary: 82000, startDate: '2021-08-01', employmentType: 'Full-time', employmentStatus: 'Active', notes: '', profileImage: '', createdAt: '2021-08-01T00:00:00.000Z' },
    { id: 'EMP003', fullName: 'Emily Rodriguez', email: 'emily.r@company.com', phone: '+1 (555) 345-6789', address: '789 Pine Rd, Austin', dob: '1995-02-08', gender: 'Female', department: 'Human Resources', position: 'HR Specialist', salary: 65000, startDate: '2024-01-15', employmentType: 'Full-time', employmentStatus: 'Active', notes: '', profileImage: '', createdAt: '2024-01-15T00:00:00.000Z' },
    { id: 'EMP004', fullName: 'James Wilson', email: 'james.w@company.com', phone: '+1 (555) 456-7890', address: '321 Elm St, Chicago', dob: '1985-07-30', gender: 'Male', department: 'Sales', position: 'Sales Rep', salary: 58000, startDate: '2020-06-20', employmentType: 'Full-time', employmentStatus: 'Inactive', notes: 'On leave', profileImage: '', createdAt: '2020-06-20T00:00:00.000Z' },
    { id: 'EMP005', fullName: 'Lisa Anderson', email: 'lisa.a@company.com', phone: '+1 (555) 567-8901', address: '654 Maple Dr, Seattle', dob: '1992-12-03', gender: 'Female', department: 'Finance', position: 'Financial Analyst', salary: 78000, startDate: '2023-04-05', employmentType: 'Full-time', employmentStatus: 'Vacation', notes: 'Annual leave', profileImage: '', createdAt: '2023-04-05T00:00:00.000Z' },
    { id: 'EMP006', fullName: 'David Kim', email: 'david.k@company.com', phone: '+1 (555) 678-9012', address: '987 Cedar Ln, Boston', dob: '1987-09-18', gender: 'Male', department: 'IT', position: 'System Admin', salary: 72000, startDate: '2025-04-01', employmentType: 'Contract', employmentStatus: 'Active', notes: '', profileImage: '', createdAt: '2025-04-01T00:00:00.000Z' },
    { id: 'EMP007', fullName: 'Anna Petrov', email: 'anna.p@company.com', phone: '+1 (555) 789-0123', address: '111 Lake St, Denver', dob: '1993-06-12', gender: 'Female', department: 'Operations', position: 'Ops Lead', salary: 71000, startDate: '2025-05-10', employmentType: 'Full-time', employmentStatus: 'Active', notes: '', profileImage: '', createdAt: '2025-05-10T00:00:00.000Z' }
  ];

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  /* ==================== Init ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    showPageLoader(true);
    loadData();
    loadSettings();
    initTheme();
    bindEvents();
    setCurrentDate();
    navigate('dashboard');

    updateWizardUI();
    setTimeout(() => {
      refreshAll();
      showPageLoader(false);
      toast('Welcome to NexusHR Premium Dashboard', 'success');
    }, 900);
  });

  function bindEvents() {
    $$('[data-section]').forEach((el) => {
      el.addEventListener('click', (e) => {
        const sec = el.dataset.section;
        if (!sec) return;
        e.preventDefault();
        navigate(sec);
        closePanels();
        closeMobileNav();
      });
    });

    $('#navToggle')?.addEventListener('click', () => {
      $('#mainNav')?.classList.toggle('open');
      $('#navOverlay')?.classList.toggle('active');
    });
    $('#navOverlay')?.addEventListener('click', closeMobileNav);

    window.addEventListener('scroll', onScroll);
    $('#themeToggle')?.addEventListener('click', toggleTheme);
    $('#darkModeSetting')?.addEventListener('change', toggleTheme);

    $('#notifBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePanel('notifPanel', 'userDropdown');
      renderNotifications();
    });
    $('#userMenuBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePanel('userDropdown', 'notifPanel');
    });
    document.addEventListener('click', closePanels);
    $('#clearNotifs')?.addEventListener('click', clearNotifications);
    $('#logoutBtn')?.addEventListener('click', () => toast('Signed out successfully', 'success'));

    $('#globalSearch')?.addEventListener('input', onGlobalSearch);
    $('#searchInput')?.addEventListener('input', onTableSearch);
    $('#filterDepartment')?.addEventListener('change', () => { currentPage = 1; renderTable(); });
    $('#filterStatus')?.addEventListener('change', () => { currentPage = 1; renderTable(); });
    $('#sortEmployees')?.addEventListener('change', () => { currentPage = 1; renderTable(); });
    $('#rowsPerPage')?.addEventListener('change', () => { saveSettings(); currentPage = 1; renderTable(); });

    $('#employeeForm')?.addEventListener('submit', handleSubmit);
    $('#prevStepBtn')?.addEventListener('click', () => goWizardStep(currentWizardStep - 1));
    $('#nextStepBtn')?.addEventListener('click', () => {
      if (validateWizardStep(currentWizardStep)) goWizardStep(currentWizardStep + 1);
    });
    $('#clearFormBtn')?.addEventListener('click', resetForm);
    $('#profilePicture')?.addEventListener('change', previewImage);
    $('#uploadZone')?.addEventListener('click', () => $('#profilePicture')?.click());

    ['fullName', 'employeeId', 'email', 'phone', 'department', 'position', 'startDate'].forEach((f) => {
      $(`#${f}`)?.addEventListener('blur', () => validateField(f));
    });

    $('#exportCsvBtn')?.addEventListener('click', exportCSV);
    $('#settingsExportBtn')?.addEventListener('click', exportCSV);
    $('#quickExport')?.addEventListener('click', exportCSV);
    $('#importCsvInput')?.addEventListener('change', (e) => importCSV(e.target));
    $('#settingsImportInput')?.addEventListener('change', (e) => importCSV(e.target));
    $('#resetDataBtn')?.addEventListener('click', resetData);

    $('#confirmDeleteBtn')?.addEventListener('click', confirmDelete);
    $$('[data-close]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.close === 'confirm') closeModal('confirmModal');
      if (b.dataset.close === 'profile') closeModal('profileModal');
    }));

    $('#profileEditBtn')?.addEventListener('click', () => {
      if (profileTargetId) { closeModal('profileModal'); editEmployee(profileTargetId); }
    });

    $('#fabBtn')?.addEventListener('click', () => navigate('add-employee'));
    $('#scrollTopBtn')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ==================== Storage ==================== */
  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      employees = raw ? JSON.parse(raw) : [...DEFAULT_EMPLOYEES];
      employees = employees.map(normalizeEmployee);
      if (!raw) persist();
    } catch {
      employees = [...DEFAULT_EMPLOYEES];
      persist();
    }
    ensureActivities();
    ensureNotifications();
  }

  function normalizeEmployee(e) {
    return {
      employmentType: e.employmentType || 'Full-time',
      notes: e.notes || '',
      employmentStatus: e.employmentStatus || 'Active',
      createdAt: e.createdAt || e.startDate || new Date().toISOString(),
      ...e
    };
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
    refreshAll();
  }

  function loadSettings() {
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
      if (s.rowsPerPage && $('#rowsPerPage')) $('#rowsPerPage').value = s.rowsPerPage;
    } catch { /* */ }
  }

  function saveSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ rowsPerPage: getRowsPerPage() }));
  }

  function getRowsPerPage() {
    return parseInt($('#rowsPerPage')?.value || '10', 10);
  }

  /* ==================== Theme ==================== */
  function initTheme() {
    const dark = localStorage.getItem(DARK_KEY) === 'true';
    document.body.classList.toggle('dark-mode', dark);
    const t = $('#darkModeSetting');
    if (t) t.checked = dark;
  }

  function toggleTheme() {
    document.body.classList.add('theme-transition');
    const dark = document.body.classList.toggle('dark-mode');
    localStorage.setItem(DARK_KEY, dark);
    const t = $('#darkModeSetting');
    if (t) t.checked = dark;
    setTimeout(() => document.body.classList.remove('theme-transition'), 500);
    updateAllCharts();
    toast(dark ? 'Dark mode enabled' : 'Light mode enabled', 'success');
  }

  function chartColors() {
    const dark = document.body.classList.contains('dark-mode');
    return {
      text: dark ? '#94A3B8' : '#5A7184',
      grid: dark ? 'rgba(255,255,255,0.06)' : 'rgba(10,37,64,0.06)',
      blue: '#0066FF',
      palette: ['#0066FF', '#4D94FF', '#0052CC', '#10B981', '#F59E0B', '#8B5CF6', '#06B6D4']
    };
  }

  /* ==================== Navigation ==================== */
  function navigate(sectionId) {
    $$('.page-section').forEach((s) => s.classList.remove('active'));
    $$('.nav-item').forEach((n) => n.classList.remove('active'));
    $(`#${sectionId}`)?.classList.add('active');
    $(`.nav-item[data-section="${sectionId}"]`)?.classList.add('active');

    if (sectionId === 'employees') {
      showTableSkeleton(true);
      setTimeout(() => { renderTable(); showTableSkeleton(false); }, 500);
    }
    if (sectionId === 'reports' || sectionId === 'analytics') setTimeout(updateAllCharts, 150);
    if (sectionId === 'add-employee') {
      if (!$('#editEmployeeId')?.value) generateId();
      updateWizardUI();
    }
    if (sectionId === 'dashboard') updateDashboard();
  }

  function closeMobileNav() {
    $('#mainNav')?.classList.remove('open');
    $('#navOverlay')?.classList.remove('active');
  }

  function onScroll() {
    $('#navbar')?.classList.toggle('scrolled', window.scrollY > 20);
    $('#scrollTopBtn')?.classList.toggle('visible', window.scrollY > 400);
  }

  function setCurrentDate() {
    const el = $('#currentDate');
    if (el) el.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  }

  /* ==================== UI Helpers ==================== */
  function showPageLoader(show) {
    $('#loadingOverlay')?.classList.toggle('hide', !show);
  }

  function toast(msg, type = 'success') {
    const c = $('#toastContainer');
    if (!c) return;
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3200);
  }

  function togglePanel(showId, hideId) {
    const show = $(`#${showId}`);
    const hide = $(`#${hideId}`);
    const open = show && !show.hidden;
    closePanels();
    if (!open && show) show.hidden = false;
  }

  function closePanels() {
    ['notifPanel', 'userDropdown'].forEach((id) => { const p = $(`#${id}`); if (p) p.hidden = true; });
  }

  function openModal(id) {
    const m = $(`#${id}`);
    m?.classList.add('active');
    m?.setAttribute('aria-hidden', 'false');
  }

  function closeModal(id) {
    const m = $(`#${id}`);
    m?.classList.remove('active');
    m?.setAttribute('aria-hidden', 'true');
  }

  function showTableSkeleton(show) {
    $('#tableSkeleton')?.classList.toggle('hidden', !show);
    $('#tableWrap')?.classList.toggle('hidden', show);
    if (show && $('#tableSkeleton')) {
      $('#tableSkeleton').innerHTML = Array(6).fill('<div class="skeleton-row"></div>').join('');
    }
  }

  /* ==================== Activity & Notifications ==================== */
  function ensureActivities() {
    if (!localStorage.getItem(ACTIVITY_KEY)) {
      logActivity('System initialized with sample data');
      logActivity('Dashboard loaded successfully');
    }
  }

  function logActivity(text) {
    let acts = [];
    try { acts = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]'); } catch { /* */ }
    acts.unshift({ text, time: new Date().toISOString() });
    acts = acts.slice(0, 20);
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(acts));
    renderActivity();
  }

  function renderActivity() {
    const list = $('#activityList');
    if (!list) return;
    let acts = [];
    try { acts = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]'); } catch { /* */ }
    list.innerHTML = acts.length ? acts.slice(0, 8).map((a) => `
      <li><span class="activity-dot"></span><div><strong>${esc(a.text)}</strong><span>${timeAgo(a.time)}</span></div></li>
    `).join('') : '<li>No recent activity</li>';
  }

  function ensureNotifications() {
    if (!localStorage.getItem(NOTIF_KEY)) {
      const defaults = [
        { title: 'New hire onboarded', msg: 'Anna Petrov joined Operations', time: new Date().toISOString(), read: false },
        { title: 'Report ready', msg: 'Monthly analytics updated', time: new Date().toISOString(), read: false },
        { title: 'Reminder', msg: '3 employees on vacation this week', time: new Date().toISOString(), read: false }
      ];
      localStorage.setItem(NOTIF_KEY, JSON.stringify(defaults));
    }
    updateNotifBadge();
  }

  function renderNotifications() {
    const list = $('#notifList');
    if (!list) return;
    let notifs = [];
    try { notifs = JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]'); } catch { /* */ }
    list.innerHTML = notifs.map((n) => `
      <li><strong>${esc(n.title)}</strong><span>${esc(n.msg)} · ${timeAgo(n.time)}</span></li>
    `).join('') || '<li>No notifications</li>';
  }

  function clearNotifications() {
    localStorage.setItem(NOTIF_KEY, '[]');
    renderNotifications();
    updateNotifBadge();
    toast('Notifications cleared', 'success');
  }

  function updateNotifBadge() {
    let notifs = [];
    try { notifs = JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]'); } catch { /* */ }
    $('#notifBadge')?.classList.toggle('show', notifs.length > 0);
  }

  function pushNotification(title, msg) {
    let notifs = [];
    try { notifs = JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]'); } catch { /* */ }
    notifs.unshift({ title, msg, time: new Date().toISOString(), read: false });
    notifs = notifs.slice(0, 15);
    localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs));
    updateNotifBadge();
  }

  /* ==================== Dashboard ==================== */
  function updateDashboard() {
    const total = employees.length;
    const active = employees.filter((e) => e.employmentStatus === 'Active').length;
    const thirtyAgo = new Date(); thirtyAgo.setDate(thirtyAgo.getDate() - 30);
    const newEmp = employees.filter((e) => new Date(e.startDate || e.createdAt) >= thirtyAgo).length;
    const depts = new Set(employees.map((e) => e.department).filter(Boolean)).size;
    const thisMonth = employees.filter((e) => {
      const d = new Date(e.startDate || e.createdAt);
      const n = new Date();
      return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
    }).length;
    const growthPct = total ? Math.round((thisMonth / total) * 100) : 0;
    const attendance = calcAttendanceRate();

    animateCounter($('[data-stat="total"] .counter'), total);
    animateCounter($('[data-stat="active"] .counter'), active);
    animateCounter($('[data-stat="new"] .counter'), newEmp);
    animateCounter($('[data-stat="departments"] .counter'), depts);
    animateCounter($('[data-stat="growth"] .counter'), growthPct);
    animateCounter($('[data-stat="attendance"] .counter'), attendance);

    renderMiniCharts();
    renderDashboardOverview();
    renderActivity();
  }

  function calcAttendanceRate() {
    if (!employees.length) return 0;
    const active = employees.filter((e) => e.employmentStatus === 'Active').length;
    const vacation = employees.filter((e) => e.employmentStatus === 'Vacation').length;
    return Math.round(((active + vacation * 0.5) / employees.length) * 100);
  }

  function animateCounter(el, target) {
    if (!el) return;
    const start = parseInt(el.textContent, 10) || 0;
    const dur = 1000;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(start + (target - start) * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function renderMiniCharts() {
    if (typeof Chart === 'undefined') return;
    const c = chartColors();
    const sparkData = [3, 5, 4, 7, 6, 8, employees.length];
    const ids = ['miniTotal', 'miniActive', 'miniNew', 'miniDept', 'miniGrowth', 'miniAttendance'];
    ids.forEach((id, i) => {
      const ctx = document.getElementById(id);
      if (!ctx) return;
      if (miniCharts[id]) miniCharts[id].destroy();
      miniCharts[id] = new Chart(ctx, {
        type: 'line',
        data: {
          labels: sparkData.map((_, j) => j),
          datasets: [{ data: sparkData.map((v, j) => v + i * 0.5 + j), borderColor: c.blue, backgroundColor: 'rgba(0,102,255,0.08)', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { display: false }, y: { display: false } } }
      });
    });
  }

  function renderDashboardOverview() {
    const ctx = document.getElementById('dashboardOverview');
    if (!ctx || typeof Chart === 'undefined') return;
    const c = chartColors();
    const deptCounts = {};
    employees.forEach((e) => { deptCounts[e.department] = (deptCounts[e.department] || 0) + 1; });
    if (charts.overview) charts.overview.destroy();
    charts.overview = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: Object.keys(deptCounts),
        datasets: [{ label: 'Employees', data: Object.values(deptCounts), backgroundColor: c.palette, borderRadius: 10 }]
      },
      options: baseChartOpts(c)
    });
  }

  /* ==================== Table ==================== */
  function getFiltered() {
    let list = [...employees];
    const q = ($('#searchInput')?.value || $('#globalSearch')?.value || '').trim().toLowerCase();
    const dept = $('#filterDepartment')?.value || '';
    const status = $('#filterStatus')?.value || '';
    const sort = $('#sortEmployees')?.value || 'name-asc';

    if (q) list = list.filter((e) => e.fullName.toLowerCase().includes(q) || e.id.toLowerCase().includes(q));
    if (dept) list = list.filter((e) => e.department === dept);
    if (status) list = list.filter((e) => e.employmentStatus === status);

    list.sort((a, b) => {
      switch (sort) {
        case 'name-desc': return b.fullName.localeCompare(a.fullName);
        case 'date-desc': return new Date(b.startDate) - new Date(a.startDate);
        case 'date-asc': return new Date(a.startDate) - new Date(b.startDate);
        case 'dept-asc': return (a.department || '').localeCompare(b.department || '');
        default: return a.fullName.localeCompare(b.fullName);
      }
    });
    return list;
  }

  function renderTable(highlightId) {
    const filtered = getFiltered();
    const perPage = getRowsPerPage();
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * perPage;
    const page = filtered.slice(start, start + perPage);
    const tbody = $('#employeeTableBody');

    if (!tbody) return;

    if (!page.length) {
      tbody.innerHTML = '';
      $('#emptyTableMsg')?.classList.remove('hidden');
    } else {
      $('#emptyTableMsg')?.classList.add('hidden');
      tbody.innerHTML = page.map((e) => {
        const badge = statusBadge(e.employmentStatus);
        const flash = e.id === highlightId ? 'row-flash' : '';
        return `<tr class="${flash}" data-id="${esc(e.id)}">
          <td><strong>${esc(e.id)}</strong></td>
          <td><img class="table-avatar" src="${avatar(e)}" alt=""></td>
          <td>${esc(e.fullName)}</td>
          <td>${esc(e.department)}</td>
          <td>${esc(e.position)}</td>
          <td>${esc(e.email)}</td>
          <td>${esc(e.phone)}</td>
          <td>${fmtDate(e.startDate)}</td>
          <td>${badge}</td>
          <td><div class="action-btns">
            <button class="btn-icon view" data-action="view" data-id="${esc(e.id)}" title="View">${iconEye}</button>
            <button class="btn-icon edit" data-action="edit" data-id="${esc(e.id)}" title="Edit">${iconEdit}</button>
            <button class="btn-icon delete" data-action="delete" data-id="${esc(e.id)}" title="Delete">${iconTrash}</button>
          </div></td>
        </tr>`;
      }).join('');

      tbody.querySelectorAll('[data-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const { action, id } = btn.dataset;
          if (action === 'view') viewProfile(id);
          if (action === 'edit') editEmployee(id);
          if (action === 'delete') askDelete(id);
        });
      });
    }

    renderPagination(filtered.length, totalPages);
    updateDeptFilter();
  }

  const iconEye = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  const iconEdit = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
  const iconTrash = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';

  function statusBadge(s) {
    const map = { Active: 'badge-active', Inactive: 'badge-inactive', Vacation: 'badge-vacation' };
    return `<span class="badge ${map[s] || 'badge-active'}">${esc(s)}</span>`;
  }

  function renderPagination(total, totalPages) {
    const el = $('#pagination');
    if (!el) return;
    const perPage = getRowsPerPage();
    const from = total ? (currentPage - 1) * perPage + 1 : 0;
    const to = Math.min(currentPage * perPage, total);

    let html = `<button data-p="prev" ${currentPage <= 1 ? 'disabled' : ''}>&laquo;</button>`;
    for (let i = 1; i <= totalPages; i++) {
      if (totalPages > 6 && Math.abs(i - currentPage) > 1 && i !== 1 && i !== totalPages) {
        if (i === 2 || i === totalPages - 1) html += '<span class="page-info">…</span>';
        continue;
      }
      html += `<button data-p="${i}" class="${i === currentPage ? 'active' : ''}">${i}</button>`;
    }
    html += `<button data-p="next" ${currentPage >= totalPages ? 'disabled' : ''}>&raquo;</button><span class="page-info">${from}-${to} of ${total}</span>`;
    el.innerHTML = html;
    el.querySelectorAll('[data-p]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = b.dataset.p;
        if (p === 'prev') currentPage--;
        else if (p === 'next') currentPage++;
        else currentPage = parseInt(p, 10);
        renderTable();
      });
    });
  }

  function updateDeptFilter() {
    const sel = $('#filterDepartment');
    if (!sel) return;
    const val = sel.value;
    const depts = [...new Set(employees.map((e) => e.department).filter(Boolean))].sort();
    sel.innerHTML = '<option value="">All Departments</option>' + depts.map((d) => `<option>${esc(d)}</option>`).join('');
    sel.value = val;
  }

  function onTableSearch() {
    $('#employeeSearchBox')?.classList.add('search-active');
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      currentPage = 1;
      renderTable();
      $('#employeeSearchBox')?.classList.remove('search-active');
    }, 280);
  }

  function onGlobalSearch() {
    const q = $('#globalSearch')?.value || '';
    if ($('#searchInput')) $('#searchInput').value = q;
    $('.nav-search')?.classList.toggle('searching', !!q.trim());
    if ($('#employees')?.classList.contains('active')) {
      currentPage = 1;
      renderTable();
    } else if (q.trim()) {
      navigate('employees');
      currentPage = 1;
      renderTable();
    }
  }

  /* ==================== Profile Modal ==================== */
  function viewProfile(id) {
    const e = employees.find((x) => x.id === id);
    if (!e) return;
    profileTargetId = id;
    const history = buildHistory(e);

    $('#profileModalBody').innerHTML = `
      <div class="profile-hero">
        <img src="${avatar(e)}" alt="${esc(e.fullName)}">
        <h4>${esc(e.fullName)}</h4>
        <p class="emp-id">${esc(e.id)} · ${statusBadge(e.employmentStatus)}</p>
      </div>
      <div class="profile-grid">
        <div class="profile-item"><label>Department</label><span>${esc(e.department)}</span></div>
        <div class="profile-item"><label>Position</label><span>${esc(e.position)}</span></div>
        <div class="profile-item"><label>Salary</label><span>${e.salary ? '$' + Number(e.salary).toLocaleString() : '—'}</span></div>
        <div class="profile-item"><label>Employment Type</label><span>${esc(e.employmentType || '—')}</span></div>
        <div class="profile-item"><label>Email</label><span>${esc(e.email)}</span></div>
        <div class="profile-item"><label>Phone</label><span>${esc(e.phone)}</span></div>
        <div class="profile-item full"><label>Address</label><span>${esc(e.address || '—')}</span></div>
        <div class="profile-item full"><label>Notes</label><span>${esc(e.notes || '—')}</span></div>
        <div class="profile-item full"><label>Employment History</label>
          <ul class="history-list">${history}</ul>
        </div>
      </div>`;
    openModal('profileModal');
  }

  function buildHistory(e) {
    const items = [
      { date: e.startDate, text: `Joined as ${e.position} in ${e.department}` },
      { date: e.startDate, text: `Employment type: ${e.employmentType || 'Full-time'}` }
    ];
    if (e.employmentStatus === 'Vacation') items.push({ date: new Date().toISOString().slice(0, 10), text: 'Currently on vacation leave' });
    if (e.employmentStatus === 'Inactive') items.push({ date: new Date().toISOString().slice(0, 10), text: 'Status changed to Inactive' });
    return items.map((h) => `<li><strong>${fmtDate(h.date)}</strong> — ${esc(h.text)}</li>`).join('');
  }

  /* ==================== CRUD ==================== */
  function collectForm() {
    return {
      id: $('#employeeId').value.trim(),
      fullName: $('#fullName').value.trim(),
      email: $('#email').value.trim(),
      phone: $('#phone').value.trim(),
      address: $('#address').value.trim(),
      dob: $('#dob').value,
      gender: $('#gender').value,
      department: $('#department').value,
      position: $('#position').value.trim(),
      salary: parseFloat($('#salary').value) || 0,
      startDate: $('#startDate').value,
      employmentType: $('#employmentType').value,
      employmentStatus: $('#employmentStatus').value,
      notes: $('#notes').value.trim(),
      profileImage: ($('#previewImage')?.src && !$('#previewImage').classList.contains('hidden')) ? $('#previewImage').src : ''
    };
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validateWizardStep(1) || !validateWizardStep(2)) {
      toast('Please complete all required fields', 'error');
      return;
    }

    const data = collectForm();
    const editId = $('#editEmployeeId')?.value;

    if (editId) {
      const idx = employees.findIndex((x) => x.id === editId);
      if (idx >= 0) {
        employees[idx] = { ...employees[idx], ...data, id: editId };
        logActivity(`Updated employee ${data.fullName}`);
        pushNotification('Employee updated', `${data.fullName} was updated`);
        toast(`${data.fullName} updated successfully`, 'success');
      }
    } else {
      if (employees.some((x) => x.id === data.id)) {
        showError('employeeId', 'ID already exists');
        toast('Employee ID must be unique', 'error');
        return;
      }
      data.createdAt = new Date().toISOString();
      employees.push(data);
      logActivity(`Added new employee ${data.fullName}`);
      pushNotification('New employee', `${data.fullName} joined ${data.department}`);
      toast(`${data.fullName} added successfully`, 'success');
      $('#formSuccess')?.classList.remove('hidden');
      if ($('#formSuccess')) $('#formSuccess').textContent = 'Employee saved successfully!';
    }

    persist();
    resetForm();
    navigate('employees');
    renderTable(data.id);
  }

  function editEmployee(id) {
    const e = employees.find((x) => x.id === id);
    if (!e) return;
    $('#editEmployeeId').value = id;
    $('#formTitle').textContent = 'Edit Employee';
    $('#formSubtitle').textContent = 'Update employee information';
    $('#saveEmployeeBtn').textContent = 'Update Employee';
    $('#employeeId').value = e.id;
    $('#employeeId').readOnly = true;
    $('#fullName').value = e.fullName;
    $('#email').value = e.email;
    $('#phone').value = e.phone;
    $('#address').value = e.address || '';
    $('#dob').value = e.dob || '';
    $('#gender').value = e.gender || '';
    $('#department').value = e.department;
    $('#position').value = e.position;
    $('#salary').value = e.salary || '';
    $('#startDate').value = e.startDate || '';
    $('#employmentType').value = e.employmentType || 'Full-time';
    $('#employmentStatus').value = e.employmentStatus;
    $('#notes').value = e.notes || '';
    if (e.profileImage) {
      $('#previewImage').src = e.profileImage;
      $('#previewImage').classList.remove('hidden');
      $('.upload-text')?.classList.add('hidden');
    }
    currentWizardStep = 1;
    updateWizardUI();
    navigate('add-employee');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function askDelete(id) {
    const e = employees.find((x) => x.id === id);
    if (!e) return;
    deleteTargetId = id;
    $('#confirmEmployeeName').textContent = e.fullName;
    openModal('confirmModal');
  }

  function confirmDelete() {
    if (!deleteTargetId) return;
    const e = employees.find((x) => x.id === deleteTargetId);
    employees = employees.filter((x) => x.id !== deleteTargetId);
    persist();
    logActivity(`Deleted employee ${e?.fullName || deleteTargetId}`);
    toast('Employee deleted', 'success');
    closeModal('confirmModal');
    deleteTargetId = null;
  }

  /* ==================== Wizard ==================== */
  function goWizardStep(step) {
    if (step < 1 || step > 3) return;
    if (step > currentWizardStep && !validateWizardStep(currentWizardStep)) return;
    currentWizardStep = step;
    updateWizardUI();
  }

  function updateWizardUI() {
    $$('.form-step').forEach((s) => s.classList.toggle('active', parseInt(s.dataset.step, 10) === currentWizardStep));
    $$('.wizard-step').forEach((s) => {
      const n = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', n === currentWizardStep);
      s.classList.toggle('done', n < currentWizardStep);
    });
    const bar = $('#wizardProgress');
    if (bar) bar.style.width = `${(currentWizardStep / 3) * 100}%`;
    $('#prevStepBtn').disabled = currentWizardStep === 1;
    $('#nextStepBtn').classList.toggle('hidden', currentWizardStep === 3);
    $('#saveEmployeeBtn').classList.toggle('hidden', currentWizardStep !== 3);
  }

  function validateWizardStep(step) {
    if (step === 1) return ['fullName', 'employeeId', 'email', 'phone'].every(validateField);
    if (step === 2) return ['department', 'position', 'startDate'].every(validateField);
    return true;
  }

  function validateField(field) {
    const val = $(`#${field}`)?.value?.trim() || '';
    let err = '';
    switch (field) {
      case 'fullName': if (!val) err = 'Required'; else if (val.length < 2) err = 'Min 2 characters'; break;
      case 'employeeId': if (!val) err = 'Required'; break;
      case 'email':
        if (!val) err = 'Required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) err = 'Invalid email';
        break;
      case 'phone':
        if (!val) err = 'Required';
        else if (!/^[+]?[\d\s\-().]{7,20}$/.test(val)) err = 'Invalid phone';
        break;
      case 'department': if (!val) err = 'Select department'; break;
      case 'position': if (!val) err = 'Required'; break;
      case 'startDate': if (!val) err = 'Required'; break;
    }
    showError(field, err);
    return !err;
  }

  function showError(field, msg) {
    const err = $(`#${field}Error`);
    const inp = $(`#${field}`);
    if (err) err.textContent = msg;
    if (inp) inp.classList.toggle('invalid', !!msg);
  }

  function resetForm() {
    $('#employeeForm')?.reset();
    $('#editEmployeeId').value = '';
    $('#employeeId').readOnly = false;
    $('#formTitle').textContent = 'Add Employee';
    $('#formSubtitle').textContent = 'Complete the multi-step form to register a new employee';
    $('#saveEmployeeBtn').textContent = 'Save Employee';
    $$('.field-error').forEach((e) => (e.textContent = ''));
    $$('.form-field input').forEach((i) => i.classList.remove('invalid'));
    $('#previewImage')?.classList.add('hidden');
    if ($('#previewImage')) $('#previewImage').src = '';
    $('.upload-text')?.classList.remove('hidden');
    $('#formSuccess')?.classList.add('hidden');
    currentWizardStep = 1;
    updateWizardUI();
    generateId();
  }

  function generateId() {
    if ($('#editEmployeeId')?.value) return;
    const nums = employees.map((e) => parseInt(e.id.replace(/\D/g, ''), 10)).filter((n) => !isNaN(n));
    const next = (nums.length ? Math.max(...nums) : 0) + 1;
    const f = $('#employeeId');
    if (f) f.value = `EMP${String(next).padStart(3, '0')}`;
  }

  function previewImage(ev) {
    const file = ev.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = (e) => {
      $('#previewImage').src = e.target.result;
      $('#previewImage').classList.remove('hidden');
      $('.upload-text')?.classList.add('hidden');
    };
    r.readAsDataURL(file);
  }

  /* ==================== Charts ==================== */
  function updateAllCharts() {
    if (typeof Chart === 'undefined') return;
    const c = chartColors();
    renderDeptChart(c);
    renderStatusChart(c);
    renderGrowthChart(c);
    renderSalaryChart(c);
    renderAttendanceChart(c);
    renderDeptCompareChart(c);
  }

  function baseChartOpts(c) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 800 },
      plugins: { legend: { labels: { color: c.text } } },
      scales: {
        x: { ticks: { color: c.text }, grid: { color: c.grid } },
        y: { beginAtZero: true, ticks: { color: c.text, stepSize: 1 }, grid: { color: c.grid } }
      }
    };
  }

  function renderDeptChart(c) {
    const ctx = document.getElementById('deptChart');
    if (!ctx) return;
    const counts = {};
    employees.forEach((e) => { counts[e.department] = (counts[e.department] || 0) + 1; });
    destroyChart('dept');
    charts.dept = new Chart(ctx, {
      type: 'bar',
      data: { labels: Object.keys(counts), datasets: [{ data: Object.values(counts), backgroundColor: c.palette, borderRadius: 12 }] },
      options: baseChartOpts(c)
    });
  }

  function renderStatusChart(c) {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return;
    const active = employees.filter((e) => e.employmentStatus === 'Active').length;
    const inactive = employees.filter((e) => e.employmentStatus === 'Inactive').length;
    const vacation = employees.filter((e) => e.employmentStatus === 'Vacation').length;
    destroyChart('status');
    charts.status = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Active', 'Inactive', 'Vacation'],
        datasets: [{ data: [active, inactive, vacation], backgroundColor: ['#10B981', '#EF4444', '#F97316'], borderWidth: 0 }]
      },
      options: { responsive: true, maintainAspectRatio: false, animation: { duration: 800 }, plugins: { legend: { position: 'bottom', labels: { color: c.text } } } }
    });
  }

  function renderGrowthChart(c) {
    const ctx = document.getElementById('growthChart');
    if (!ctx) return;
    const labels = [], data = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(d.toLocaleString('default', { month: 'short', year: '2-digit' }));
      data.push(employees.filter((e) => {
        const s = new Date(e.startDate || e.createdAt);
        return s.getMonth() === d.getMonth() && s.getFullYear() === d.getFullYear();
      }).length);
    }
    destroyChart('growth');
    charts.growth = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets: [{ label: 'New Hires', data, borderColor: c.blue, backgroundColor: 'rgba(0,102,255,0.12)', fill: true, tension: 0.4 }] },
      options: baseChartOpts(c)
    });
  }

  function renderSalaryChart(c) {
    const ctx = document.getElementById('salaryChart');
    if (!ctx) return;
    const ranges = { '<50k': 0, '50-70k': 0, '70-90k': 0, '90k+': 0 };
    employees.forEach((e) => {
      const s = e.salary || 0;
      if (s < 50000) ranges['<50k']++;
      else if (s < 70000) ranges['50-70k']++;
      else if (s < 90000) ranges['70-90k']++;
      else ranges['90k+']++;
    });
    destroyChart('salary');
    charts.salary = new Chart(ctx, {
      type: 'polarArea',
      data: { labels: Object.keys(ranges), datasets: [{ data: Object.values(ranges), backgroundColor: c.palette.map((x) => x + '99') }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: c.text } } } }
    });
  }

  function renderAttendanceChart(c) {
    const ctx = document.getElementById('attendanceChart');
    if (!ctx) return;
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const rate = calcAttendanceRate();
    const data = labels.map((_, i) => Math.min(100, rate + (i % 3) * 2 - 2));
    destroyChart('attendance');
    charts.attendance = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets: [{ label: 'Attendance %', data, borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.15)', fill: true, tension: 0.4 }] },
      options: { ...baseChartOpts(c), scales: { y: { max: 100, ticks: { callback: (v) => v + '%', color: c.text }, grid: { color: c.grid } }, x: { ticks: { color: c.text }, grid: { color: c.grid } } } }
    });
  }

  function renderDeptCompareChart(c) {
    const ctx = document.getElementById('deptCompareChart');
    if (!ctx) return;
    const active = {}, total = {};
    employees.forEach((e) => {
      total[e.department] = (total[e.department] || 0) + 1;
      if (e.employmentStatus === 'Active') active[e.department] = (active[e.department] || 0) + 1;
    });
    const labels = Object.keys(total);
    destroyChart('deptCompare');
    charts.deptCompare = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Total', data: labels.map((l) => total[l]), backgroundColor: 'rgba(0,102,255,0.5)', borderRadius: 8 },
          { label: 'Active', data: labels.map((l) => active[l] || 0), backgroundColor: c.blue, borderRadius: 8 }
        ]
      },
      options: baseChartOpts(c)
    });
  }

  function destroyChart(key) {
    if (charts[key]) { charts[key].destroy(); charts[key] = null; }
  }

  /* ==================== CSV ==================== */
  function exportCSV() {
    if (!employees.length) { toast('No data to export', 'warning'); return; }
    const headers = ['id', 'fullName', 'email', 'phone', 'address', 'dob', 'gender', 'department', 'position', 'salary', 'startDate', 'employmentType', 'employmentStatus', 'notes', 'createdAt'];
    const rows = employees.map((e) => headers.map((h) => `"${String(e[h] ?? '').replace(/"/g, '""')}"`).join(','));
    download([headers.join(','), ...rows].join('\n'), `nexushr_${dateStr()}.csv`);
    toast('CSV exported', 'success');
  }

  function importCSV(input) {
    const file = input.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = (ev) => {
      try {
        const lines = ev.target.result.split(/\r?\n/).filter((l) => l.trim());
        const headers = parseCSV(lines[0]);
        let count = 0;
        for (let i = 1; i < lines.length; i++) {
          const vals = parseCSV(lines[i]);
          const emp = normalizeEmployee({});
          headers.forEach((h, j) => { emp[h.trim()] = (vals[j] || '').replace(/^"|"$/g, ''); });
          if (!emp.id || !emp.fullName) continue;
          emp.salary = parseFloat(emp.salary) || 0;
          const idx = employees.findIndex((x) => x.id === emp.id);
          if (idx >= 0) employees[idx] = { ...employees[idx], ...emp };
          else { emp.createdAt = emp.createdAt || new Date().toISOString(); employees.push(emp); }
          count++;
        }
        persist();
        logActivity(`Imported ${count} records from CSV`);
        toast(`Imported ${count} employees`, 'success');
      } catch {
        toast('Invalid CSV file', 'error');
      }
      input.value = '';
    };
    r.readAsText(file);
  }

  function parseCSV(line) {
    const r = []; let cur = ''; let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
      else if (ch === ',' && !q) { r.push(cur); cur = ''; }
      else cur += ch;
    }
    r.push(cur);
    return r;
  }

  function resetData() {
    if (!confirm('Reset all data to defaults?')) return;
    employees = [...DEFAULT_EMPLOYEES];
    persist();
    logActivity('Data reset to defaults');
    toast('Data reset', 'warning');
  }

  /* ==================== Utils ==================== */
  function refreshAll() {
    updateDashboard();
    if ($('#employees')?.classList.contains('active')) renderTable();
    updateDeptFilter();
    updateAllCharts();
  }

  function avatar(e) {
    return e.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(e.fullName)}&background=0066FF&color=fff&size=128`;
  }

  function esc(s) {
    if (s == null) return '';
    const d = document.createElement('div');
    d.textContent = String(s);
    return d.innerHTML;
  }

  function fmtDate(d) {
    if (!d) return '—';
    try { return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }
    catch { return d; }
  }

  function dateStr() { return new Date().toISOString().slice(0, 10); }

  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }

  function download(content, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: 'text/csv' }));
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  }

})();
