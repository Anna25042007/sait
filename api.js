/* Mock API — Lab #4 */
window._fallbackTexts = window._fallbackTexts || {
    subscribe: { banner: '🔔 Subscribe to Shore Guesthouse — get exclusive offers and news first!', accept: 'Subscribe', decline: 'Not now', toast: '🎉 Thank you for joining!' },
    adModal: { label: 'Ad', title: 'Summer 2026 in Santorini', desc: 'Book now and get 15% off your stay. Limited offer!', btnLearn: 'Learn more' },
    stickyAd: { badge: 'Special offer', title: 'Early booking — 15% off', desc: 'Book before 30 June and save.', btn: 'Get promo code' },
    promoModal: { icon: '🎉', title: 'Your promo code is ready!', desc: 'Use this code for <strong>15% off</strong>.', hint: 'Click to copy', btn: 'Go to booking →' },
    summerModal: { icon: '🌊✨', title: 'A secret promo code awaits!', desc: 'Scroll down for the <strong>Special offer</strong> block. 🎁', btn1: 'Got it!', btn2: 'Subscribe 🔔' },
};

const ShoreAPI = {
    houses: [],
    news: [],
    ads: {},
    users: [],
    sessionKey: 'shore_session',
    housesKey: 'shore_houses_store',
    usersKey: 'shore_users_store',
    _ready: false,

    _defaults() {
        return {
            houses: [
                { id: 'caldera', name: 'Caldera View Suite', pricePerNight: 95, image: 'images/terrace.svg', guests: 4, desc: 'Panoramic caldera views, terrace and two bedrooms.', popularity: 42 },
                { id: 'aegean', name: 'Aegean Blue Cottage', pricePerNight: 79, image: 'images/house.svg', guests: 3, desc: 'Cozy cottage by the sea with a private courtyard.', popularity: 35 },
            ],
            news: [
                { id: 1, title: 'Early summer 2026 booking is open', date: '2026-05-20', time: '09:15', important: true, body: 'Shore Guesthouse has opened the calendar for June–August 2026. Book either house early and get 10% off.' },
                { id: 2, title: 'Caldera View Suite terrace refreshed', date: '2026-05-19', time: '14:30', important: false, body: 'We updated the terrace furniture and added a shade sail for comfortable evenings with caldera views.' },
                { id: 3, title: 'New promo code for subscribers', date: '2026-05-18', time: '11:00', important: true, body: 'Newsletter subscribers receive a personal SHORE-15 code for 15% off the first booking of the season.' },
                { id: 4, title: 'Aegean Blue Cottage: kitchen upgrade', date: '2026-05-17', time: '16:45', important: false, body: 'The second house now has a fully equipped kitchen including a coffee machine.' },
                { id: 5, title: 'Holiday stays: special terms', date: '2026-05-16', time: '08:20', important: false, body: 'A minimum stay of 3 nights applies during holidays.' },
                { id: 6, title: 'Guest reviews for April', date: '2026-05-15', time: '19:10', important: false, body: 'Thank you for the warm reviews! Average rating for April — 4.9 out of 5.' },
                { id: 7, title: 'Local winery tastings', date: '2026-05-14', time: '12:00', important: false, body: 'Wine tastings at partner wineries in Oia are available — ask us at check-in.' },
                { id: 8, title: 'Airport transfer', date: '2026-05-13', time: '10:30', important: false, body: 'We arrange transfers from Santorini airport. Mention it in your cart order.' },
            ],
            ads: window._fallbackTexts || {},
            users: [{ id: 'admin-1', username: 'admin', password: 'Admin123!', role: 'admin', email: 'admin@shoreguesthouse.com', name: 'Administrator', phone: '+30 228 000 001' }],
        };
    },

    async init() {
        if (this._ready) return this;
        const def = this._defaults();

        try {
            const [housesRes, newsRes, adsRes, usersRes] = await Promise.all([
                fetch('data/houses.json'),
                fetch('data/news.json'),
                fetch('data/ads.json'),
                fetch('data/users.json'),
            ]);
            if (housesRes.ok) {
                const housesData = await housesRes.json();
                if (Array.isArray(housesData.houses)) def.houses = housesData.houses;
            }
            if (newsRes.ok) {
                const newsData = await newsRes.json();
                if (Array.isArray(newsData.news)) def.news = newsData.news;
            }
            if (adsRes.ok) def.ads = await adsRes.json();
            if (usersRes.ok) {
                const usersData = await usersRes.json();
                if (Array.isArray(usersData.users)) def.users = usersData.users;
            }
        } catch (e) {
            console.warn('ShoreAPI: using built-in defaults (run via local server for JSON files).');
        }

        if (!Array.isArray(def.news) || !def.news.length) def.news = this._defaults().news;

        const storedHouses = localStorage.getItem(this.housesKey);
        this.houses = storedHouses ? JSON.parse(storedHouses) : def.houses;

        const storedUsers = localStorage.getItem(this.usersKey);
        this.users = storedUsers ? JSON.parse(storedUsers) : def.users;

        if (!storedHouses) this._saveHouses();
        if (!storedUsers) this._saveUsers();

        this.news = def.news;
        this.ads = Object.keys(def.ads).length ? def.ads : (window._fallbackTexts || {});
        window.HOUSES = this.getHousesMap();
        this._ready = true;
        return this;
    },

    getHousesMap() {
        const map = {};
        this.houses.forEach((h) => { map[h.id] = h; });
        return map;
    },

    _saveHouses() {
        localStorage.setItem(this.housesKey, JSON.stringify(this.houses));
        window.HOUSES = this.getHousesMap();
    },

    _saveUsers() {
        localStorage.setItem(this.usersKey, JSON.stringify(this.users));
    },

    getSession() {
        try {
            const raw = localStorage.getItem(this.sessionKey);
            return raw ? JSON.parse(raw) : null;
        } catch { return null; }
    },

    setSession(user) {
        localStorage.setItem(this.sessionKey, JSON.stringify({
            id: user.id, username: user.username, role: user.role,
            email: user.email, name: user.name, phone: user.phone || '',
        }));
    },

    clearSession() { localStorage.removeItem(this.sessionKey); },
    isLoggedIn() { return !!this.getSession(); },
    isAdmin() { const s = this.getSession(); return s && s.role === 'admin'; },

    register({ username, email, password, name, phone }) {
        if (this.users.some((u) => u.username === username)) {
            return { ok: false, errors: { username: 'This username is already taken.' } };
        }
        if (this.users.some((u) => u.email === email)) {
            return { ok: false, errors: { email: 'This email is already registered.' } };
        }
        const user = { id: 'user-' + Date.now(), username, email, password, role: 'user', name: name || username, phone: phone || '' };
        this.users.push(user);
        this._saveUsers();
        this.setSession(user);
        return { ok: true, user: this._publicUser(user) };
    },

    login({ username, password }) {
        const user = this.users.find((u) => (u.username === username || u.email === username) && u.password === password);
        if (!user) return { ok: false, message: 'Authentication failed. Please check your credentials.' };
        this.setSession(user);
        return { ok: true, user: this._publicUser(user) };
    },

    logout() { this.clearSession(); return { ok: true }; },

    _publicUser(u) {
        return { id: u.id, username: u.username, email: u.email, role: u.role, name: u.name, phone: u.phone };
    },

    getHouses() { return [...this.houses]; },

    createHouse(data) {
        if (!this.isAdmin()) return { ok: false, message: 'Admin only' };
        const id = data.id || 'house-' + Date.now();
        if (this.houses.some((h) => h.id === id)) return { ok: false, errors: { id: 'House ID already exists.' } };
        const house = { id, name: data.name, pricePerNight: Number(data.pricePerNight), image: data.image || 'images/house.svg', guests: Number(data.guests) || 2, desc: data.desc || '', popularity: 0 };
        this.houses.push(house);
        this._saveHouses();
        return { ok: true, house };
    },

    updateHouse(id, data) {
        if (!this.isAdmin()) return { ok: false, message: 'Admin only' };
        const i = this.houses.findIndex((h) => h.id === id);
        if (i === -1) return { ok: false, message: 'Not found' };
        this.houses[i] = { ...this.houses[i], ...data, id };
        this._saveHouses();
        return { ok: true, house: this.houses[i] };
    },

    deleteHouse(id) {
        if (!this.isAdmin()) return { ok: false, message: 'Admin only' };
        if (this.houses.length <= 1) return { ok: false, message: 'Cannot delete the last house.' };
        this.houses = this.houses.filter((h) => h.id !== id);
        this._saveHouses();
        return { ok: true };
    },

    incrementPopularity(houseId) {
        const h = this.houses.find((x) => x.id === houseId);
        if (h) { h.popularity = (h.popularity || 0) + 1; this._saveHouses(); }
    },

    getPopularityStats() {
        return this.houses.map((h) => ({ name: h.name, popularity: h.popularity || 0 }));
    },
};

/* Default houses before API init */
window.HOUSES = {
    caldera: { id: 'caldera', name: 'Caldera View Suite', pricePerNight: 95, image: 'images/terrace.svg', guests: 4, desc: 'Panoramic caldera views.' },
    aegean: { id: 'aegean', name: 'Aegean Blue Cottage', pricePerNight: 79, image: 'images/house.svg', guests: 3, desc: 'Cozy cottage by the sea.' },
};
