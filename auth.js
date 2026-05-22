/* Auth modal — Lab #4 */
const PASSWORD_MIN = 8;
const PASSWORD_PATTERN = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;

function openAuthModal(tab) {
    const m = document.getElementById('authModal');
    if (!m) { window.location.href = 'index.html#authModal'; return; }
    if (typeof openModal === 'function') openModal('authModal');
    else { m.classList.add('is-open'); m.style.opacity = '1'; m.style.pointerEvents = 'auto'; }
    document.body.style.overflow = 'hidden';
    switchAuthTab(tab || 'login');
}

function closeAuthModal() {
    const m = document.getElementById('authModal');
    if (!m) return;
    if (typeof closeModal === 'function') closeModal('authModal');
    else { m.classList.remove('is-open'); m.style.opacity = ''; m.style.pointerEvents = ''; }
    if (!document.querySelector('.modal-overlay-custom.is-open, #adModal.visible')) {
        document.body.style.overflow = '';
    }
    if (location.hash === '#authModal') history.replaceState(null, '', location.pathname + location.search);
}

function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
    const login = document.getElementById('auth-panel-login');
    const reg = document.getElementById('auth-panel-register');
    if (login) login.style.display = tab === 'login' ? 'block' : 'none';
    if (reg) reg.style.display = tab === 'register' ? 'block' : 'none';
    clearAuthMessages();
}

function clearAuthMessages() {
    ['login', 'register'].forEach((p) => {
        const box = document.getElementById(`auth-msg-${p}`);
        if (box) { box.textContent = ''; box.hidden = true; box.className = 'auth-message'; }
    });
    document.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; el.hidden = true; });
}

function showAuthMessage(panel, text, type) {
    const box = document.getElementById(`auth-msg-${panel}`);
    if (!box) return;
    box.textContent = text;
    box.hidden = false;
    box.className = `auth-message auth-message--${type}`;
}

function showFieldError(id, msg) {
    const el = document.getElementById(`err-${id}`);
    if (el) { el.textContent = msg; el.hidden = !msg; }
}

function validateRegisterForm() {
    const username = document.getElementById('reg-username')?.value.trim() || '';
    const email = document.getElementById('reg-email')?.value.trim() || '';
    const password = document.getElementById('reg-password')?.value || '';
    const password2 = document.getElementById('reg-password2')?.value || '';
    const name = document.getElementById('reg-name')?.value.trim() || '';
    let valid = true;
    clearAuthMessages();
    ['reg-username', 'reg-email', 'reg-password', 'reg-password2', 'reg-name'].forEach((id) => showFieldError(id, ''));

    if (!username || username.length < 3) { showFieldError('reg-username', 'Username required (min 3 chars).'); valid = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showFieldError('reg-email', 'Valid email required.'); valid = false; }
    if (!password || password.length < PASSWORD_MIN) { showFieldError('reg-password', `Password min ${PASSWORD_MIN} characters.`); valid = false; }
    else if (!PASSWORD_PATTERN.test(password)) { showFieldError('reg-password', 'Need upper, lower case and a number.'); valid = false; }
    if (password !== password2) { showFieldError('reg-password2', 'Passwords do not match.'); valid = false; }
    if (!name) { showFieldError('reg-name', 'Full name required.'); valid = false; }
    return valid ? { username, email, password, name, phone: document.getElementById('reg-phone')?.value.trim() || '' } : null;
}

function handleLoginSubmit(e) {
    e.preventDefault();
    clearAuthMessages();
    const username = document.getElementById('login-username')?.value.trim() || '';
    const password = document.getElementById('login-password')?.value || '';
    if (!username || !password) {
        showAuthMessage('login', 'Authentication failed. Please check your credentials.', 'error');
        return;
    }
    const res = ShoreAPI.login({ username, password });
    if (!res.ok) { showAuthMessage('login', res.message, 'error'); return; }
    showAuthMessage('login', `Welcome back, ${res.user.name}!`, 'success');
    updateAuthUI();
    setTimeout(closeAuthModal, 1200);
}

function handleRegisterSubmit(e) {
    e.preventDefault();
    const data = validateRegisterForm();
    if (!data) return;
    const res = ShoreAPI.register(data);
    if (!res.ok) {
        Object.entries(res.errors || {}).forEach(([k, v]) => {
            showFieldError(k === 'email' ? 'reg-email' : 'reg-username', v);
        });
        return;
    }
    showAuthMessage('register', 'Registration successful!', 'success');
    updateAuthUI();
    setTimeout(closeAuthModal, 1500);
}

function updateAuthUI() {
    const session = ShoreAPI.getSession();
    document.querySelectorAll('.sign-in-btn').forEach((btn) => {
        if (session) {
            btn.textContent = session.role === 'admin' ? 'Admin' : (session.name || '').split(' ')[0];
            btn.href = session.role === 'admin' ? 'admin.html' : 'profile.html';
            btn.removeAttribute('data-open-auth');
        } else {
            btn.textContent = 'Sign In';
            btn.href = '#authModal';
            btn.setAttribute('data-open-auth', 'login');
        }
    });
}

function initAuth() {
    const modal = document.getElementById('authModal');
    if (!modal) return;

    document.getElementById('authClose')?.addEventListener('click', closeAuthModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeAuthModal(); });

    document.querySelectorAll('.auth-tab').forEach((tab) => {
        tab.addEventListener('click', () => switchAuthTab(tab.dataset.tab));
    });
    document.getElementById('auth-form-login')?.addEventListener('submit', handleLoginSubmit);
    document.getElementById('auth-form-register')?.addEventListener('submit', handleRegisterSubmit);
    document.getElementById('link-to-register')?.addEventListener('click', (e) => { e.preventDefault(); switchAuthTab('register'); });
    document.getElementById('link-to-login')?.addEventListener('click', (e) => { e.preventDefault(); switchAuthTab('login'); });

    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-open-auth], a.sign-in-btn[href="#authModal"], a.sign-in-btn[href*="authModal"]');
        if (!trigger) return;
        if (trigger.id === 'profile-logout' || trigger.id === 'admin-logout') return;
        const onIndex = document.getElementById('authModal');
        if (!onIndex) return;
        e.preventDefault();
        openAuthModal(trigger.dataset.openAuth || 'login');
    });

    if (location.hash === '#authModal' && document.getElementById('authModal')) openAuthModal('login');
    updateAuthUI();
}

window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;

document.addEventListener('DOMContentLoaded', async () => {
    if (typeof ShoreAPI !== 'undefined') await ShoreAPI.init();
    initAuth();
});
