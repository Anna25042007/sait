/* Shared modals & footer — all pages */
const FOOTER_MODALS = {
    gifts: { icon: '🎁', title: 'Gifts & promotions', html: '<p>Find offers in the <strong>Special offer</strong> block on the <a href="index.html">home page</a>.</p>' },
    reservations: { icon: '🗓️', title: 'How to book', html: '<p><a href="index.html#houses">Choose a house</a> → select dates → add to cart.</p>' },
    returns: { icon: '↩️', title: 'Cancellation policy', html: '<p><strong>2+ days before check-in:</strong> free cancellation.<br><strong>Less than 2 days:</strong> deposit non-refundable.</p>' },
};

function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add('is-open');
    m.style.opacity = '1';
    m.style.pointerEvents = 'auto';
    document.body.style.overflow = 'hidden';
}

function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove('is-open');
    m.style.opacity = '';
    m.style.pointerEvents = '';
    if (!document.querySelector('.modal-overlay-custom.is-open, .auth-modal-wrap.is-open, #adModal.visible')) {
        document.body.style.overflow = '';
    }
}

function openFooterModal(type) {
    let modal = document.getElementById('footerInfoModal');
    if (!modal) {
        const div = document.createElement('div');
        div.id = 'footerInfoModal';
        div.className = 'modal-overlay-custom';
        div.innerHTML = `<div class="cart-modal-inner footer-modal-inner">
            <button type="button" class="modal-close-btn" onclick="closeFooterModal()">&times;</button>
            <div id="footer-modal-icon" style="font-size:40px;margin-bottom:12px"></div>
            <h3 id="footer-modal-title" style="font-size:22px;margin-bottom:16px"></h3>
            <div id="footer-modal-body"></div></div>`;
        document.body.appendChild(div);
        div.addEventListener('click', (e) => { if (e.target === div) closeFooterModal(); });
        modal = div;
    }
    const c = FOOTER_MODALS[type];
    if (!c) return;
    document.getElementById('footer-modal-icon').textContent = c.icon;
    document.getElementById('footer-modal-title').textContent = c.title;
    document.getElementById('footer-modal-body').innerHTML = c.html;
    openModal('footerInfoModal');
}

function closeFooterModal() { closeModal('footerInfoModal'); }

function initFooterLinks() {
    document.querySelectorAll('[data-footer-modal]').forEach((link) => {
        link.addEventListener('click', (e) => { e.preventDefault(); openFooterModal(link.dataset.footerModal); });
    });
    const footerModal = document.getElementById('footerInfoModal');
    if (footerModal) {
        footerModal.addEventListener('click', (e) => { if (e.target === footerModal) closeFooterModal(); });
    }
}

function initGlobalModalClose() {
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (typeof closeAuthModal === 'function' && document.getElementById('authModal')?.classList.contains('is-open')) {
            closeAuthModal();
            return;
        }
        document.querySelectorAll('.modal-overlay-custom.is-open').forEach((m) => {
            if (m.id === 'authModal' && typeof closeAuthModal === 'function') closeAuthModal();
            else if (m.id && typeof closeModal === 'function') closeModal(m.id);
        });
        const ad = document.getElementById('adModal');
        if (ad?.classList.contains('visible')) {
            const btn = document.getElementById('adCloseBtn');
            if (btn && !btn.disabled) ad.classList.remove('visible');
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initFooterLinks();
    initGlobalModalClose();
    if (location.hash === '#bookNowBtn' && typeof openBookingModal === 'function') {
        setTimeout(() => openBookingModal(), 400);
    }
    if (location.hash === '#authModal' && typeof openAuthModal === 'function') {
        setTimeout(() => openAuthModal('login'), 400);
    }
});

window.openModal = openModal;
window.closeModal = closeModal;
window.openFooterModal = openFooterModal;
window.closeFooterModal = closeFooterModal;
