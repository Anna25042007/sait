document.addEventListener('DOMContentLoaded', async () => {
    await ShoreAPI.init();

    const guard = document.getElementById('admin-guard-msg');
    const content = document.getElementById('admin-content');

    if (!ShoreAPI.isAdmin()) {
        guard.hidden = false;
        guard.textContent = 'Admin access only. Sign in as admin (username: admin, password: Admin123!)';
        guard.innerHTML += ' <a href="index.html#authModal">Sign in</a>';
        return;
    }

    content.hidden = false;
    renderAdminList();

    document.getElementById('admin-logout')?.addEventListener('click', (e) => {
        e.preventDefault();
        ShoreAPI.logout();
        window.location.href = 'index.html';
    });

    document.getElementById('house-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('house-edit-id').value;
        const data = {
            id: document.getElementById('house-id').value.trim(),
            name: document.getElementById('house-name').value.trim(),
            pricePerNight: Number(document.getElementById('house-price').value),
            guests: Number(document.getElementById('house-guests').value) || 2,
            image: document.getElementById('house-image').value.trim() || 'images/house.svg',
            desc: document.getElementById('house-desc').value.trim(),
        };
        const res = editId
            ? ShoreAPI.updateHouse(editId, data)
            : ShoreAPI.createHouse(data);
        if (!res.ok) {
            alert(res.message || res.errors?.id || 'Error saving');
            return;
        }
        document.getElementById('house-form').reset();
        document.getElementById('house-edit-id').value = '';
        document.getElementById('house-id').disabled = false;
        renderAdminList();
    });

    document.getElementById('house-cancel')?.addEventListener('click', () => {
        document.getElementById('house-form').reset();
        document.getElementById('house-edit-id').value = '';
        document.getElementById('house-id').disabled = false;
    });
});

function renderAdminList() {
    const list = document.getElementById('admin-houses-list');
    list.innerHTML = ShoreAPI.getHouses().map((h) => `
        <div class="admin-list-item">
            <div>
                <strong>${h.name}</strong> (€${h.pricePerNight}/night) · popularity: ${h.popularity || 0}
                <br><small>${h.id}</small>
            </div>
            <div class="admin-list-actions">
                <button type="button" class="qty-btn" data-edit="${h.id}">Edit</button>
                <button type="button" class="cart-remove" data-del="${h.id}">Delete</button>
            </div>
        </div>
    `).join('');

    list.querySelectorAll('[data-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const h = ShoreAPI.getHouses().find((x) => x.id === btn.dataset.edit);
            if (!h) return;
            document.getElementById('house-edit-id').value = h.id;
            document.getElementById('house-id').value = h.id;
            document.getElementById('house-id').disabled = true;
            document.getElementById('house-name').value = h.name;
            document.getElementById('house-price').value = h.pricePerNight;
            document.getElementById('house-guests').value = h.guests;
            document.getElementById('house-image').value = h.image;
            document.getElementById('house-desc').value = h.desc;
        });
    });

    list.querySelectorAll('[data-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!confirm('Delete this house?')) return;
            const res = ShoreAPI.deleteHouse(btn.dataset.del);
            if (!res.ok) alert(res.message);
            renderAdminList();
        });
    });
}
