/**
 * Student Management System - Dashboard Application
 * Handles dashboard stats, student CRUD, marks CRUD, search, and UI interactions.
 */

/* ==========================================================
   STATE
   ========================================================== */
const AppState = {
    students: [],          // full list (when not searching)
    studentsView: [],      // currently displayed list (may be filtered)
    marks: [],
    editingStudentId: null,
    editingMarksId: null,
    deleteTarget: null, // { type: 'student'|'marks', id, label }
    searchTimer: null
};

/* ==========================================================
   INITIALIZATION
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // Auth guard
    if (typeof requireAuth === 'function' && !requireAuth()) {
        return;
    }

    initUserProfile();
    initNavigation();
    initMobileSidebar();
    initTopbarDate();
    initStudentForm();
    initMarksForm();
    initDeleteModal();
    initSearch();
    initDashboardActions();

    // Initial data load
    refreshAll();
});

function refreshAll() {
    loadDashboardStats();
    loadStudents();
    loadMarks();
    loadPerformanceSummary();
}

function initUserProfile() {
    const session = getSession();
    if (!session) return;

    const name = session.name || 'Administrator';
    const role = session.role || 'Admin';
    const nameEl = document.getElementById('user-name');
    const roleEl = document.getElementById('user-role');
    const avatarEl = document.getElementById('user-avatar');

    if (nameEl) nameEl.textContent = name;
    if (roleEl) roleEl.textContent = role;
    if (avatarEl) avatarEl.textContent = getInitials(name);
}

function getInitials(name) {
    if (!name) return 'A';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
}

/* ==========================================================
   NAVIGATION / LAYOUT
   ========================================================== */
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-section]');
    navItems.forEach(btn => {
        btn.addEventListener('click', () => {
            const sectionId = btn.getAttribute('data-section');
            showSection(sectionId);
            closeMobileSidebar();
        });
    });

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to log out?')) {
                logout();
            }
        });
    }
}

function showSection(sectionId) {
    // Update nav
    document.querySelectorAll('.nav-item[data-section]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-section') === sectionId);
    });

    // Update sections
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.toggle('active', section.id === sectionId);
    });

    // Update topbar title
    const titles = {
        'dashboard-section': { title: 'Dashboard', breadcrumb: 'Overview' },
        'students-section': { title: 'Students', breadcrumb: 'Management' },
        'marks-section': { title: 'Marks & Grades', breadcrumb: 'Academic Records' }
    };
    const meta = titles[sectionId] || { title: 'Dashboard', breadcrumb: 'Overview' };
    const titleEl = document.getElementById('topbar-title');
    const breadcrumbEl = document.getElementById('topbar-breadcrumb');
    if (titleEl) titleEl.textContent = meta.title;
    if (breadcrumbEl) breadcrumbEl.textContent = meta.breadcrumb;

    // Refresh data when switching to a section
    if (sectionId === 'dashboard-section') {
        loadDashboardStats();
        loadStudents(); // refresh recent table
    } else if (sectionId === 'students-section') {
        loadStudents(getCurrentSearchKeyword());
    } else if (sectionId === 'marks-section') {
        loadMarks(document.getElementById('marks-student-filter').value || '');
        loadPerformanceSummary();
        populateStudentDropdowns();
    }
}

function initMobileSidebar() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            const isOpen = sidebar.classList.contains('open');
            if (isOpen) {
                closeMobileSidebar();
            } else {
                openMobileSidebar();
            }
        });
    }

    if (overlay) {
        overlay.addEventListener('click', closeMobileSidebar);
    }

    // Close sidebar on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMobileSidebar();
        }
    });

    // Reset sidebar state on resize to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 980) {
            closeMobileSidebar();
        }
    });
}

function openMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const menuBtn = document.getElementById('mobile-menu-btn');
    if (sidebar) sidebar.classList.add('open');
    if (overlay) overlay.classList.add('show');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
}

function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const menuBtn = document.getElementById('mobile-menu-btn');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
}

function initTopbarDate() {
    const el = document.getElementById('topbar-date');
    if (!el) return;
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    el.textContent = now.toLocaleDateString('en-US', options);
}

function initDashboardActions() {
    const viewAllBtn = document.getElementById('dashboard-view-all-btn');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', () => showSection('students-section'));
    }
}

/* ==========================================================
   TOAST NOTIFICATIONS
   ========================================================== */
function showToast(type, title, message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconMap = {
        success: '&#10003;',
        error: '!',
        info: 'i'
    };

    toast.innerHTML = `
        <div class="toast-icon">${iconMap[type] || 'i'}</div>
        <div class="toast-content">
            <p class="toast-title">${escapeHtml(title)}</p>
            ${message ? `<p class="toast-message">${escapeHtml(message)}</p>` : ''}
        </div>
        <button class="toast-close" aria-label="Dismiss notification">&times;</button>
    `;

    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => dismissToast(toast));

    container.appendChild(toast);

    // Auto dismiss
    setTimeout(() => dismissToast(toast), 3800);
}

