document.addEventListener('DOMContentLoaded', async () => {
    await ShoreAPI.init();
    const session = ShoreAPI.getSession();

    if (!session || session.role === 'admin') {
        document.getElementById('profile-guard').hidden = false;
        if (session?.role === 'admin') {
            document.getElementById('profile-guard').innerHTML = 'Admins use the <a href="admin.html">admin panel</a>.';
        }
        return;
    }

    document.getElementById('profile-content').hidden = false;
    document.getElementById('prof-name').textContent = session.name;
    document.getElementById('prof-email').textContent = session.email;
    document.getElementById('prof-user').textContent = session.username;
    document.getElementById('prof-phone').textContent = session.phone || '—';

    const orders = JSON.parse(localStorage.getItem('shore_orders') || '[]')
        .filter((o) => o.userId === session.id || o.email === session.email);

    const box = document.getElementById('profile-orders');
    box.innerHTML = orders.length
        ? orders.map((o) => `
            <div class="admin-list-item">
                <div>
                    <strong>${new Date(o.submittedAt).toLocaleDateString('en-GB')}</strong> — €${o.total}
                    <br><small>${o.items.map((i) => i.houseName).join(', ')}</small>
                </div>
            </div>`).join('')
        : '<p>No orders yet. <a href="index.html#houses">Book a stay</a></p>';

    document.getElementById('profile-logout')?.addEventListener('click', (e) => {
        e.preventDefault();
        ShoreAPI.logout();
        window.location.href = 'index.html';
    });

    document.getElementById('pw-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const pw = document.getElementById('pw-new').value;
        const pw2 = document.getElementById('pw-new2').value;
        const msg = document.getElementById('pw-msg');
        if (pw.length < 8 || pw !== pw2) {
            msg.textContent = 'Passwords must match and be at least 8 characters.';
            msg.className = 'auth-message auth-message--error';
            msg.hidden = false;
            return;
        }
        const user = ShoreAPI.users.find((u) => u.id === session.id);
        if (user) {
            user.password = pw;
            ShoreAPI._saveUsers();
            msg.textContent = 'Password updated successfully.';
            msg.className = 'auth-message auth-message--success';
            msg.hidden = false;
        }
    });
});
