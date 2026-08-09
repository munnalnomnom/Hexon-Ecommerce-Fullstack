function showSection(sectionId, element) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    
    document.getElementById(sectionId).classList.add('active');
    element.classList.add('active');

    const titles = {
        'dashboard': 'Tổng quan',
        'products': 'Sản phẩm',
        'orders': 'Đơn hàng'
    };
    document.getElementById('pageTitle').textContent = titles[sectionId];
}

function formatCurrency(amount) {
    return parseInt(amount || 0).toLocaleString('vi-VN') + 'đ';
}

function getStatusBadge(status) {
    const map = {
        'pending': '<span class="badge pending">Chờ duyệt</span>',
        'confirmed': '<span class="badge confirmed">Đã xác nhận</span>',
        'shipping': '<span class="badge shipping">Đang giao</span>',
        'delivered': '<span class="badge delivered">Thành công</span>',
        'cancelled': '<span class="badge cancelled">Đã hủy</span>'
    };
    return map[status] || `<span class="badge">${status}</span>`;
}

function fixImagePath(imagePath) {
    if (!imagePath) return '/image/placeholder.webp';
    if (imagePath.startsWith('//')) return imagePath.replace('//', '/');
    return imagePath;
}

// Thay đổi trạng thái đơn hàng
window.updateOrderStatus = async function(orderId, currentStatus) {
    const statuses = ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'];
    const nextStatus = prompt(`Nhập trạng thái mới (${statuses.join(', ')}):`, currentStatus);
    
    if (nextStatus && statuses.includes(nextStatus) && nextStatus !== currentStatus) {
        try {
            const res = await window.API.request(`/orders/${orderId}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status: nextStatus })
            });
            if (res.success) {
                alert('Cập nhật thành công!');
                loadData(); // Tải lại dữ liệu
            } else {
                alert('Lỗi: ' + res.message);
            }
        } catch (e) {
            console.error(e);
            alert('Có lỗi xảy ra khi cập nhật trạng thái');
        }
    } else if (nextStatus && !statuses.includes(nextStatus)) {
        alert('Trạng thái không hợp lệ');
    }
};

async function loadData() {
    try {
        // Load Products
        const prodRes = await window.API.getProducts();
        if (prodRes.success) {
            const products = prodRes.data.products || [];
            document.getElementById('totalProductsCount').textContent = products.length; // Chỉ là demo số lượng page 1
            
            const tbody = document.getElementById('productsBody');
            tbody.innerHTML = '';
            products.forEach(p => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>#${p.id}</td>
                    <td><img src="${fixImagePath(p.image_url)}" style="width: 50px; height: 50px; object-fit: cover; border-radius:4px" onerror="this.src='/image/placeholder.webp'"></td>
                    <td>${p.name}</td>
                    <td>${formatCurrency(p.price)}</td>
                    <td>${p.stock_quantity}</td>
                    <td>
                        <button class="btn btn-primary btn-sm" onclick="alert('Tính năng đang phát triển')">Sửa</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        // Load Orders
        // Chú ý: Cần API fetch ALL orders
        const ordersRes = await window.API.request('/orders?limit=50', { method: 'GET' });
        if (ordersRes.success) {
            const orders = ordersRes.data || [];
            document.getElementById('newOrders').textContent = orders.filter(o => o.status === 'pending').length;
            
            let totalRev = 0;
            orders.forEach(o => { if(o.status === 'delivered') totalRev += parseInt(o.total_amount) });
            document.getElementById('totalRevenue').textContent = formatCurrency(totalRev);

            const tbodyOrders = document.getElementById('ordersBody');
            const tbodyRecent = document.getElementById('recentOrdersBody');
            tbodyOrders.innerHTML = '';
            tbodyRecent.innerHTML = '';

            orders.forEach((o, index) => {
                const date = new Date(o.created_at).toLocaleDateString('vi-VN');
                const row = `
                    <td>${o.order_code}</td>
                    <td>${o.full_name || 'Khách'}</td>
                    <td>${o.phone || '-'}</td>
                    <td>${date}</td>
                    <td>${formatCurrency(o.total_amount)}</td>
                    <td>${getStatusBadge(o.status)}</td>
                    <td>
                        <button class="btn btn-primary btn-sm" onclick="updateOrderStatus(${o.id}, '${o.status}')">Đổi TT</button>
                    </td>
                `;
                
                const tr = document.createElement('tr');
                tr.innerHTML = row;
                tbodyOrders.appendChild(tr);

                // Render 5 recent
                if (index < 5) {
                    const trRecent = document.createElement('tr');
                    trRecent.innerHTML = `
                        <td>${o.order_code}</td>
                        <td>${o.full_name || 'Khách'}</td>
                        <td>${date}</td>
                        <td>${formatCurrency(o.total_amount)}</td>
                        <td>${getStatusBadge(o.status)}</td>
                    `;
                    tbodyRecent.appendChild(trRecent);
                }
            });
        }
    } catch (e) {
        console.error(e);
        alert('Lỗi tải dữ liệu. Bạn có chắc mình có quyền Admin?');
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    // Check Auth
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    if (!user || !token || user.role !== 'admin') {
        const authBox = document.getElementById('authCheck');
        authBox.querySelector('h2').textContent = 'Truy cập bị từ chối';
        authBox.querySelector('h2').style.color = 'red';
        document.getElementById('loginBtn').style.display = 'block';
        return;
    }

    // Is Admin
    document.getElementById('authCheck').style.display = 'none';
    document.getElementById('adminName').textContent = user.full_name || user.username || 'Admin';

    loadData();
});
