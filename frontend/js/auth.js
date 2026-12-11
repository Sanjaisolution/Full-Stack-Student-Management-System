/**
 * Authentication helpers and login page logic.
 * Uses localStorage for a simple client-side session.
 */

const SESSION_KEY = 'sms_user_session';

function getSession() {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
}

function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
    localStorage.removeItem(SESSION_KEY);
}

function isLoggedIn() {
    const session = getSession();
    return !!(session && session.token && session.email);
}

function requireAuth() {
    if (!isLoggedIn()) {
        window.location.replace('login.html');
        return false;
    }
    return true;
}

function redirectIfLoggedIn() {
    if (isLoggedIn()) {
        window.location.replace('index.html');
        return true;
    }
    return false;
}

function logout() {
    clearSession();
    window.location.replace('login.html');
}

/**
 * Escapes HTML to prevent injection when rendering user-provided values.
 */
function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/* -------------------- LOGIN PAGE -------------------- */
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return; // Not on the login page.

    // If already logged in, go to dashboard.
    redirectIfLoggedIn();

    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');
    const loginAlert = document.getElementById('login-alert');
    const loginBtn = document.getElementById('login-btn');
    const togglePasswordBtn = document.getElementById('toggle-password');

    function showAlert(message) {
        loginAlert.textContent = message;
        loginAlert.style.display = 'block';
    }

    function clearAlert() {
        loginAlert.textContent = '';
        loginAlert.style.display = 'none';
    }

    function setFieldError(input, errorEl, message) {
        errorEl.textContent = message || '';
        if (message) {
            input.classList.add('has-error');
        } else {
            input.classList.remove('has-error');
        }
    }

    function validateLoginForm() {
        let valid = true;
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        clearAlert();
        setFieldError(emailInput, emailError, '');
        setFieldError(passwordInput, passwordError, '');

        if (!email) {
            setFieldError(emailInput, emailError, 'Email is required.');
            valid = false;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setFieldError(emailInput, emailError, 'Please enter a valid email address.');
            valid = false;
        }

        if (!password) {
            setFieldError(passwordInput, passwordError, 'Password is required.');
            valid = false;
        } else if (password.length < 6) {
            setFieldError(passwordInput, passwordError, 'Password must be at least 6 characters.');
            valid = false;
        }

        return valid;
    }

    // Toggle password visibility
    togglePasswordBtn.addEventListener('click', () => {
        const isHidden = passwordInput.type === 'password';
        passwordInput.type = isHidden ? 'text' : 'password';
        togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
        togglePasswordBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    });

    // Clear field error on input
    emailInput.addEventListener('input', () => setFieldError(emailInput, emailError, ''));
    passwordInput.addEventListener('input', () => setFieldError(passwordInput, passwordError, ''));

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearAlert();

        if (!validateLoginForm()) return;

        loginBtn.disabled = true;
        loginBtn.classList.add('is-loading');

        try {
            const payload = await api.post('/auth/login', {
                email: emailInput.value.trim().toLowerCase(),
                password: passwordInput.value
            });

            const data = payload && payload.data ? payload.data : null;
            if (!data || !data.token) {
                throw new Error('Login failed. Invalid server response.');
            }

            setSession({
                id: data.id,
                name: data.name,
                email: data.email,
                role: data.role,
                token: data.token,
                loggedInAt: new Date().toISOString()
            });

            window.location.replace('index.html');
        } catch (error) {
            showAlert(error.message || 'Login failed. Please try again.');
        } finally {
            loginBtn.disabled = false;
            loginBtn.classList.remove('is-loading');
        }
    });
});