function dismissToast(toast) {
    if (!toast || toast.classList.contains('hiding')) return;
    toast.classList.add('hiding');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
}

/* ==========================================================
   DASHBOARD
   ========================================================== */
async function loadDashboardStats() {
    try {
        const response = await api.get('/students/stats');
        const stats = response.data || {};

        setText('stat-total-students', stats.totalStudents ?? 0);
        setText('stat-active-students', stats.activeStudents ?? 0);
        setText('stat-departments', stats.totalDepartments ?? 0);
        setText('stat-average-score', formatPercentage(stats.averagePercentage ?? 0));

        setText('stat-inactive-students', stats.inactiveStudents ?? 0);
        setText('stat-courses', stats.totalCourses ?? 0);
        setText('stat-marks-records', stats.totalMarksRecords ?? 0);

        // System status pill
        const statusPill = document.getElementById('system-status-pill');
        if (statusPill) {
            statusPill.textContent = 'Online';
            statusPill.className = 'overview-value status-pill status-pill-active';
        }
    } catch (error) {
        console.error('Failed to load dashboard stats:', error);
        // Show offline/error state subtly
        const statusPill = document.getElementById('system-status-pill');
        if (statusPill) {
            statusPill.textContent = 'Offline';
            statusPill.className = 'overview-value status-pill status-pill-inactive';
        }
        showToast('error', 'Could not load dashboard stats', error.message);
    }
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

function formatPercentage(value) {
    const num = Number(value) || 0;
    return num.toFixed(1) + '%';
}

function renderRecentStudents(students) {
    const tbody = document.getElementById('recent-students-tbody');
    if (!tbody) return;

    const recent = students.slice(0, 5);
    if (recent.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="5">
                    <div class="empty-state">
                        <p class="empty-state-title">No students yet</p>
                        <p class="empty-state-text">Add your first student to see records here.</p>
                    </div>
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = recent.map(student => `
        <tr>
            <td class="td-mono">${escapeHtml(student.registrationNumber)}</td>
            <td class="td-primary">${escapeHtml(student.firstName)} ${escapeHtml(student.lastName)}</td>
            <td>${escapeHtml(student.department)}</td>
            <td>${escapeHtml(student.course)}</td>
            <td>${renderStatusBadge(student.status)}</td>
        </tr>
    `).join('');
}

/* ==========================================================
   STUDENTS - LOAD / RENDER / SEARCH
   ========================================================== */
function getCurrentSearchKeyword() {
    const input = document.getElementById('student-search');
    return input ? input.value.trim() : '';
}

async function loadStudents(keyword = '') {
    const tbody = document.getElementById('students-tbody');
    try {
        const path = keyword ? `/students?keyword=${encodeURIComponent(keyword)}` : '/students';
        const response = await api.get(path);
        const students = Array.isArray(response.data) ? response.data : [];

        // Store the full list only when not searching (used by dropdowns / recent)
        if (!keyword) {
            AppState.students = students;
            renderRecentStudents(students);
            populateStudentDropdowns(students);
        } else {
            // Even during search, keep dropdowns in sync with the full list if we have it
            if (AppState.students.length === 0) {
                AppState.students = students;
                populateStudentDropdowns(students);
            }
        }

        AppState.studentsView = students;
        renderStudentsTable(students);
        updateStudentCount(students.length, keyword);
    } catch (error) {
        console.error('Failed to load students:', error);
        if (tbody) {
            tbody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="8">
                        <div class="empty-state">
                            <p class="empty-state-title">Unable to load students</p>
                            <p class="empty-state-text">${escapeHtml(error.message)}</p>
                        </div>
                    </td>
                </tr>`;
        }
        showToast('error', 'Failed to load students', error.message);
    }
}

function renderStudentsTable(students) {
    const tbody = document.getElementById('students-tbody');
    if (!tbody) return;

    if (!students || students.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="8">
                    <div class="empty-state">
                        <p class="empty-state-title">No students found</p>
                        <p class="empty-state-text">Try a different search term, or add a new student record.</p>
                    </div>
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = students.map(student => `
        <tr>
            <td class="td-mono">${escapeHtml(student.registrationNumber)}</td>
            <td class="td-primary">${escapeHtml(student.firstName)} ${escapeHtml(student.lastName)}</td>
            <td class="td-muted">${escapeHtml(student.email)}</td>
            <td>${escapeHtml(student.department)}</td>
            <td>${escapeHtml(student.course)}</td>
            <td>${student.yearOfStudy ? escapeHtml(student.yearOfStudy) : '<span class="td-muted">-</span>'}</td>
            <td>${renderStatusBadge(student.status)}</td>
            <td class="td-actions">
                <div class="action-group">
                    <button class="action-btn action-btn-view" title="View marks" aria-label="View marks for ${escapeHtml(student.firstName)}" onclick="viewStudentMarks(${student.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 11l2 2 4-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 12a8 8 0 1 1-2.34-5.66" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
                    </button>
                    <button class="action-btn action-btn-edit" title="Edit student" aria-label="Edit ${escapeHtml(student.firstName)}" onclick="openEditStudentModal(${student.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 20h9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </button>
                    <button class="action-btn action-btn-delete" title="Delete student" aria-label="Delete ${escapeHtml(student.firstName)}" onclick="confirmDeleteStudent(${student.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6V4h8v2M7 6l1 14h8l1-14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 11v5M14 11v5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updateStudentCount(count, keyword) {
    const el = document.getElementById('student-record-count');
    if (!el) return;
    const label = count === 1 ? 'student' : 'students';
    el.textContent = keyword ? `${count} ${label} found` : `${count} ${label}`;
}

function renderStatusBadge(status) {
    const normalized = (status || 'ACTIVE').toUpperCase();
    if (normalized === 'ACTIVE') {
        return '<span class="badge badge-active">Active</span>';
    }
    return '<span class="badge badge-inactive">Inactive</span>';
}

function initSearch() {
    const searchInput = document.getElementById('student-search');
    const clearBtn = document.getElementById('search-clear-btn');
    if (!searchInput) return;

    searchInput.addEventListener('input', () => {
        const value = searchInput.value.trim();
        if (clearBtn) clearBtn.style.display = value ? 'flex' : 'none';

        // Debounce API search
        clearTimeout(AppState.searchTimer);
        AppState.searchTimer = setTimeout(() => {
            loadStudents(value);
        }, 300);
    });

    // Also support Enter key (immediate search)
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            clearTimeout(AppState.searchTimer);
            loadStudents(searchInput.value.trim());
        }
    });

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            searchInput.value = '';
            clearBtn.style.display = 'none';
            clearTimeout(AppState.searchTimer);
            loadStudents('');
            searchInput.focus();
        });
    }
}

