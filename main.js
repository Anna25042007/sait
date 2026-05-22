function getHOUSES() {
    return window.HOUSES || {};
}

function initTexts() {
    const TEXTS = (typeof ShoreAPI !== 'undefined' && ShoreAPI.ads) ? ShoreAPI.ads : window._fallbackTexts;
    const el = (id) => document.getElementById(id);
    if (!el('subscribe-banner-text')) return;
    const sub = TEXTS.subscribe || {};
    el('subscribe-banner-text').textContent = sub.banner || '';
    el('subscribeBannerAccept').textContent = sub.accept || '';
    el('subscribeBannerDecline').textContent = sub.decline || '';
    el('thankYouToast').textContent = sub.toast || '';
    const ad = TEXTS.adModal || {};
    el('ad-label-text').textContent = ad.label || '';
    el('adModalTitle').textContent = ad.title || '';
    el('ad-modal-desc').textContent = ad.desc || '';
    el('adModalLearnBtn').textContent = ad.btnLearn || '';
    const st = TEXTS.stickyAd || {};
    el('sticky-ad-badge').textContent = st.badge || '';
    el('sticky-ad-title').textContent = st.title || '';
    el('sticky-ad-desc').textContent = st.desc || '';
    el('stickyAdBookBtn').textContent = st.btn || '';
    const pr = TEXTS.promoModal || {};
    el('promo-modal-icon').textContent = pr.icon || '';
    el('promo-modal-title').textContent = pr.title || '';
    if (el('promo-modal-desc')) el('promo-modal-desc').innerHTML = pr.desc || '';
    el('promo-modal-hint').textContent = pr.hint || '';
    el('promo-modal-btn').textContent = pr.btn || '';
    const su = TEXTS.summerModal || {};
    el('summer-modal-icon').textContent = su.icon || '';
    el('summer-modal-title').textContent = su.title || '';
    if (el('summer-modal-desc')) el('summer-modal-desc').innerHTML = su.desc || '';
    el('summer-modal-btn1').textContent = su.btn1 || '';
    el('summer-modal-btn2').textContent = su.btn2 || '';
}

const scrollBtn = document.getElementById('scrollToTop');
if (scrollBtn) {
    scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    window.addEventListener('scroll', () => scrollBtn.classList.toggle('visible', window.scrollY > 300), { passive: true });
}

const SUBSCRIBE_KEY = 'shore_subscribed';
function showSubscribeBanner() {
    if (localStorage.getItem(SUBSCRIBE_KEY) === 'true') return;
    const banner = document.getElementById('subscribeBanner');
    if (!banner) return;
    setTimeout(() => banner.classList.add('visible'), 3000);
    document.getElementById('subscribeBannerAccept')?.addEventListener('click', () => {
        localStorage.setItem(SUBSCRIBE_KEY, 'true');
        banner.classList.remove('visible');
        document.getElementById('thankYouToast')?.classList.add('visible');
        setTimeout(() => document.getElementById('thankYouToast')?.classList.remove('visible'), 3500);
    });
    document.getElementById('subscribeBannerDecline')?.addEventListener('click', () => banner.classList.remove('visible'));
}

let adShown = false;
function showAdModal() {
    const adModal = document.getElementById('adModal');
    if (!adModal) return;
    adModal.classList.add('visible');
    const adCloseBtn = document.getElementById('adCloseBtn');
    if (!adCloseBtn) return;
    adCloseBtn.disabled = true;
    let seconds = 5;
    const cd = document.getElementById('adCountdown');
    if (cd) cd.textContent = seconds;
    const timer = setInterval(() => {
        seconds--;
        if (cd) cd.textContent = seconds;
        if (seconds <= 0) {
            clearInterval(timer);
            adCloseBtn.disabled = false;
            adCloseBtn.closest('.ad-close-row')?.querySelector('.ad-countdown-label')?.style && (adCloseBtn.closest('.ad-close-row').querySelector('.ad-countdown-label').style.display = 'none');
        }
    }, 1000);
}

