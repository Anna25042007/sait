/* Графіка 2D — Лаб. робота №3, частина 2 */
const CHART_COLORS = ['#1a1a2e', '#2d6a4f', '#4a6fa5', '#c0392b', '#8e44ad', '#d35400'];

function getChartData() {
    if (typeof ShoreAPI !== 'undefined' && ShoreAPI._ready) {
        const stats = ShoreAPI.getPopularityStats();
        const hasPop = stats.some((s) => s.popularity > 0);
        if (hasPop) {
            return {
                labels: stats.map((s) => s.name),
                values: stats.map((s) => s.popularity),
                mode: 'popularity',
            };
        }
    }

    const cart = JSON.parse(localStorage.getItem('shore_cart') || '[]');
    const orders = JSON.parse(localStorage.getItem('shore_orders') || '[]');
    const map = {};
    const add = (name, qty) => { map[name] = (map[name] || 0) + qty; };
    cart.forEach((i) => add(i.houseName, i.quantity));
    orders.forEach((o) => o.items?.forEach((i) => add(i.houseName, i.quantity)));

    if (Object.keys(map).length) {
        return { labels: Object.keys(map), values: Object.values(map), mode: 'orders' };
    }
    return {
        labels: ['Caldera View Suite', 'Aegean Blue Cottage'],
        values: [42, 35],
        mode: 'demo',
    };
}

let chartType = 'pie';
let chartData = getChartData();

function setChartNote() {
    const el = document.getElementById('chart-data-note');
    if (!el) return;
    const notes = {
        demo: 'Demo data — add bookings to the cart for live statistics.',
        orders: 'Data from cart and completed orders (nights per house).',
        popularity: 'Popularity score from JSON + user selections (Lab #4).',
    };
    el.textContent = notes[chartData.mode] || notes.demo;
}

function drawPie(ctx, w, h) {
    const { labels, values } = chartData;
    const total = values.reduce((a, b) => a + b, 0) || 1;
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.32;
    let start = -Math.PI / 2;

    ctx.clearRect(0, 0, w, h);
    values.forEach((v, i) => {
        const slice = (v / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, start, start + slice);
        ctx.closePath();
        ctx.fillStyle = CHART_COLORS[i % CHART_COLORS.length];
        ctx.fill();
        start += slice;
    });

    let legendY = 24;
    labels.forEach((lb, i) => {
        const pct = ((values[i] / total) * 100).toFixed(1);
        ctx.fillStyle = CHART_COLORS[i % CHART_COLORS.length];
        ctx.fillRect(24, legendY, 14, 14);
        ctx.fillStyle = '#333';
        ctx.font = '13px Jost, sans-serif';
        ctx.fillText(`${lb}: ${values[i]} (${pct}%)`, 44, legendY + 12);
        legendY += 22;
    });
}

function drawBar(ctx, w, h) {
    const { labels, values } = chartData;
    const max = Math.max(...values, 1);
    const pad = { t: 40, r: 30, b: 60, l: 50 };
    const chartW = w - pad.l - pad.r;
    const chartH = h - pad.t - pad.b;
    const barW = chartW / values.length * 0.55;
    const gap = chartW / values.length;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#ddd';
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + chartH);
    ctx.lineTo(pad.l + chartW, pad.t + chartH);
    ctx.stroke();

    values.forEach((v, i) => {
        const bh = (v / max) * chartH;
        const x = pad.l + gap * i + (gap - barW) / 2;
        const y = pad.t + chartH - bh;
        ctx.fillStyle = CHART_COLORS[i % CHART_COLORS.length];
        ctx.fillRect(x, y, barW, bh);
        ctx.fillStyle = '#333';
        ctx.font = '12px Jost, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(v), x + barW / 2, y - 6);
        ctx.save();
        ctx.translate(x + barW / 2, pad.t + chartH + 14);
        ctx.rotate(-0.4);
        ctx.fillText(labels[i].slice(0, 18), 0, 0);
        ctx.restore();
    });
}

function drawLine(ctx, w, h) {
    const { labels, values } = chartData;
    const max = Math.max(...values, 1);
    const pad = { t: 40, r: 30, b: 60, l: 50 };
    const chartW = w - pad.l - pad.r;
    const chartH = h - pad.t - pad.b;
    const step = values.length > 1 ? chartW / (values.length - 1) : chartW;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#ddd';
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + chartH);
    ctx.lineTo(pad.l + chartW, pad.t + chartH);
    ctx.stroke();

    const points = values.map((v, i) => ({
        x: pad.l + (values.length > 1 ? step * i : chartW / 2),
        y: pad.t + chartH - (v / max) * chartH,
    }));

    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();

    points.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = CHART_COLORS[i % CHART_COLORS.length];
        ctx.fill();
        ctx.fillStyle = '#333';
        ctx.font = '11px Jost, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(labels[i].slice(0, 12), p.x, pad.t + chartH + 28);
    });
}

function renderChart() {
    const canvas = document.getElementById('chartCanvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const parent = canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: 600 };
    const w = Math.max(320, (rect.width || 600) - 32);
    const h = 360;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    if (chartType === 'pie') drawPie(ctx, w, h);
    else if (chartType === 'bar') drawBar(ctx, w, h);
    else drawLine(ctx, w, h);

    setChartNote();
}

function initCharts() {
    chartData = getChartData();
    setChartNote();

    const titles = { pie: 'Pie chart', bar: 'Bar chart', line: 'Line chart' };

    document.querySelectorAll('.chart-type-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            chartType = btn.dataset.type;
            document.querySelectorAll('.chart-type-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            const t = document.getElementById('chart-panel-title');
            if (t) t.textContent = titles[chartType];
            renderChart();
        });
    });

    document.getElementById('chart-refresh')?.addEventListener('click', () => {
        chartData = getChartData();
        renderChart();
    });

    window.addEventListener('resize', renderChart);
    renderChart();
}

document.addEventListener('DOMContentLoaded', async () => {
    try {
        if (typeof ShoreAPI !== 'undefined') await ShoreAPI.init();
    } catch (e) { console.warn(e); }
    requestAnimationFrame(() => {
        requestAnimationFrame(() => initCharts());
    });
});