/* ==========================================================
   STUDENT MODAL (ADD / EDIT)
   ========================================================== */
function initStudentForm() {
    const addBtn = document.getElementById('add-student-btn');
    const closeBtn = document.getElementById('student-modal-close');
    const cancelBtn = document.getElementById('student-cancel-btn');
    const backdrop = document.getElementById('student-modal-backdrop');
    const form = document.getElementById('student-form');

    if (addBtn) addBtn.addEventListener('click', openAddStudentModal);
    if (closeBtn) closeBtn.addEventListener('click', closeStudentModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeStudentModal);
    if (backdrop) backdrop.addEventListener('click', closeStudentModal);

    if (form) {
        form.addEventListener('submit', handleStudentFormSubmit);
    }

    // Close modal on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeStudentModal();
            closeMarksModal();
            closeConfirmModal();
        }
    });
}

function openAddStudentModal() {
    AppState.editingStudentId = null;
    resetStudentForm();
    setText('student-modal-title', 'Add New Student');
    setButtonText('student-save-btn', 'Save Student');
    showModal('student-modal');
}

async function openEditStudentModal(studentId) {
    try {
        // Fetch fresh data from API
        const response = await api.get(`/students/${studentId}`);
        const student = response.data;
        if (!student) throw new Error('Student not found.');

        AppState.editingStudentId = studentId;
        resetStudentForm();
        populateStudentForm(student);
        setText('student-modal-title', 'Edit Student');
        setButtonText('student-save-btn', 'Update Student');
        showModal('student-modal');
    } catch (error) {
        showToast('error', 'Unable to load student', error.message);
    }
}

function closeStudentModal() {
    hideModal('student-modal');
    resetStudentForm();
    AppState.editingStudentId = null;
}

function resetStudentForm() {
    const form = document.getElementById('student-form');
    if (form) form.reset();

    setValue('student-id', '');
    setValue('status', 'ACTIVE');
    clearStudentFormErrors();
    hideFormAlert('student-form-alert');
}

function populateStudentForm(student) {
    setValue('student-id', student.id);
    setValue('registrationNumber', student.registrationNumber || '');
    setValue('firstName', student.firstName || '');
    setValue('lastName', student.lastName || '');
    setValue('studentEmail', student.email || '');
    setValue('phone', student.phone || '');
    setValue('dateOfBirth', student.dateOfBirth || '');
    setValue('gender', student.gender || '');
    setValue('department', student.department || '');
    setValue('course', student.course || '');
    setValue('yearOfStudy', student.yearOfStudy || '');
    setValue('enrollmentDate', student.enrollmentDate || '');
    setValue('address', student.address || '');
    setValue('status', student.status || 'ACTIVE');
}

function clearStudentFormErrors() {
    const ids = [
        'registrationNumber', 'firstName', 'lastName', 'studentEmail', 'phone',
        'dateOfBirth', 'gender', 'department', 'course', 'yearOfStudy',
        'enrollmentDate', 'address', 'status'
    ];
    ids.forEach(id => setFieldError(id, ''));
}