function initAdModal() {
    const adModal = document.getElementById('adModal');
    const adCloseBtn = document.getElementById('adCloseBtn');
    if (!adModal) return;
    adCloseBtn?.addEventListener('click', () => adModal.classList.remove('visible'));
    adModal.addEventListener('click', (e) => {
        if (e.target === adModal && adCloseBtn && !adCloseBtn.disabled) adModal.classList.remove('visible');
    });
    window.addEventListener('scroll', () => {
        if (adShown) return;
        if ((window.scrollY + window.innerHeight) / document.documentElement.scrollHeight >= 0.6) {
            adShown = true;
            showAdModal();
        }
    }, { passive: true });
    document.getElementById('adModalLearnBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        adModal.classList.remove('visible');
        openModal('summerAdModal');
    });
}

function initPromoSummerModals() {
    const promo = document.getElementById('promoModal');
    const summer = document.getElementById('summerAdModal');
    if (promo) promo.addEventListener('click', (e) => { if (e.target === promo) closePromoModal(); });
    if (summer) summer.addEventListener('click', (e) => { if (e.target === summer) closeSummerModal(); });
    document.getElementById('summer-modal-btn2')?.addEventListener('click', () => {
        closeSummerModal();
        document.getElementById('subscribeBanner')?.classList.add('visible');
    });
}

function closeSummerModal() {
    closeModal('summerAdModal');
    if (!document.querySelector('.modal-overlay-custom.is-open, #adModal.visible')) document.body.style.overflow = '';
}
function closePromoModal() {
    closeModal('promoModal');
    if (!document.querySelector('.modal-overlay-custom.is-open, #adModal.visible')) document.body.style.overflow = '';
}

function openPromoModal() {
    const code = generatePromoCode();
    window.pendingPromoCode = code;
    let codes = JSON.parse(localStorage.getItem('promoCodes') || '[]');
    codes.push(code);
    localStorage.setItem('promoCodes', JSON.stringify(codes));
    const disp = document.getElementById('promoCodeDisplay');
    if (disp) disp.textContent = code;
    openModal('promoModal');
}

function generatePromoCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'SHORE-';
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
}

function copyPromo(el) {
    navigator.clipboard?.writeText(el.textContent.trim());
}

function goToBookingWithPromo() {
    closePromoModal();
    const sticky = document.getElementById('stickyAd');
    if (sticky) sticky.style.display = 'none';
    openBookingModal();
}

const bookedDatesByHouse = JSON.parse(localStorage.getItem('bookedDatesByHouse') || 'null') || {
    caldera: ['2026-06-10', '2026-06-11', '2026-06-12'],
    aegean: ['2026-06-19', '2026-07-04', '2026-07-05'],
};
let selectedHouseId = null;
let calYear, calMonth;
let selectedStart = null;
let selectedEnd = null;

function getBookedDates() {
    return bookedDatesByHouse[selectedHouseId] || [];
}

function openBookingModal(houseId) {
    selectedStart = null;
    selectedEnd = null;
    selectedHouseId = houseId || null;

    const stepHouse = document.getElementById('step-house');
    const stepCal = document.getElementById('step-calendar');
    const stepCart = document.getElementById('step-cart-add');
    const proceed = document.getElementById('proceed-btn');

    if (stepHouse) stepHouse.style.display = houseId ? 'none' : 'block';
    if (stepCal) stepCal.style.display = houseId ? 'block' : 'none';
    if (stepCart) stepCart.style.display = 'none';
    if (proceed) proceed.disabled = true;

    const h = houseId && getHOUSES()[houseId];
    const sub = document.getElementById('cal-subtitle');
    if (h && sub) sub.textContent = `${h.name} — select check-in and check-out dates`;

    const now = new Date();
    calYear = now.getFullYear();
    calMonth = now.getMonth();
    renderCalendar();
    openModal('bookingModal');
}

