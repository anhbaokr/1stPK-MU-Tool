// admin.js - Admin Dashboard (renderer)

class AdminDashboard {
  constructor() {
    this.currentUsers = [];
    this.isGeneratingKey = false;
    this.settings = this.loadSettings();
    this.autoRefreshInterval = null;

    this.initializeApp();
  }

  // ========== INITIALIZATION ==========
  initializeApp() {
    console.log('🚀 Khởi tạo Admin Dashboard...');
    try {
      this.initializeEventListeners();
      this.initializeAutoRefresh();
      this.loadSettingsToForm();
      this.setDefaultTab();
      this.loadUsers();
      console.log('✅ Admin Dashboard đã sẵn sàng');
    } catch (error) {
      console.error('❌ Lỗi khởi tạo:', error);
      this.showNotification('Lỗi khởi tạo ứng dụng', 'error');
    }
  }

  initializeEventListeners() {
    document.querySelectorAll('.tab-button').forEach(button => {
      button.addEventListener('click', (e) => {
        const tabName = e.currentTarget.getAttribute('data-tab');
        this.openTab(tabName, e.currentTarget);
      });
    });

    const refreshBtn = document.getElementById('btnRefresh');
    if (refreshBtn) refreshBtn.addEventListener('click', () => this.loadUsers());
    document.getElementById('btnExportUsers')?.addEventListener('click', () => this.exportUsers());

    document.getElementById('selectUser')?.addEventListener('change', (e) => this.handleUserSelection(e));
    document.getElementById('btnGenerateLicense')?.addEventListener('click', () => this.generateLicense());
    document.getElementById('btnCopyLicense')?.addEventListener('click', () => this.copyLicense());
    document.getElementById('btnExportLicense')?.addEventListener('click', () => this.exportLicense());
    document.getElementById('btnClearForm')?.addEventListener('click', () => this.clearLicenseForm());

    document.getElementById('btnCopyKey')?.addEventListener('click', () => this.copyToClipboard('licenseKeyResult'));

    document.getElementById('btnSaveSettings')?.addEventListener('click', () => this.saveSettings());
    document.getElementById('btnResetSettings')?.addEventListener('click', () => this.resetSettings());
    document.getElementById('autoRefresh')?.addEventListener('change', (e) => this.handleAutoRefreshChange(e));

    document.addEventListener('keydown', (e) => this.handleGlobalShortcuts(e));
  }

  async copyToClipboard(elementId) {
    const el = document.getElementById(elementId);
    if (el && el.value) {
      try {
        await navigator.clipboard.writeText(el.value);
        this.showNotification('Đã copy vào clipboard', 'success');
      } catch (err) {
        this.showNotification('Lỗi copy, vui lòng copy thủ công', 'error');
      }
    }
  }

  // ========== SETTINGS ==========
  loadSettings() {
    try {
      const saved = localStorage.getItem('adminDashboardSettings');
      return saved ? JSON.parse(saved) : this.getDefaultSettings();
    } catch (err) {
      console.error('Lỗi load settings:', err);
      return this.getDefaultSettings();
    }
  }

  getDefaultSettings() {
    return {
      autoRefresh: 0,
      apiEndpoint: 'https://script.google.com/macros/s/AKfycbw-DCk41TED43ITI8dYFUvXDZloweK_L-zr4_uZ-pin4LJmw1K4yno0upKg0rHIyIb1/exec'
    };
  }

  saveSettings() {
    try {
      this.settings = {
        autoRefresh: parseInt(document.getElementById('autoRefresh')?.value) || 0,
        apiEndpoint: document.getElementById('apiEndpoint')?.value.trim() || this.getDefaultSettings().apiEndpoint
      };
      localStorage.setItem('adminDashboardSettings', JSON.stringify(this.settings));
      this.initializeAutoRefresh();
      this.showNotification('Đã lưu cài đặt', 'success');
    } catch (err) {
      console.error('Lỗi save settings:', err);
      this.showNotification('Lỗi lưu cài đặt', 'error');
    }
  }