function setFieldError(fieldId, message) {
    // Map field id to error element id
    const errorElId = fieldId.startsWith('err-') ? fieldId : `err-${fieldId}`;
    const errorEl = document.getElementById(errorElId);
    if (errorEl) errorEl.textContent = message || '';

    // Toggle has-error class on the input
    const inputId = fieldId.startsWith('err-') ? fieldId.replace('err-', '') : fieldId;
    const input = document.getElementById(inputId);
    if (input) {
        if (message) input.classList.add('has-error');
        else input.classList.remove('has-error');
    }
}

function showFormAlert(elementId, message) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = message;
    el.style.display = 'block';
}

function hideFormAlert(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = '';
    el.style.display = 'none';
}

function validateStudentForm() {
    clearStudentFormErrors();
    hideFormAlert('student-form-alert');

    let valid = true;
    const regNo = getValue('registrationNumber');
    const firstName = getValue('firstName');
    const lastName = getValue('lastName');
    const email = getValue('studentEmail');
    const phone = getValue('phone');
    const dob = getValue('dateOfBirth');
    const department = getValue('department');
    const course = getValue('course');
    const yearOfStudy = getValue('yearOfStudy');
    const address = getValue('address');

    if (!regNo) { setFieldError('registrationNumber', 'Registration number is required.'); valid = false; }
    else if (regNo.length > 30) { setFieldError('registrationNumber', 'Registration number must be at most 30 characters.'); valid = false; }

    if (!firstName) { setFieldError('firstName', 'First name is required.'); valid = false; }
    else if (firstName.length > 60) { setFieldError('firstName', 'First name must be at most 60 characters.'); valid = false; }

    if (!lastName) { setFieldError('lastName', 'Last name is required.'); valid = false; }
    else if (lastName.length > 60) { setFieldError('lastName', 'Last name must be at most 60 characters.'); valid = false; }

    if (!email) { setFieldError('studentEmail', 'Email is required.'); valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFieldError('studentEmail', 'Please enter a valid email address.'); valid = false; }

    if (phone && !/^[0-9+()\-\s]{7,20}$/.test(phone)) {
        setFieldError('phone', 'Please enter a valid phone number (7-20 characters).');
        valid = false;
    }

    if (dob) {
        const dobDate = new Date(dob + 'T00:00:00');
        const today = new Date();
        today.setHours(0,0,0,0);
        if (dobDate >= today) {
            setFieldError('dateOfBirth', 'Date of birth must be in the past.');
            valid = false;
        }
    }

    if (!department) { setFieldError('department', 'Department is required.'); valid = false; }
    if (!course) { setFieldError('course', 'Course is required.'); valid = false; }

    if (yearOfStudy) {
        const y = Number(yearOfStudy);
        if (!Number.isInteger(y) || y < 1 || y > 8) {
            setFieldError('yearOfStudy', 'Year of study must be between 1 and 8.');
            valid = false;
        }
    }

    if (address && address.length > 255) {
        setFieldError('address', 'Address must be at most 255 characters.');
        valid = false;
    }

    return valid;
}

function collectStudentFormData() {
    const yearVal = getValue('yearOfStudy');
    return {
        registrationNumber: getValue('registrationNumber'),
        firstName: getValue('firstName'),
        lastName: getValue('lastName'),
        email: getValue('studentEmail'),
        phone: getValue('phone') || null,
        dateOfBirth: getValue('dateOfBirth') || null,
        gender: getValue('gender') || null,
        department: getValue('department'),
        course: getValue('course'),
        yearOfStudy: yearVal ? Number(yearVal) : null,
        address: getValue('address') || null,
        enrollmentDate: getValue('enrollmentDate') || null,
        status: getValue('status') || 'ACTIVE'
    };
}

async function handleStudentFormSubmit(e) {
    e.preventDefault();
    if (!validateStudentForm()) return;

    const saveBtn = document.getElementById('student-save-btn');
    const isEdit = !!AppState.editingStudentId;
    const data = collectStudentFormData();

    setButtonLoading(saveBtn, true);
    try {
        if (isEdit) {
            await api.put(`/students/${AppState.editingStudentId}`, data);
            showToast('success', 'Student updated', 'The student record was updated successfully.');
        } else {
            await api.post('/students', data);
            showToast('success', 'Student added', 'The student record was created successfully.');
        }

        closeStudentModal();
        await loadStudents(getCurrentSearchKeyword());
        await loadDashboardStats();
        // If we're in a filtered search but the new record might not match, that's fine.
        // Also refresh full list for dropdowns when not searching.
        if (getCurrentSearchKeyword()) {
            // Refresh the full list silently for dropdowns
            const full = await api.get('/students');
            AppState.students = Array.isArray(full.data) ? full.data : [];
            populateStudentDropdowns(AppState.students);
            renderRecentStudents(AppState.students);
        }
    } catch (error) {
        // Show server-side validation errors inline when possible
        handleServerValidationErrors(error, 'student');
        showFormAlert('student-form-alert', error.message || 'Failed to save student.');
    } finally {
        setButtonLoading(saveBtn, false);
    }
}