function selectHouseForBooking(houseId) {
    const h = getHOUSES()[houseId];
    if (!h) { alert('House not found. Please refresh the page.'); return; }
    selectedHouseId = houseId;
    document.getElementById('step-house').style.display = 'none';
    document.getElementById('step-calendar').style.display = 'block';
    document.getElementById('cal-subtitle').textContent = `${h.name} — select check-in and check-out dates`;
    renderCalendar();
}

function closeBookingModal() {
    closeModal('bookingModal');
    if (!document.querySelector('.modal-overlay-custom.is-open, #adModal.visible')) {
        document.body.style.overflow = '';
    }
}

function renderCalendar() {
    const title = document.getElementById('cal-title');
    const grid = document.getElementById('calendar-grid');
    if (!title || !grid) return;

    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    title.textContent = `${months[calMonth]} ${calYear}`;
    grid.innerHTML = '';

    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const startOffset = firstDay === 0 ? 6 : firstDay - 1;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < startOffset; i++) {
        const el = document.createElement('div');
        el.className = 'cal-day empty';
        grid.appendChild(el);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(calYear, calMonth, d);
        const dateStr = toDateStr(date);
        const btn = document.createElement('button');
        btn.className = 'cal-day';
        btn.textContent = d;
        btn.type = 'button';

        if (date < today) btn.classList.add('past');
        else if (getBookedDates().includes(dateStr)) { btn.classList.add('booked'); btn.title = 'Booked'; }
        else btn.addEventListener('click', () => selectDate(date));

        if (selectedStart && selectedEnd) {
            if (dateStr === toDateStr(selectedStart)) btn.classList.add('selected', 'range-start');
            else if (dateStr === toDateStr(selectedEnd)) btn.classList.add('selected', 'range-end');
            else if (date > selectedStart && date < selectedEnd) btn.classList.add('in-range');
        } else if (selectedStart && dateStr === toDateStr(selectedStart)) btn.classList.add('selected');

        grid.appendChild(btn);
    }
    updateSelectedDisplay();
}

function selectDate(date) {
    if (!selectedStart || (selectedStart && selectedEnd)) {
        selectedStart = date;
        selectedEnd = null;
    } else {
        if (date < selectedStart) { selectedEnd = selectedStart; selectedStart = date; }
        else if (date.getTime() === selectedStart.getTime()) selectedStart = null;
        else selectedEnd = date;

        if (selectedStart && selectedEnd) {
            let cur = new Date(selectedStart);
            cur.setDate(cur.getDate() + 1);
            while (cur < selectedEnd) {
                if (getBookedDates().includes(toDateStr(cur))) {
                    alert('Some dates unavailable. Choose other dates.');
                    selectedStart = selectedEnd = null;
                    renderCalendar();
                    return;
                }
                cur.setDate(cur.getDate() + 1);
            }
        }
    }
    renderCalendar();
    const pb = document.getElementById('proceed-btn');
    if (pb) pb.disabled = !(selectedStart && selectedEnd);
}

function updateSelectedDisplay() {
    const el = document.getElementById('selected-dates-display');
    if (!el) return;
    if (selectedStart && selectedEnd) el.textContent = `${formatDate(selectedStart)} → ${formatDate(selectedEnd)}`;
    else if (selectedStart) el.textContent = `Check-in: ${formatDate(selectedStart)} — select check-out`;
    else el.textContent = 'Click a date for check-in';
}

function prevMonth() { if (--calMonth < 0) { calMonth = 11; calYear--; } renderCalendar(); }
function nextMonth() { if (++calMonth > 11) { calMonth = 0; calYear++; } renderCalendar(); }

