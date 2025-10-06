// renderer.js - PHIÊN BẢN MỚI HOÀN TOÀN
class AdminDashboard {
  constructor() {
    this.currentUsers = [];
    this.autoRefreshInterval = null;
    this.initializeApp();
  }

  initializeApp() {
    try {
      this.initializeEventListeners();
      this.initializeTabs(); // ✅ THÊM TÍNH NĂNG TABS MỚI
      this.loadUsers();
      this.showNotification('Admin Dashboard đã sẵn sàng', 'success');
    } catch (err) {
      console.error("Init error", err);
      this.showNotification('Lỗi khởi tạo ứng dụng', 'error');
    }
  }

  // ✅ THÊM MỚI: Khởi tạo hệ thống tabs
  initializeTabs() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const tabName = item.getAttribute('data-tab');
        
        // Update active states
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        // Show target tab
        document.querySelectorAll('.tab-content').forEach(tab => {
          tab.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');
        
        // Load analytics if needed
        if (tabName === 'analytics') {
          this.updateAnalytics();
        }
      });
    });
  }

  // ✅ THÊM MỚI: Cập nhật thống kê
  updateAnalytics() {
    const total = this.currentUsers.length;
    const active = this.currentUsers.filter(u => !u.blocked && !this.isExpired(u.exp)).length;
    const blocked = this.currentUsers.filter(u => u.blocked).length;
    const expired = this.currentUsers.filter(u => this.isExpired(u.exp) && !u.blocked).length;

    // Update stat cards
    document.getElementById('statTotalUsers').textContent = total;
    document.getElementById('statActiveUsers').textContent = active;
    document.getElementById('statBlockedUsers').textContent = blocked;
    document.getElementById('statExpiredUsers').textContent = expired;

    // Update header stats
    document.getElementById('totalUsers').textContent = total;
    document.getElementById('activeUsers').textContent = active;
    document.getElementById('blockedUsers').textContent = blocked;
  }

  initializeEventListeners() {
    // Refresh button
    document.getElementById('btnRefresh')?.addEventListener('click', () => this.loadUsers());
    
    // Export button
    document.getElementById('btnExportUsers')?.addEventListener('click', () => this.exportUsers());
    
    // User selection
    document.getElementById('selectUser')?.addEventListener('change', (e) => {
      const sel = e.target;
      if (sel && sel.value) {
        const user = JSON.parse(sel.selectedOptions[0].dataset.user);
        this.showUserInfo(user);
      } else {
        this.hideUserInfo();
      }
    });

    // License actions
    document.getElementById('btnIssue')?.addEventListener('click', () => this.generateLicense());
    document.getElementById('btnClearForm')?.addEventListener('click', () => this.clearLicenseForm());
    document.getElementById('btnCopyKey')?.addEventListener('click', () => this.copyToClipboard('licenseKeyResult'));
  }

  async loadUsers() {
    const tbody = document.querySelector("#userTable tbody");
    if (!tbody) return;
    
    tbody.innerHTML = `<tr><td colspan="9" class="loading-state">⏳ Đang tải dữ liệu...</td></tr>`;
    
    try {
      const res = await window.electronAPI.listUsers();
      if ((res.status === "ok" || res.success === true) && Array.isArray(res.users)) {
        this.currentUsers = res.users;
        this.renderUsersTable(res.users);
        this.updateHeaderInfo(res.users.length);
        this.updateAnalytics(); // ✅ CẬP NHẬT THỐNG KÊ
        this.loadUserDropdown();
        this.showNotification(`Đã tải ${res.users.length} users`, 'success');
      } else {
        throw new Error(res.message || 'Không có dữ liệu');
      }
    } catch (err) {
      console.error("Load users error", err);
      tbody.innerHTML = `<tr><td colspan="9" class="loading-state">❌ Lỗi: ${String(err.message || err)}</td></tr>`;
      this.showNotification('Lỗi tải users', 'error');
    }
  }

  renderUsersTable(users) {
    const tbody = document.querySelector("#userTable tbody");
    if (!tbody) return;
    
    if (!users.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="loading-state">📭 Không có user nào</td></tr>`;
      return;
    }
    
    tbody.innerHTML = users.map(u => {
      // Logic hiển thị status đúng
      let status = '';
      let statusClass = '';
      let statusBadge = '';
      
      if (u.blocked) {
        status = 'BLOCKED';
        statusClass = 'blocked';
        statusBadge = '<span class="status-badge blocked">🔴 BLOCKED</span>';
      } else if (this.isExpired(u.exp)) {
        status = 'EXPIRED';
        statusClass = 'expired';
        statusBadge = '<span class="status-badge expired">🟡 EXPIRED</span>';
      } else {
        status = 'ACTIVE';
        statusClass = 'active';
        statusBadge = '<span class="status-badge active">🟢 ACTIVE</span>';
      }
      
      return `<tr class="${statusClass}">
        <td><strong>${u.user || ''}</strong></td>
        <td>${u.email || ''}</td>
        <td>${u.phone || ''}</td>
        <td>${u.country || ''}</td>
        <td><code title="${u.mid || ''}">${(u.mid || '').substring(0, 8)}...</code></td>
        <td>${this.formatDate(u.createdAt)}</td>
        <td>${this.formatDate(u.exp)}</td>
        <td>${statusBadge}</td>
        <td>
          <button class="btn-license" data-mid="${u.mid}" title="Tạo license cho user này">
            <i class="fas fa-key"></i>
          </button>
        </td>
      </tr>`;
    }).join('');
    
    // Add event listeners for license buttons
    tbody.querySelectorAll('.btn-license').forEach(btn => {
      btn.addEventListener('click', () => {
        const mid = btn.getAttribute('data-mid');
        const user = this.currentUsers.find(x => x.mid === mid);
        if (user) {
          // Switch to license tab
          document.querySelector('[data-tab="license"]').click();
          document.getElementById('selectUser').value = mid;
          this.showUserInfo(user);
        }
      });
    });
  }

  updateHeaderInfo(count) {
    const totalUsersEl = document.getElementById('totalUsers');
    const activeUsersEl = document.getElementById('activeUsers');
    const blockedUsersEl = document.getElementById('blockedUsers');
    const lastUpdateEl = document.getElementById('lastUpdate');
    
    if (totalUsersEl) totalUsersEl.textContent = count;
    
    // Tính toán active/blocked users
    const active = this.currentUsers.filter(u => !u.blocked && !this.isExpired(u.exp)).length;
    const blocked = this.currentUsers.filter(u => u.blocked).length;
    
    if (activeUsersEl) activeUsersEl.textContent = active;
    if (blockedUsersEl) blockedUsersEl.textContent = blocked;
    if (lastUpdateEl) lastUpdateEl.textContent = new Date().toLocaleTimeString();
  }

  loadUserDropdown() {
    const select = document.getElementById('selectUser');
    if (!select) return;
    
    select.innerHTML = `<option value="">-- Chọn user --</option>`;
    
    this.currentUsers.forEach(u => {
      const option = document.createElement('option');
      option.value = u.mid || "";
      option.textContent = `${u.user || 'Unknown'} - ${u.email || ''}`;
      option.dataset.user = JSON.stringify(u);
      select.appendChild(option);
    });
  }

  showUserInfo(user) {
    const card = document.getElementById('userInfo');
    if (!card) return;

    // Set thông tin user
    document.getElementById('infoMid').textContent = user.mid || 'N/A';
    document.getElementById('infoEmail').textContent = user.email || 'N/A';
    document.getElementById('infoPhone').textContent = user.phone || 'N/A';
    document.getElementById('infoCountry').textContent = user.country || 'N/A';
    document.getElementById('infoCreated').textContent = this.formatDate(user.createdAt);
    document.getElementById('infoExp').textContent = this.formatDate(user.exp);

    // Logic hiển thị status đúng
    const badge = document.getElementById('userStatusBadge');
    if (badge) {
      if (user.blocked) {
        badge.textContent = 'BLOCKED';
        badge.className = 'status-badge blocked';
      } else if (this.isExpired(user.exp)) {
        badge.textContent = 'EXPIRED';
        badge.className = 'status-badge expired';
      } else {
        badge.textContent = 'ACTIVE';
        badge.className = 'status-badge active';
      }
    }

    // Cập nhật trạng thái checkbox block
    const blockCheckbox = document.getElementById('blockUser');
    if (blockCheckbox) {
      blockCheckbox.checked = !!user.blocked;
    }

    card.style.display = 'block';
  }

  hideUserInfo() {
    const card = document.getElementById('userInfo');
    if (card) card.style.display = 'none';
  }

  calculateSeconds(amount, unit) {
    const mult = { 
      hours: 3600, 
      days: 86400, 
      weeks: 604800, 
      months: 2592000 
    };
    return Number(amount) * (mult[unit] || 86400);
  }

  async generateLicense() {
    const sel = document.getElementById('selectUser');
    if (!sel || !sel.value) { 
      this.showNotification('Chưa chọn user', 'error'); 
      return; 
    }
    
    const user = JSON.parse(sel.selectedOptions[0].dataset.user);
    const duration = document.getElementById('keyDuration')?.value || 0;
    const unit = document.getElementById('durationUnit')?.value || 'days';
    
    if (duration <= 0) {
      this.showNotification('Thời gian không hợp lệ', 'error');
      return;
    }
    
    const seconds = this.calculateSeconds(duration, unit);
    const expUnix = Math.floor(Date.now()/1000) + seconds;
    
    // Lấy trạng thái block từ checkbox
    const blocked = !!document.getElementById('blockUser')?.checked;

    console.log("[GENERATE LICENSE] User:", user.user);
    console.log("[GENERATE LICENSE] Blocked:", blocked);
    console.log("[GENERATE LICENSE] Exp:", new Date(expUnix * 1000));

    try {
      const res = await window.electronAPI.updateLicense({
        user: user.user,
        email: user.email,
        phone: user.phone,
        country: user.country,
        mid: user.mid,
        exp: expUnix,
        blocked: blocked
      });

      if (res && res.status === "ok") {
        document.getElementById('licenseKeyResult').value = res.token || '';
        document.getElementById('licenseDetails').value = JSON.stringify({
          user: user.user,
          email: user.email,
          phone: user.phone,
          mid: user.mid,
          exp: expUnix,
          blocked: blocked,
          token: res.token || '',
          signature: res.signature || ''
        }, null, 2);

        const action = blocked ? "khóa" : "cấp license";
        
        // Hiển thị số lượng users đã lưu
        const userCount = res.userCount || 0;
        this.showNotification(`✅ Đã ${action} cho ${user.user} và lưu ${userCount} users`, 'success');
        
        // Load lại danh sách users
        await this.loadUsers();
        
        // Giữ selection và cập nhật thông tin
        const sel2 = document.getElementById('selectUser');
        if (sel2) {
          sel2.value = user.mid;
          const updatedUser = this.currentUsers.find(u => u.mid === user.mid);
          if (updatedUser) {
            this.showUserInfo(updatedUser);
          }
        }
      } else {
        throw new Error(res.message || 'Update failed');
      }
    } catch (err) {
      console.error('Generate license error', err);
      this.showNotification('❌ Lỗi cấp license: ' + (err.message || err), 'error');
    }
  }

  async exportUsers() {
    try {
      const result = await window.electronAPI.exportUsers();
      if (result.status === "ok") {
        this.showNotification('✅ Export users thành công', 'success');
      } else {
        this.showNotification('❌ Export thất bại: ' + result.message, 'error');
      }
    } catch (err) {
      console.error('Export error:', err);
      this.showNotification('❌ Lỗi export', 'error');
    }
  }

  clearLicenseForm() {
    document.getElementById('selectUser').value = '';
    document.getElementById('keyDuration').value = '30';
    document.getElementById('durationUnit').value = 'days';
    document.getElementById('licenseKeyResult').value = '';
    document.getElementById('licenseDetails').value = '';
    document.getElementById('blockUser').checked = false;
    this.hideUserInfo();
    this.showNotification('Đã xóa form', 'info');
  }

  isExpired(exp) {
    if (!exp || exp === 0) return true;
    try {
      const expTime = (typeof exp === 'number') ? exp * 1000 : new Date(exp).getTime();
      return expTime < Date.now();
    } catch (e) { 
      console.error("Error checking expiry:", e);
      return true; 
    }
  }

  formatDate(dt) {
    if (!dt) return 'N/A';
    try {
      let timestamp = (typeof dt === 'number' || /^[0-9]+$/.test(String(dt))) 
        ? Number(dt) * 1000 
        : new Date(dt).getTime();
      
      if (isNaN(timestamp)) return 'Invalid Date';
      
      return new Date(timestamp).toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) { 
      return 'N/A'; 
    }
  }

  showNotification(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    if (!container) return;
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    // Thêm icon tương ứng
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';
    
    notification.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <span>${icon}</span>
        <span>${message}</span>
      </div>
    `;
    
    container.appendChild(notification);
    
    setTimeout(() => {
      notification.classList.add('hide');
      setTimeout(() => notification.remove(), 500);
    }, 4000);
  }

  copyToClipboard(elementId) {
    const el = document.getElementById(elementId);
    if (!el || !el.value) {
      this.showNotification('Không có nội dung để copy', 'error');
      return;
    }
    
    navigator.clipboard.writeText(el.value).then(() => {
      this.showNotification('✅ Đã copy vào clipboard', 'success');
    }).catch(() => {
      this.showNotification('❌ Lỗi copy, vui lòng copy thủ công', 'error');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => { 
  window.admin = new AdminDashboard(); 
});