function handleServerValidationErrors(error, formType) {
    const payload = error && error.payload;
    if (!payload || !payload.data || typeof payload.data !== 'object') return;

    const fieldMap = {
        // Student
        registrationNumber: 'registrationNumber',
        firstName: 'firstName',
        lastName: 'lastName',
        email: formType === 'student' ? 'studentEmail' : 'email',
        phone: 'phone',
        dateOfBirth: 'dateOfBirth',
        gender: 'gender',
        department: 'department',
        course: 'course',
        yearOfStudy: 'yearOfStudy',
        address: 'address',
        enrollmentDate: 'enrollmentDate',
        status: 'status',
        // Marks
        studentId: 'marksStudentId',
        subject: 'subject',
        examType: 'examType',
        marksObtained: 'marksObtained',
        maxMarks: 'maxMarks',
        academicYear: 'academicYear',
        semester: 'semester',
        remarks: 'remarks'
    };

    Object.entries(payload.data).forEach(([field, message]) => {
        const mappedField = fieldMap[field] || field;
        // Try to find a matching error element
        const errEl = document.getElementById(`err-${mappedField}`);
        if (errEl) {
            errEl.textContent = message;
            const input = document.getElementById(mappedField);
            if (input) input.classList.add('has-error');
        }
    });
}

/* ==========================================================
   SHARED FORM / MODAL HELPERS
   ========================================================== */
function getValue(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
}

function setValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value ?? '';
}

function setButtonText(buttonId, text) {
    const btn = document.getElementById(buttonId);
    if (!btn) return;
    const span = btn.querySelector('.btn-text');
    if (span) span.textContent = text;
    else btn.textContent = text;
}

function setButtonLoading(btn, isLoading) {
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');

    // Only remove body lock if no other modal is open
    const anyOpen = Array.from(document.querySelectorAll('.modal')).some(m => m.classList.contains('show'));
    if (!anyOpen) document.body.classList.remove('modal-open');
}

/* ==========================================================
   DELETE CONFIRMATION
   ========================================================== */
function initDeleteModal() {
    const cancelBtn = document.getElementById('confirm-cancel-btn');
    const deleteBtn = document.getElementById('confirm-delete-btn');
    const backdrop = document.getElementById('confirm-modal-backdrop');

    if (cancelBtn) cancelBtn.addEventListener('click', closeConfirmModal);
    if (backdrop) backdrop.addEventListener('click', closeConfirmModal);
    if (deleteBtn) deleteBtn.addEventListener('click', handleConfirmDelete);
}

function openConfirmModal({ type, id, label }) {
    AppState.deleteTarget = { type, id, label };
    const messageEl = document.getElementById('confirm-modal-message');
    if (messageEl) {
        if (type === 'student') {
            messageEl.textContent = `Are you sure you want to delete the student "${label}"? This will also remove related marks records. This action cannot be undone.`;
        } else {
            messageEl.textContent = `Are you sure you want to delete this marks record (${label})? This action cannot be undone.`;
        }
    }
    showModal('confirm-modal');
}

function closeConfirmModal() {
    hideModal('confirm-modal');
    AppState.deleteTarget = null;
}

async function handleConfirmDelete() {
    const target = AppState.deleteTarget;
    if (!target) return;

    const deleteBtn = document.getElementById('confirm-delete-btn');
    setButtonLoading(deleteBtn, true);

    try {
        if (target.type === 'student') {
            await api.delete(`/students/${target.id}`);
            showToast('success', 'Student deleted', 'The student record was deleted successfully.');
            closeConfirmModal();

            // If the deleted student was selected in the marks filter, reset it.
            const marksFilter = document.getElementById('marks-student-filter');
            if (marksFilter && String(marksFilter.value) === String(target.id)) {
                marksFilter.value = '';
            }

            await loadStudents(getCurrentSearchKeyword());
            await loadDashboardStats();
            await loadMarks(document.getElementById('marks-student-filter')?.value || '');
            await loadPerformanceSummary();
            // Refresh full list for dropdowns
            if (getCurrentSearchKeyword()) {
                try {
                    const full = await api.get('/students');
                    AppState.students = Array.isArray(full.data) ? full.data : [];
                    populateStudentDropdowns(AppState.students);
                    renderRecentStudents(AppState.students);
                } catch (e) { /* ignore */ }
            } else {
                // loadStudents already refreshed dropdowns and recent table
            }
        } else if (target.type === 'marks') {
            await api.delete(`/marks/${target.id}`);
            showToast('success', 'Marks deleted', 'The marks record was deleted successfully.');
            closeConfirmModal();
            await loadMarks(document.getElementById('marks-student-filter').value || '');
            await loadDashboardStats();
            await loadPerformanceSummary();
        }
    } catch (error) {
        showToast('error', 'Delete failed', error.message);
    } finally {
        setButtonLoading(deleteBtn, false);
    }
}