  resetSettings() {
    if (!confirm('Bạn có chắc muốn reset về cài đặt mặc định?')) return;
    this.settings = this.getDefaultSettings();
    localStorage.removeItem('adminDashboardSettings');
    this.loadSettingsToForm();
    this.showNotification('Đã reset cài đặt', 'success');
  }

  loadSettingsToForm() {
    const autoRefreshEl = document.getElementById('autoRefresh');
    if (autoRefreshEl) autoRefreshEl.value = this.settings.autoRefresh;
    const apiEndpointEl = document.getElementById('apiEndpoint');
    if (apiEndpointEl) apiEndpointEl.value = this.settings.apiEndpoint;
  }

  // ========== USERS ==========
  async getUsersFromAPI() {
    const res = await fetch(this.settings.apiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "listUsers" })
    });
    return await res.json();
  }

  async loadUsers() {
    const tableBody = document.querySelector("#userTable tbody");
    const refreshBtn = document.getElementById("btnRefresh");
    if (!tableBody) return;
    this.setLoadingState(true, refreshBtn);
    tableBody.innerHTML = this.createLoadingRow();

    try {
      const data = await this.getUsersFromAPI();
      if ((data.status === "success" || data.status === "ok") && Array.isArray(data.users)) {
        this.currentUsers = data.users;
        this.renderUsersTable(data.users);
        this.updateStatistics(data.users);
        this.updateHeaderInfo(data.users.length);
        this.loadUserDropdown(); // cập nhật dropdown luôn khi tải users
        this.showNotification(`Đã tải ${data.users.length} users`, 'success');
      } else {
        throw new Error(data.message || 'Lỗi không xác định từ API');
      }
    } catch (err) {
      console.error('Lỗi tải users:', err);
      const errMessage = err.message || String(err);
      this.showErrorState(tableBody, errMessage);
      this.showNotification(`Lỗi tải users: ${errMessage}`, 'error');
    } finally {
      this.setLoadingState(false, refreshBtn);
    }
  }

  renderUsersTable(users) {
    const tableBody = document.querySelector("#userTable tbody");
    if (!tableBody) return;
    if (!Array.isArray(users) || users.length === 0) {
      tableBody.innerHTML = this.createEmptyStateRow();
      return;
    }

    tableBody.innerHTML = users.map(user => `
      <tr class="${user.blocked ? 'blocked' : ''} ${this.isExpired(user.exp) ? 'expired' : ''}">
        <td>${user.user || ''}</td>
        <td>${user.email || ''}</td>
        <td>${user.phone || ''}</td>
        <td>${user.country || ''}</td>
        <td><code>${user.mid || ''}</code></td>
        <td>${this.formatDate(user.createdAt)}</td>
        <td>${this.formatDate(user.exp)}</td>
        <td>${user.blocked ? '🔴 BLOCKED' : this.isExpired(user.exp) ? '🟡 EXPIRED' : '🟢 ACTIVE'}</td>
        <td>
          <button class="btn-action btn-license" data-mid="${user.mid}">🔑</button>
        </td>
      </tr>`).join('');

    tableBody.querySelectorAll('.btn-license').forEach(btn => {
      btn.addEventListener('click', () => this.generateLicenseForUser(btn.getAttribute('data-mid')));
    });
  }

  updateStatistics(users) {
    document.getElementById('statTotal').textContent = users.length;
    document.getElementById('statActive').textContent = users.filter(u => !u.blocked && !this.isExpired(u.exp)).length;
    document.getElementById('statBlocked').textContent = users.filter(u => u.blocked).length;
    document.getElementById('statExpired').textContent = users.filter(u => this.isExpired(u.exp)).length;
  }

  updateHeaderInfo(userCount) {
    const userCountEl = document.getElementById('userCount');
    const lastUpdateEl = document.getElementById('lastUpdate');
    if (userCountEl) userCountEl.textContent = `${userCount} users`;
    if (lastUpdateEl) lastUpdateEl.textContent = this.formatDate(new Date());
  }

  // ========== LICENSE ==========
  loadUserDropdown() {
    const select = document.getElementById('selectUser');
    if (!select) return;
    select.innerHTML = '<option value="">-- Chọn user --</option>';
    if (this.currentUsers.length === 0) return;
    this.currentUsers.forEach(user => {
      const option = document.createElement('option');
      option.value = user.mid;
      option.textContent = `${user.user || 'Unknown'} (${user.mid}) - ${this.formatDate(user.exp)}`;
      option.dataset.user = JSON.stringify(user);
      select.appendChild(option);
    });
  }

  handleUserSelection(event) {
    const selected = event.target.options[event.target.selectedIndex];
    if (selected && selected.value) {
      try {
        const userData = JSON.parse(selected.dataset.user);
        this.showUserInfo(userData);
      } catch (err) {
        console.error('Lỗi parse user data', err);
        this.hideUserInfo();
      }
    } else {
      this.hideUserInfo();
    }
  }

  showUserInfo(user) {
    const card = document.getElementById('userInfo');
    if (!card) return;

    const setValue = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value || 'N/A';
    };

    setValue('infoMid', user.mid);
    setValue('infoEmail', user.email);
    setValue('infoPhone', user.phone);
    setValue('infoCountry', user.country);
    setValue('infoCreated', this.formatDate(user.createdAt));
    setValue('infoExp', this.formatDate(user.exp));

    const statusEl = document.getElementById('userStatusBadge');
    if (statusEl) {
      if (user.blocked) statusEl.innerHTML = '🔴 BLOCKED';
      else if (this.isExpired(user.exp)) statusEl.innerHTML = '🟡 EXPIRED';
      else statusEl.innerHTML = '🟢 ACTIVE';
    }

    card.style.display = 'block';
  }

  hideUserInfo() {
    const card = document.getElementById('userInfo');
    if (card) card.style.display = 'none';
  }

  async generateLicense() {
    const duration = document.getElementById('keyDuration')?.value;
    const unit = document.getElementById('durationUnit')?.value;
    const selectEl = document.getElementById('selectUser');

    if (!duration || !unit || !selectEl || !selectEl.value) {
      this.showNotification('Vui lòng nhập đủ thông tin license', 'error');
      return;
    }

    const userData = JSON.parse(selectEl.options[selectEl.selectedIndex].dataset.user);
    const seconds = this.calculateSeconds(duration, unit);
    const expUnix = Math.floor(Date.now()/1000) + seconds;
    const blocked = !!document.getElementById('blockUser')?.checked;

    try {
      // gửi đầy đủ thông tin để GAS sinh token bằng cùng một công thức
      const res = await fetch(this.settings.apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updateLicense",
          user: userData.user,
          email: userData.email,
          phone: userData.phone,
          mid: userData.mid,
          exp: expUnix,
          blocked: blocked
        })
      });
      const result = await res.json();
      if (result.status === "ok") {
        // server trả về token (nếu .gs sinh token)
        document.getElementById('licenseKeyResult').value = result.token || '';
        document.getElementById('licenseDetails').value = `User: ${userData.user}\nEmail: ${userData.email}\nPhone: ${userData.phone}\nMID: ${userData.mid}\nExp: ${this.formatDate(expUnix)}`;
        this.showNotification(`Đã cấp license cho ${userData.user}`, 'success');

        // cố gắng lưu client.json nếu preload expose API (tùy cấu hình)
        try {
          if (window.electronAPI && typeof window.electronAPI.saveClientJson === 'function') {
            await window.electronAPI.saveClientJson({
              user: userData.user,
              email: userData.email,
              phone: userData.phone,
              mid: userData.mid,
              exp: expUnix,
              token: result.token || ''
            });
          }
        } catch (e) {
          console.warn('Không thể lưu client.json local:', e);
        }

        // load lại danh sách users và giữ user vừa cập nhật được chọn
        await this.loadUsers();
        const select = document.getElementById('selectUser');
        if (select) {
          select.value = userData.mid;
          select.dispatchEvent(new Event('change'));
        }
      } else {
        throw new Error(result.message || 'Không thể cập nhật license');
      }
    } catch (err) {
      console.error('Lỗi tạo license:', err);
      this.showNotification(`Lỗi: ${err.message}`, 'error');
    }
  }

  generateLicenseForUser(mid) {
    const licenseTabBtn = document.querySelector('.tab-button[data-tab="licenseTab"]');
    if (licenseTabBtn) this.openTab('licenseTab', licenseTabBtn);
    const select = document.getElementById('selectUser');
    if (select) { select.value = mid; select.dispatchEvent(new Event('change')); }
  }

  // ========== UTILITIES ==========
  formatDate(dt) {
    if (!dt) return 'N/A';
    try {
      let d = (typeof dt === 'number' || /^[0-9]+$/.test(dt))
        ? new Date(Number(dt) * 1000)
        : new Date(dt);
      if (isNaN(d.getTime())) return 'Invalid Date';
      return d.toLocaleString('vi-VN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
    } catch(e) {
      return 'N/A';
    }
  }

  calculateSeconds(amount, unit){
    const mult = { hours:3600, days:86400, weeks:604800, months:2592000 };
    return amount*(mult[unit]||86400);
  }

  isExpired(exp){
    if(!exp) return false;
    try {
      const e=(typeof exp === 'number' || /^[0-9]+$/.test(exp))? new Date(Number(exp)*1000) : new Date(exp);
      return e < new Date();
    } catch(e){ return false; }
  }

  showNotification(message, type='info') {
    const container = document.getElementById('notificationContainer');
    if (!container) return;
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    container.appendChild(notification);
    setTimeout(() => {
      notification.classList.add('hide');
      setTimeout(() => notification.remove(), 500);
    }, 3000);
  }

  setLoadingState(isLoading, element) {
    if (element) {
      element.disabled = isLoading;
    }
  }

  createLoadingRow() {
    return `<tr><td colspan="9" class="loading-state">⏳ Đang tải dữ liệu...</td></tr>`;
  }

  createEmptyStateRow() {
    return `<tr><td colspan="9" class="empty-state">📭 Không có user nào</td></tr>`;
  }

  showErrorState(tbody, errorMessage) {
    tbody.innerHTML = `<tr><td colspan="9" class="error-state">❌ ${errorMessage}</td></tr>`;
  }

  clearLicenseForm() {
    document.getElementById('selectUser').value = '';
    document.getElementById('keyDuration').value = '30';
    document.getElementById('durationUnit').value = 'days';
    document.getElementById('licenseKeyResult').value = '';
    document.getElementById('licenseDetails').value = '';
    this.hideUserInfo();
  }

  // TAB MANAGEMENT
  openTab(tabName, element) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-button').forEach(button => button.classList.remove('active'));
    element.classList.add('active');
    const tabEl = document.getElementById(tabName);
    if (tabEl) tabEl.classList.add('active');

    if (tabName === 'licenseTab') this.loadUserDropdown();
    if (tabName === 'settingsTab') this.loadSettingsToForm();
  }

  setDefaultTab() {
    const defaultTab = document.querySelector('.tab-button[data-tab="userTab"]');
    if (defaultTab) this.openTab('userTab', defaultTab);
  }

  initializeAutoRefresh() {
    if (this.autoRefreshInterval) clearInterval(this.autoRefreshInterval);
    const refreshRate = this.settings.autoRefresh;
    if (refreshRate > 0) {
      this.autoRefreshInterval = setInterval(() => {
        this.loadUsers();
      }, refreshRate * 1000);
      console.log(`Auto-refresh enabled: ${refreshRate}s`);
    } else {
      console.log('Auto-refresh disabled');
    }
  }

  handleAutoRefreshChange(e) {
    const rate = parseInt(e.target.value);
    this.settings.autoRefresh = rate;
    this.saveSettings();
  }

  handleGlobalShortcuts(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
      e.preventDefault();
      this.loadUsers();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      this.saveSettings();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.admin = new AdminDashboard();
});
