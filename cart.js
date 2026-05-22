/* Cart — Lab #3 + #4 */
const CART_KEY = 'shore_cart';

function getHOUSES() {
    return window.HOUSES || {};
}

function getCart() {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
    if (typeof window.onCartChange === 'function') window.onCartChange(cart);
}

function cartItemKey(item) {
    return `${item.houseId}|${item.checkIn}|${item.checkOut}`;
}

function nightsBetween(start, end) {
    const a = new Date(start);
    const b = new Date(end);
    return Math.max(1, Math.round((b - a) / 86400000));
}

function formatMoney(n) {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
}

function addToCart(item) {
    const cart = getCart();
    const key = cartItemKey(item);
    const existing = cart.find((c) => cartItemKey(c) === key);
    if (existing) {
        existing.quantity = item.quantity;
        existing.total = item.pricePerNight * item.quantity;
    } else {
        cart.push({ ...item, cartId: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });
    }
    saveCart(cart);
    if (typeof ShoreAPI !== 'undefined') ShoreAPI.incrementPopularity(item.houseId);
}

function removeFromCart(cartId) {
    saveCart(getCart().filter((c) => c.cartId !== cartId));
}

function updateCartQuantity(cartId, qty) {
    const cart = getCart();
    const item = cart.find((c) => c.cartId === cartId);
    if (!item || qty < 1) return;
    item.quantity = qty;
    item.total = item.pricePerNight * qty;
    saveCart(cart);
}

function getCartTotal() {
    return getCart().reduce((s, i) => s + i.total, 0);
}

function updateCartBadge() {
    document.querySelectorAll('.cart-badge').forEach((el) => {
        const n = getCart().length;
        el.textContent = n;
        el.classList.toggle('hidden', n === 0);
    });
}

function showCartError(message) {
    const el = document.getElementById('cart-form-error');
    if (!el) return;
    el.textContent = message || '';
    el.hidden = !message;
}

function openCartModal() {
    const m = document.getElementById('cartModal');
    if (!m) return;
    showCartError('');
    renderCartItems();
    const list = document.getElementById('cart-step-list');
    const contact = document.getElementById('cart-step-contact');
    const success = document.getElementById('cart-step-success');
    if (list) list.style.display = 'block';
    if (contact) contact.style.display = 'none';
    if (success) success.style.display = 'none';
    if (typeof openModal === 'function') openModal('cartModal');
    else { m.classList.add('is-open'); m.style.opacity = '1'; m.style.pointerEvents = 'auto'; }
}

function closeCartModal() {
    const m = document.getElementById('cartModal');
    if (!m) return;
    if (typeof closeModal === 'function') closeModal('cartModal');
    else { m.classList.remove('is-open'); m.style.opacity = ''; m.style.pointerEvents = ''; }
    if (!document.querySelector('.modal-overlay-custom.is-open, #adModal.visible')) {
        document.body.style.overflow = '';
    }
    showCartError('');
    const list = document.getElementById('cart-step-list');
    const contact = document.getElementById('cart-step-contact');
    const success = document.getElementById('cart-step-success');
    if (list) list.style.display = 'block';
    if (contact) contact.style.display = 'none';
    if (success) success.style.display = 'none';
}

function renderCartItems() {
    const list = document.getElementById('cart-items-list');
    const totalEl = document.getElementById('cart-total-price');
    if (!list) return;

    const cart = getCart();
    if (!cart.length) {
        list.innerHTML = '<p class="cart-empty">Your cart is empty. <a href="index.html#houses">Choose a house</a> and select dates.</p>';
        if (totalEl) totalEl.textContent = formatMoney(0);
        return;
    }

    list.innerHTML = cart.map((item) => `
        <div class="cart-item" data-id="${item.cartId}">
            <div class="cart-item-info">
                <strong>${item.houseName}</strong>
                <span class="cart-item-dates">${item.checkIn} → ${item.checkOut}</span>
                <span class="cart-item-unit">${formatMoney(item.pricePerNight)} / night</span>
            </div>
            <div class="cart-item-controls">
                <label>Nights</label>
                <div class="qty-row">
                    <button type="button" class="qty-btn" data-action="minus" data-id="${item.cartId}">−</button>
                    <span class="qty-val">${item.quantity}</span>
                    <button type="button" class="qty-btn" data-action="plus" data-id="${item.cartId}">+</button>
                </div>
                <span class="cart-item-total">${formatMoney(item.total)}</span>
                <button type="button" class="cart-remove" data-id="${item.cartId}" title="Remove">×</button>
            </div>
        </div>
    `).join('');

    if (totalEl) totalEl.textContent = formatMoney(getCartTotal());

    list.querySelectorAll('.qty-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const item = getCart().find((c) => c.cartId === id);
            if (!item) return;
            let q = item.quantity;
            if (btn.dataset.action === 'plus') q++;
            else q = Math.max(1, q - 1);
            updateCartQuantity(id, q);
            renderCartItems();
        });
    });

    list.querySelectorAll('.cart-remove').forEach((btn) => {
        btn.addEventListener('click', () => {
            removeFromCart(btn.dataset.id);
            renderCartItems();
        });
    });
}