function confirmDeleteStudent(studentId) {
    const student = (AppState.studentsView || []).find(s => s.id === studentId)
        || (AppState.students || []).find(s => s.id === studentId);
    const label = student
        ? `${student.firstName} ${student.lastName} (${student.registrationNumber})`
        : `ID ${studentId}`;
    openConfirmModal({ type: 'student', id: studentId, label });
}

function confirmDeleteMarks(marksId) {
    const record = AppState.marks.find(m => m.id === marksId);
    const label = record
        ? `${record.subject} - ${record.studentName || 'Student'}`
        : `ID ${marksId}`;
    openConfirmModal({ type: 'marks', id: marksId, label });
}

/* ==========================================================
   VIEW STUDENT MARKS (shortcut from students table)
   ========================================================== */
async function viewStudentMarks(studentId) {
    showSection('marks-section');
    // Ensure dropdowns are populated, then select the student
    await populateStudentDropdowns(AppState.students.length ? AppState.students : null);
    const filter = document.getElementById('marks-student-filter');
    if (filter) {
        filter.value = String(studentId);
    }
    await loadMarks(studentId);
}

/* ==========================================================
   MARKS - LOAD / RENDER
   ========================================================== */
async function loadMarks(studentId = '') {
    const tbody = document.getElementById('marks-tbody');
    try {
        let path = '/marks';
        if (studentId) {
            path = `/marks?studentId=${encodeURIComponent(studentId)}`;
        }
        const response = await api.get(path);
        const marks = Array.isArray(response.data) ? response.data : [];
        AppState.marks = marks;
        renderMarksTable(marks);
        updateMarksCount(marks.length);
    } catch (error) {
        console.error('Failed to load marks:', error);
        if (tbody) {
            tbody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="8">
                        <div class="empty-state">
                            <p class="empty-state-title">Unable to load marks</p>
                            <p class="empty-state-text">${escapeHtml(error.message)}</p>
                        </div>
                    </td>
                </tr>`;
        }
        showToast('error', 'Failed to load marks', error.message);
    }
}

function renderMarksTable(marks) {
    const tbody = document.getElementById('marks-tbody');
    if (!tbody) return;

    if (!marks || marks.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="8">
                    <div class="empty-state">
                        <p class="empty-state-title">No marks records found</p>
                        <p class="empty-state-text">Add marks for a student to track their performance.</p>
                    </div>
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = marks.map(m => {
        const percentage = calculatePercentage(m.marksObtained, m.maxMarks);
        const grade = m.grade || gradeFromPercentage(percentage);
        return `
        <tr>
            <td class="td-primary">${escapeHtml(m.studentName || '-')}</td>
            <td class="td-mono">${escapeHtml(m.studentRegistrationNumber || '-')}</td>
            <td>${escapeHtml(m.subject)}</td>
            <td>${escapeHtml(m.examType)}</td>
            <td class="td-mono">${formatMarks(m.marksObtained)} / ${formatMarks(m.maxMarks)}</td>
            <td class="td-mono">${percentage.toFixed(1)}%</td>
            <td>${renderGradeBadge(grade)}</td>
            <td class="td-actions">
                <div class="action-group">
                    <button class="action-btn action-btn-edit" title="Edit marks" aria-label="Edit marks record" onclick="openEditMarksModal(${m.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 20h9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </button>
                    <button class="action-btn action-btn-delete" title="Delete marks" aria-label="Delete marks record" onclick="confirmDeleteMarks(${m.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6V4h8v2M7 6l1 14h8l1-14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 11v5M14 11v5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
                    </button>
                </div>
            </td>
        </tr>`;
    }).join('');
}

function updateMarksCount(count) {
    const el = document.getElementById('marks-record-count');
    if (!el) return;
    el.textContent = `${count} ${count === 1 ? 'record' : 'records'}`;
}

function calculatePercentage(obtained, max) {
    const o = Number(obtained);
    const m = Number(max);
    if (!m || m <= 0) return 0;
    return (o / m) * 100;
}

function formatMarks(value) {
    const n = Number(value);
    if (Number.isNaN(n)) return '-';
    // Show integer if whole number
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

function gradeFromPercentage(percentage) {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
}

function renderGradeBadge(grade) {
    const g = (grade || 'N/A').toUpperCase();
    let cls = 'grade-na';
    if (g === 'A+' || g === 'A') cls = 'grade-a';
    else if (g === 'B+' || g === 'B') cls = 'grade-b';
    else if (g === 'C') cls = 'grade-c';
    else if (g === 'D') cls = 'grade-d';
    else if (g === 'F') cls = 'grade-f';
    return `<span class="grade-badge ${cls}">${escapeHtml(g)}</span>`;
}

/* ==========================================================
   STUDENT DROPDOWNS
   ========================================================== */
async function populateStudentDropdowns(students = null) {
    let list = students;
    if (!list || !list.length) {
        // Try to use cached full list
        if (AppState.students && AppState.students.length > 0 && !getCurrentSearchKeyword()) {
            list = AppState.students;
        } else {
            try {
                const response = await api.get('/students');
                list = Array.isArray(response.data) ? response.data : [];
                // Only overwrite cache if we weren't in a filtered search state
                if (!getCurrentSearchKeyword()) {
                    AppState.students = list;
                }
            } catch (e) {
                list = AppState.students || [];
            }
        }
    }

    const filterSelect = document.getElementById('marks-student-filter');
    const modalSelect = document.getElementById('marksStudentId');
    const currentFilterValue = filterSelect ? filterSelect.value : '';
    const currentModalValue = modalSelect ? modalSelect.value : '';

    if (filterSelect) {
        filterSelect.innerHTML = '<option value="">All students</option>' +
            list.map(s => `<option value="${s.id}">${escapeHtml(s.registrationNumber)} - ${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</option>`).join('');
        // Restore selection if still valid
        if (currentFilterValue && list.some(s => String(s.id) === String(currentFilterValue))) {
            filterSelect.value = currentFilterValue;
        }
    }

    if (modalSelect) {
        modalSelect.innerHTML = '<option value="">Select a student</option>' +
            list.map(s => `<option value="${s.id}">${escapeHtml(s.registrationNumber)} - ${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</option>`).join('');
        if (currentModalValue && list.some(s => String(s.id) === String(currentModalValue))) {
            modalSelect.value = currentModalValue;
        }
    }
}

/* ==========================================================
   MARKS MODAL (ADD / EDIT)
   ========================================================== */
function initMarksForm() {
    const addBtn = document.getElementById('add-marks-btn');
    const closeBtn = document.getElementById('marks-modal-close');
    const cancelBtn = document.getElementById('marks-cancel-btn');
    const backdrop = document.getElementById('marks-modal-backdrop');
    const form = document.getElementById('marks-form');
    const filter = document.getElementById('marks-student-filter');

    if (addBtn) addBtn.addEventListener('click', openAddMarksModal);
    if (closeBtn) closeBtn.addEventListener('click', closeMarksModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeMarksModal);
    if (backdrop) backdrop.addEventListener('click', closeMarksModal);
    if (form) form.addEventListener('submit', handleMarksFormSubmit);

    if (filter) {
        filter.addEventListener('change', () => {
            loadMarks(filter.value || '');
        });
    }
}

async function openAddMarksModal() {
    AppState.editingMarksId = null;
    resetMarksForm();
    await populateStudentDropdowns();

    // Pre-select student if filter is active
    const filterVal = document.getElementById('marks-student-filter')?.value;
    if (filterVal) {
        setValue('marksStudentId', filterVal);
    }

    setText('marks-modal-title', 'Add Marks');
    setButtonText('marks-save-btn', 'Save Marks');
    showModal('marks-modal');
}

async function openEditMarksModal(marksId) {
    try {
        const response = await api.get(`/marks/${marksId}`);
        const record = response.data;
        if (!record) throw new Error('Marks record not found.');

        AppState.editingMarksId = marksId;
        resetMarksForm();
        await populateStudentDropdowns();
        populateMarksForm(record);

        setText('marks-modal-title', 'Edit Marks');
        setButtonText('marks-save-btn', 'Update Marks');
        showModal('marks-modal');
    } catch (error) {
        showToast('error', 'Unable to load marks record', error.message);
    }
}

function closeMarksModal() {
    hideModal('marks-modal');
    resetMarksForm();
    AppState.editingMarksId = null;
}

function resetMarksForm() {
    const form = document.getElementById('marks-form');
    if (form) form.reset();
    setValue('marks-id', '');
    setValue('maxMarks', '100');
    clearMarksFormErrors();
    hideFormAlert('marks-form-alert');
}

function populateMarksForm(record) {
    setValue('marks-id', record.id);
    setValue('marksStudentId', record.studentId || '');
    setValue('subject', record.subject || '');
    setValue('examType', record.examType || '');
    setValue('marksObtained', record.marksObtained ?? '');
    setValue('maxMarks', record.maxMarks ?? 100);
    setValue('academicYear', record.academicYear || '');
    setValue('semester', record.semester || '');
    setValue('remarks', record.remarks || '');
}

function clearMarksFormErrors() {
    ['marksStudentId', 'subject', 'examType', 'marksObtained', 'maxMarks', 'academicYear', 'semester', 'remarks']
        .forEach(id => setFieldError(id, ''));
}

function validateMarksForm() {
    clearMarksFormErrors();
    hideFormAlert('marks-form-alert');

    let valid = true;
    const studentId = getValue('marksStudentId');
    const subject = getValue('subject');
    const examType = getValue('examType');
    const marksObtainedRaw = getValue('marksObtained');
    const maxMarksRaw = getValue('maxMarks');
    const academicYear = getValue('academicYear');
    const remarks = getValue('remarks');

    if (!studentId) { setFieldError('marksStudentId', 'Please select a student.'); valid = false; }
    if (!subject) { setFieldError('subject', 'Subject is required.'); valid = false; }
    else if (subject.length > 100) { setFieldError('subject', 'Subject must be at most 100 characters.'); valid = false; }

    if (!examType) { setFieldError('examType', 'Exam type is required.'); valid = false; }

    if (marksObtainedRaw === '') {
        setFieldError('marksObtained', 'Marks obtained is required.');
        valid = false;
    } else {
        const marksObtained = Number(marksObtainedRaw);
        if (Number.isNaN(marksObtained) || marksObtained < 0) {
            setFieldError('marksObtained', 'Marks obtained must be a number greater than or equal to 0.');
            valid = false;
        }
    }

    if (maxMarksRaw === '') {
        setFieldError('maxMarks', 'Maximum marks is required.');
        valid = false;
    } else {
        const maxMarks = Number(maxMarksRaw);
        if (Number.isNaN(maxMarks) || maxMarks < 1) {
            setFieldError('maxMarks', 'Maximum marks must be at least 1.');
            valid = false;
        }
    }

    if (valid) {
        const obtained = Number(marksObtainedRaw);
        const max = Number(maxMarksRaw);
        if (obtained > max) {
            setFieldError('marksObtained', 'Marks obtained cannot be greater than maximum marks.');
            valid = false;
        }
    }

    if (academicYear && academicYear.length > 20) {
        setFieldError('academicYear', 'Academic year must be at most 20 characters.');
        valid = false;
    }
    if (remarks && remarks.length > 255) {
        setFieldError('remarks', 'Remarks must be at most 255 characters.');
        valid = false;
    }

    return valid;
}

function collectMarksFormData() {
    return {
        studentId: Number(getValue('marksStudentId')),
        subject: getValue('subject'),
        examType: getValue('examType'),
        marksObtained: Number(getValue('marksObtained')),
        maxMarks: Number(getValue('maxMarks')),
        academicYear: getValue('academicYear') || null,
        semester: getValue('semester') || null,
        remarks: getValue('remarks') || null
    };
}

async function handleMarksFormSubmit(e) {
    e.preventDefault();
    if (!validateMarksForm()) return;

    const btn = document.getElementById('marks-save-btn');
    const isEdit = !!AppState.editingMarksId;
    const data = collectMarksFormData();

    setButtonLoading(btn, true);
    try {
        if (isEdit) {
            await api.put(`/marks/${AppState.editingMarksId}`, data);
            showToast('success', 'Marks updated', 'The marks record was updated successfully.');
        } else {
            await api.post('/marks', data);
            showToast('success', 'Marks added', 'The marks record was created successfully.');
        }
        closeMarksModal();
        await loadMarks(document.getElementById('marks-student-filter').value || '');
        await loadDashboardStats();
        await loadPerformanceSummary();
    } catch (error) {
        handleServerValidationErrors(error, 'marks');
        showFormAlert('marks-form-alert', error.message || 'Failed to save marks record.');
    } finally {
        setButtonLoading(btn, false);
    }
}

/* ==========================================================
   PERFORMANCE SUMMARY
   ========================================================== */
async function loadPerformanceSummary() {
    const tbody = document.getElementById('performance-tbody');
    if (!tbody) return;

    try {
        const response = await api.get('/marks/summary/performance');
        const rows = Array.isArray(response.data) ? response.data : [];
        renderPerformanceSummary(rows);
    } catch (error) {
        console.error('Failed to load performance summary:', error);
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="4">
                    <div class="empty-state small">
                        <p class="empty-state-text">Unable to load performance summary.</p>
                    </div>
                </td>
            </tr>`;
    }
}

function renderPerformanceSummary(rows) {
    const tbody = document.getElementById('performance-tbody');
    if (!tbody) return;

    if (!rows || rows.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="4">
                    <div class="empty-state small">
                        <p class="empty-state-text">No performance data available yet.</p>
                    </div>
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = rows.map(row => {
        const avg = Number(row.averagePercentage) || 0;
        return `
        <tr>
            <td class="td-mono">${escapeHtml(row.registrationNumber || '-')}</td>
            <td class="td-primary">${escapeHtml((row.firstName || '') + ' ' + (row.lastName || '')).trim() || '-'}</td>
            <td>${renderGradeBadge(gradeFromPercentage(avg))} <span class="td-mono" style="margin-left:6px;">${avg.toFixed(1)}%</span></td>
            <td class="td-mono">${escapeHtml(row.totalRecords ?? 0)}</td>
        </tr>`;
    }).join('');
}

/* ==========================================================
   EXPOSE GLOBAL HANDLERS (used by inline onclick attributes)
   ========================================================== */
window.openEditStudentModal = openEditStudentModal;
window.confirmDeleteStudent = confirmDeleteStudent;
window.viewStudentMarks = viewStudentMarks;
window.openEditMarksModal = openEditMarksModal;
window.confirmDeleteMarks = confirmDeleteMarks;
