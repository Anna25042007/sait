/* News — Lab #3 + #4 (JSON) */
const NEWS_SIM_INTERVAL_MS = 45000;
const NEWS_SIM_TEMPLATES = [
    { title: 'Last-minute availability this week', important: true, body: 'A few nights opened up at Caldera View Suite — contact us or book online today.' },
    { title: 'Sunset terrace event', important: false, body: 'Join our small sunset gathering on the shared terrace — complimentary for guests this Friday.' },
    { title: 'Ferry schedule update', important: false, body: 'Summer ferry times from Piraeus have been updated on our information board at check-in.' },
    { title: 'Housekeeping eco program', important: false, body: 'We switched to refillable amenities in both houses — thank you for supporting greener stays.' },
];

let NEWS_POOL = [];
let displayedCount = 4;
let activeId = null;
let simTimer = null;
let simCounter = 0;

function formatNewsDate(dateStr, timeStr) {
    const d = new Date(`${dateStr}T${timeStr || '12:00'}`);
    if (Number.isNaN(d.getTime())) return `${dateStr} ${timeStr || ''}`.trim();
    return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function sortNews(arr) {
    return [...arr].sort((a, b) => new Date(`${b.date}T${b.time}`) - new Date(`${a.date}T${a.time}`));
}

function getNewsPool() {
    if (typeof ShoreAPI === 'undefined') return [];
    if (Array.isArray(ShoreAPI.news) && ShoreAPI.news.length) return [...ShoreAPI.news];
    return [...ShoreAPI._defaults().news];
}

function renderSidebar() {
    const ul = document.getElementById('news-sidebar-list');
    if (!ul) return;

    if (!NEWS_POOL.length) {
        ul.innerHTML = '<li class="news-empty">No news yet. Check back soon.</li>';
        const moreBtn = document.getElementById('news-more-btn');
        if (moreBtn) moreBtn.style.display = 'none';
        return;
    }

    const sorted = sortNews(NEWS_POOL).slice(0, displayedCount);
    ul.innerHTML = sorted.map((n) => `
        <li class="news-sidebar-item ${n.important ? 'important' : ''} ${activeId === n.id ? 'active' : ''}${n._simulated ? ' news-item-new' : ''}"
            data-id="${n.id}">
            <span class="news-sidebar-date">${formatNewsDate(n.date, n.time)}</span>
            <span class="news-sidebar-title">${n.title}${n._simulated ? ' <span class="news-badge-new">NEW</span>' : ''}</span>
        </li>
    `).join('');

    ul.querySelectorAll('.news-sidebar-item').forEach((li) => {
        li.addEventListener('click', () => showArticle(li.dataset.id));
    });

    const moreBtn = document.getElementById('news-more-btn');
    if (moreBtn) moreBtn.style.display = displayedCount >= NEWS_POOL.length ? 'none' : 'inline-block';
}

function showArticle(id) {
    const numId = typeof id === 'string' && /^\d+$/.test(id) ? Number(id) : id;
    activeId = numId;
    const item = NEWS_POOL.find((n) => n.id === numId || String(n.id) === String(id));
    const main = document.getElementById('news-article');
    if (!main) return;

    if (!item) {
        main.innerHTML = '<p class="news-empty">Select a headline from the list.</p>';
        main.classList.remove('expanded');
        renderSidebar();
        return;
    }

    main.innerHTML = `
        <article class="news-article ${item.important ? 'important' : ''}">
            <time datetime="${item.date}T${item.time || '12:00'}">${formatNewsDate(item.date, item.time)}</time>
            <h2>${item.title}</h2>
            <p>${item.body}</p>
        </article>
    `;
    main.classList.add('expanded');
    renderSidebar();

    if (window.innerWidth <= 768) {
        main.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function loadMoreNews() {
    displayedCount = Math.min(displayedCount + 3, NEWS_POOL.length);
    renderSidebar();
}

function nowIsoDateTime() {
    const d = new Date();
    const date = d.toISOString().slice(0, 10);
    const time = d.toTimeString().slice(0, 5);
    return { date, time };
}

function simulateIncomingNews() {
    const tpl = NEWS_SIM_TEMPLATES[simCounter % NEWS_SIM_TEMPLATES.length];
    simCounter += 1;
    const { date, time } = nowIsoDateTime();
    const maxId = NEWS_POOL.reduce((m, n) => Math.max(m, Number(n.id) || 0), 0);
    const item = {
        id: maxId + 1,
        title: tpl.title,
        date,
        time,
        important: tpl.important,
        body: tpl.body,
        _simulated: true,
    };
    NEWS_POOL.unshift(item);
    if (displayedCount < NEWS_POOL.length) displayedCount += 1;
    activeId = item.id;
    renderSidebar();
    showArticle(item.id);
}

function startNewsSimulation() {
    if (simTimer) clearInterval(simTimer);
    simTimer = setInterval(simulateIncomingNews, NEWS_SIM_INTERVAL_MS);
}

document.addEventListener('DOMContentLoaded', async () => {
    try {
        if (typeof ShoreAPI !== 'undefined') await ShoreAPI.init();
    } catch (e) {
        console.warn('News init:', e);
    }

    NEWS_POOL = getNewsPool();
    renderSidebar();

    const first = sortNews(NEWS_POOL)[0];
    if (first) showArticle(first.id);
    else {
        const main = document.getElementById('news-article');
        if (main) main.innerHTML = '<p class="news-empty">Loading news failed. Please refresh or use a local server.</p>';
    }

    document.getElementById('news-more-btn')?.addEventListener('click', loadMoreNews);
    startNewsSimulation();
});