function requireAuthForCheckout() {
    if (typeof ShoreAPI !== 'undefined' && ShoreAPI.isLoggedIn()) return true;
    showCartError('');
    const list = document.getElementById('cart-step-list');
    if (list) {
        let warn = document.getElementById('cart-auth-warn');
        if (!warn) {
            warn = document.createElement('p');
            warn.id = 'cart-auth-warn';
            warn.className = 'cart-form-error';
            list.insertBefore(warn, list.firstChild.nextSibling);
        }
        warn.textContent = 'Please sign in to submit an order.';
        warn.hidden = false;
    }
    setTimeout(() => {
        closeCartModal();
        if (typeof openAuthModal === 'function') openAuthModal('login');
    }, 400);
    return false;
}

function submitCartOrder() {
    showCartError('');
    if (!requireAuthForCheckout()) return;

    const session = ShoreAPI.getSession();
    const name = document.getElementById('cart-name')?.value.trim() || session?.name || '';
    const phone = document.getElementById('cart-phone')?.value.trim() || session?.phone || '';
    const email = document.getElementById('cart-email')?.value.trim() || session?.email || '';

    if (!getCart().length) {
        showCartError('Your cart is empty.');
        return;
    }
    if (!name) { showCartError('Please enter your name.'); return; }
    if (!phone) { showCartError('Please enter your phone number.'); return; }
    if (!email.includes('@') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showCartError('Please enter a valid email (e.g. name@example.com).');
        return;
    }

    const orders = JSON.parse(localStorage.getItem('shore_orders') || '[]');
    orders.push({
        items: getCart(),
        total: getCartTotal(),
        userId: session?.id,
        name, phone, email,
        submittedAt: new Date().toISOString(),
    });
    localStorage.setItem('shore_orders', JSON.stringify(orders));
    saveCart([]);

    const list = document.getElementById('cart-step-list');
    const contact = document.getElementById('cart-step-contact');
    const success = document.getElementById('cart-step-success');
    const successText = document.getElementById('cart-success-text');

    if (list) list.style.display = 'none';
    if (contact) contact.style.display = 'none';
    if (success) success.style.display = 'block';
    if (successText) {
        successText.textContent =
            `Thank you, ${name}! We will contact you shortly at ${phone} or ${email}.`;
    }
}

function initCartUI() {
    updateCartBadge();

    document.querySelectorAll('.cart-open-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openCartModal();
        });
    });

    document.getElementById('cartClose')?.addEventListener('click', closeCartModal);

    const cartModal = document.getElementById('cartModal');
    if (cartModal) {
        cartModal.addEventListener('click', (e) => {
            if (e.target === cartModal) closeCartModal();
            if (e.target.id === 'cart-submit-btn') {
                if (!getCart().length) {
                    showCartError('Your cart is empty.');
                    return;
                }
                if (!requireAuthForCheckout()) return;
                showCartError('');
                const warn = document.getElementById('cart-auth-warn');
                if (warn) warn.hidden = true;
                document.getElementById('cart-step-list').style.display = 'none';
                document.getElementById('cart-step-contact').style.display = 'block';
                const s = ShoreAPI.getSession();
                if (s) {
                    const n = document.getElementById('cart-name');
                    const p = document.getElementById('cart-phone');
                    const em = document.getElementById('cart-email');
                    if (n && !n.value) n.value = s.name || '';
                    if (p && !p.value) p.value = s.phone || '';
                    if (em && !em.value) em.value = s.email || '';
                }
            }
            if (e.target.id === 'cart-confirm-btn') submitCartOrder();
            if (e.target.id === 'cart-back-btn') {
                e.preventDefault();
                showCartError('');
                document.getElementById('cart-step-contact').style.display = 'none';
                document.getElementById('cart-step-list').style.display = 'block';
                renderCartItems();
            }
            if (e.target.id === 'cart-continue-shopping') {
                closeCartModal();
                if (document.getElementById('houses')) {
                    document.getElementById('houses').scrollIntoView({ behavior: 'smooth' });
                } else {
                    window.location.href = 'index.html#houses';
                }
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', initCartUI);