function goToForm() {
    if (!selectedHouseId || !getHOUSES()[selectedHouseId]) { alert('Select a house.'); return; }
    if (!selectedStart || !selectedEnd) { alert('Select check-in and check-out dates.'); return; }
    const h = getHOUSES()[selectedHouseId];
    const nights = nightsBetween(toDateStr(selectedStart), toDateStr(selectedEnd));
    document.getElementById('step-calendar').style.display = 'none';
    document.getElementById('step-cart-add').style.display = 'block';
    document.getElementById('booking-dates-summary').textContent = `${h.name}: ${formatDate(selectedStart)} → ${formatDate(selectedEnd)} (${nights} nights)`;
    document.getElementById('booking-price-summary').textContent = `${formatMoney(h.pricePerNight)} × ${nights} = ${formatMoney(h.pricePerNight * nights)}`;
}

function backToCalendar() {
    document.getElementById('step-cart-add').style.display = 'none';
    document.getElementById('step-calendar').style.display = 'block';
}

function addBookingToCart() {
    if (!selectedHouseId || !selectedStart || !selectedEnd) return;
    const h = getHOUSES()[selectedHouseId];
    if (!h) return;
    const checkIn = toDateStr(selectedStart);
    const checkOut = toDateStr(selectedEnd);
    const nights = nightsBetween(checkIn, checkOut);
    addToCart({ houseId: selectedHouseId, houseName: h.name, pricePerNight: h.pricePerNight, quantity: nights, checkIn, checkOut, total: h.pricePerNight * nights });
    closeBookingModal();
    openCartModal();
    selectedStart = null;
    selectedEnd = null;
}

function toDateStr(d) { return d.toISOString().split('T')[0]; }
function formatDate(d) { return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }

function initHouseCards() {
    document.querySelectorAll('[data-house-book]').forEach((btn) => {
        btn.addEventListener('click', (e) => { e.preventDefault(); openBookingModal(btn.dataset.houseBook); });
    });
    document.querySelectorAll('[data-house-select]').forEach((btn) => {
        btn.addEventListener('click', (e) => { e.preventDefault(); selectHouseForBooking(btn.dataset.houseSelect); });
    });
}

function initStickyAd() {
    const stickyAd = document.getElementById('stickyAd');
    if (!stickyAd) return;
    document.getElementById('stickyAdClose')?.addEventListener('click', () => {
        stickyAd.style.opacity = '0';
        setTimeout(() => stickyAd.style.display = 'none', 300);
    });
    window.addEventListener('scroll', () => stickyAd.classList.add('show'), { passive: true });
    document.getElementById('stickyAdBookBtn')?.addEventListener('click', (e) => { e.preventDefault(); openPromoModal(); });
}

function initBookingModal() {
    const bookingModal = document.getElementById('bookingModal');
    if (!bookingModal) return;
    bookingModal.addEventListener('click', (e) => { if (e.target === bookingModal) closeBookingModal(); });
    document.getElementById('bookingClose')?.addEventListener('click', closeBookingModal);
}

window.closeSummerModal = closeSummerModal;
window.closePromoModal = closePromoModal;
window.openPromoModal = openPromoModal;
window.copyPromo = copyPromo;
window.goToBookingWithPromo = goToBookingWithPromo;
window.openBookingModal = openBookingModal;
window.closeBookingModal = closeBookingModal;
window.prevMonth = prevMonth;
window.nextMonth = nextMonth;
window.goToForm = goToForm;
window.backToCalendar = backToCalendar;
window.addBookingToCart = addBookingToCart;
window.selectHouseForBooking = selectHouseForBooking;

document.addEventListener('DOMContentLoaded', async () => {
    try {
        if (typeof ShoreAPI !== 'undefined') await ShoreAPI.init();
    } catch (e) { console.warn(e); }

    initTexts();
    showSubscribeBanner();
    initAdModal();
    initPromoSummerModals();
    initStickyAd();
    initBookingModal();
    initHouseCards();

    document.getElementById('bookNowBtn')?.addEventListener('click', (e) => { e.preventDefault(); openBookingModal(); });
    document.getElementById('bookBtnSection')?.addEventListener('click', (e) => { e.preventDefault(); openBookingModal(); });

    if (document.getElementById('calendar-grid')) {
        const now = new Date();
        calYear = now.getFullYear();
        calMonth = now.getMonth();
        renderCalendar();
    }
});
