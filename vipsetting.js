// vipsetting.js
export function renderVipSetting(container) {
  if (!container) return;

  container.innerHTML = `
    <div class="vip-container">
      <!-- VIP Header với animation -->
      <div class="vip-header">
        <div class="vip-crown">
          <i class="fas fa-crown"></i>
        </div>
        <h1>THÀNH VIÊN <span class="gold-text">VIP DIAMOND</span></h1>
        <div class="vip-status">
          <span class="status-badge">ACTIVE</span>
          <span class="status-date">Hết hạn: 31/12/2024</span>
        </div>
      </div>

      <!-- Thông báo VIP -->
      <div class="vip-notification">
        <div class="notification-icon">
          <i class="fas fa-gem"></i>
        </div>
        <div class="notification-content">
          <h3>Ưu đãi đặc biệt dành riêng cho VIP</h3>
          <p>Truy cập không giới hạn tất cả tính năng cao cấp và dịch vụ ưu tiên</p>
        </div>
      </div>

      <!-- VIP Tabs -->
      <div class="vip-tabs">
        <button class="tab-btn active" data-tab="account">
          <i class="fas fa-user-circle"></i>
          Tài khoản VIP
        </button>
        <button class="tab-btn" data-tab="server">
          <i class="fas fa-server"></i>
          Cài đặt Server
        </button>
        <button class="tab-btn" data-tab="appearance">
          <i class="fas fa-palette"></i>
          Giao diện App
        </button>
        <button class="tab-btn" data-tab="benefits">
          <i class="fas fa-gift"></i>
          Đặc quyền VIP
        </button>
      </div>

      <!-- Tab Content -->
      <div class="tab-content">
        <!-- Tài khoản VIP -->
        <div class="tab-pane active" id="account-tab">
          <div class="vip-card">
            <h2><i class="fas fa-id-card"></i> Thông tin tài khoản</h2>
            <div class="account-info">
              <div class="info-item">
                <label>Cấp độ VIP:</label>
                <span class="vip-badge diamond">Diamond</span>
              </div>
              <div class="info-item">
                <label>Ngày kích hoạt:</label>
                <span>01/01/2024</span>
              </div>
              <div class="info-item">
                <label>Ngày hết hạn:</label>
                <span>31/12/2024</span>
              </div>
              <div class="info-item">
                <label>Trạng thái:</label>
                <span class="active-status">Đang hoạt động</span>
              </div>
            </div>
          </div>

          <div class="vip-card">
            <h2><i class="fas fa-credit-card"></i> Gói dịch vụ</h2>
            <div class="package-grid">
              <div class="package-item selected">
                <h3>VIP Diamond</h3>
                <div class="package-price">5.000.000 VNĐ<span>/năm</span></div>
                <ul class="package-features">
                  <li><i class="fas fa-check"></i> Truy cập tất cả tính năng</li>
                  <li><i class="fas fa-check"></i> Support 24/7</li>
                  <li><i class="fas fa-check"></i> 500GB Storage</li>
                  <li><i class="fas fa-check"></i> Unlimited Bandwidth</li>
                </ul>
                <button class="vip-btn disabled" disabled>Đang sử dụng</button>
              </div>
              <div class="package-item">
                <h3>VIP Gold</h3>
                <div class="package-price">3.000.000 VNĐ<span>/năm</span></div>
                <ul class="package-features">
                  <li><i class="fas fa-check"></i> Truy cập hầu hết tính năng</li>
                  <li><i class="fas fa-check"></i> Support 24/7</li>
                  <li><i class="fas fa-check"></i> 200GB Storage</li>
                  <li><i class="fas fa-times"></i> Unlimited Bandwidth</li>
                </ul>
                <button class="vip-btn outline">Nâng cấp</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Cài đặt Server -->
        <div class="tab-pane" id="server-tab">
          <div class="vip-card">
            <h2><i class="fas fa-server"></i> Cấu hình Server</h2>
            <div class="server-info">
              <div class="server-card">
                <div class="server-icon">
                  <i class="fas fa-database"></i>
                </div>
                <div class="server-details">
                  <h3>VIP Server Cluster</h3>
                  <p>Hiệu năng cao, độ trễ thấp</p>
                  <div class="server-stats">
                    <div class="stat">
                      <span class="stat-value">99.9%</span>
                      <span class="stat-label">Uptime</span>
                    </div>
                    <div class="stat">
                      <span class="stat-value">10ms</span>
                      <span class="stat-label">Ping</span>
                    </div>
                    <div class="stat">
                      <span class="stat-value">1Gbps</span>
                      <span class="stat-label">Speed</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="server-settings">
              <h3><i class="fas fa-sliders-h"></i> Cài đặt nâng cao</h3>
              <div class="setting-item">
                <label>Chọn khu vực server:</label>
                <select class="vip-select" disabled>
                  <option>Vietnam (Hanoi) - Recommended</option>
                  <option>Singapore</option>
                  <option>Japan (Tokyo)</option>
                  <option>USA (West Coast)</option>
                </select>
              </div>
              <div class="setting-item">
                <label class="checkbox-container">
                  <input type="checkbox" disabled checked />
                  <span class="checkmark"></span>
                  Tự động chọn server tốt nhất
                </label>
              </div>
              <div class="setting-item">
                <label class="checkbox-container">
                  <input type="checkbox" disabled />
                  <span class="checkmark"></span>
                  Dự phòng server tự động
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Giao diện App -->
        <div class="tab-pane" id="appearance-tab">
          <div class="vip-card">
            <h2><i class="fas fa-paint-brush"></i> Tùy chỉnh giao diện</h2>
            
            <div class="theme-selector">
              <h3>Chọn chủ đề</h3>
              <div class="theme-grid">
                <div class="theme-item active">
                  <div class="theme-preview dark-theme"></div>
                  <span>Dark Premium</span>
                </div>
                <div class="theme-item">
                  <div class="theme-preview light-theme"></div>
                  <span>Light Elegant</span>
                </div>
                <div class="theme-item">
                  <div class="theme-preview amoled-theme"></div>
                  <span>AMOLED Black</span>
                </div>
                <div class="theme-item">
                  <div class="theme-preview blue-theme"></div>
                  <span>Blue Ocean</span>
                </div>
              </div>
            </div>

            <div class="appearance-settings">
              <h3>Cài đặt hiển thị</h3>
              <div class="setting-item">
                <label class="checkbox-container">
                  <input type="checkbox" disabled checked />
                  <span class="checkmark"></span>
                  Hiển thị huy hiệu VIP
                </label>
              </div>
              <div class="setting-item">
                <label class="checkbox-container">
                  <input type="checkbox" disabled checked />
                  <span class="checkmark"></span>
                  Hiệu ứng động cao cấp
                </label>
              </div>
              <div class="setting-item">
                <label class="checkbox-container">
                  <input type="checkbox" disabled />
                  <span class="checkmark"></span>
                  Chế độ tối ưu hiệu năng
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Đặc quyền VIP -->
        <div class="tab-pane" id="benefits-tab">
          <div class="vip-card">
            <h2><i class="fas fa-star"></i> Đặc quyền VIP Diamond</h2>
            
            <div class="benefits-grid">
              <div class="benefit-item">
                <div class="benefit-icon priority">
                  <i class="fas fa-clock"></i>
                </div>
                <h3>Hỗ trợ ưu tiên</h3>
                <p>Phản hồi trong vòng 15 phút, 24/7</p>
              </div>
              <div class="benefit-item">
                <div class="benefit-icon storage">
                  <i class="fas fa-database"></i>
                </div>
                <h3>Lưu trữ mở rộng</h3>
                <p>500GB lưu trữ đám mây tốc độ cao</p>
              </div>
              <div class="benefit-item">
                <div class="benefit-icon custom">
                  <i class="fas fa-palette"></i>
                </div>
                <h3>Tuỳ chỉnh nâng cao</h3>
                <p>Giao diện và trải nghiệm cá nhân hoá</p>
              </div>
              <div class="benefit-item">
                <div class="benefit-icon exclusive">
                  <i class="fas fa-lock-open"></i>
                </div>
                <h3>Nội dung độc quyền</h3>
                <p>Truy cập tính năng và nội dung đặc biệt</p>
              </div>
            </div>
          </div>

          <div class="vip-card">
            <h2><i class="fas fa-gift"></i> Ưu đãi đặc biệt</h2>
            <div class="promo-banner">
              <div class="promo-content">
                <h3>Giảm thêm 20% cho gia hạn sớm</h3>
                <p>Áp dụng khi gia hạn trước 30 ngày</p>
              </div>
              <div class="promo-badge">
                <span>-20%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>
        .vip-container {
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
          color: #fff;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
          max-width: 900px;
          margin: 0 auto;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          position: relative;
          overflow: hidden;
        }
        
        .vip-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 5px;
          background: linear-gradient(90deg, #ffd700, #ffb700, #ffd700);
          z-index: 1;
        }
        
        .vip-header {
          text-align: center;
          margin-bottom: 24px;
          position: relative;
        }
        
        .vip-crown {
          font-size: 48px;
          color: #ffd700;
          margin-bottom: 10px;
          animation: pulse 2s infinite;
        }
        
        .vip-header h1 {
          font-size: 28px;
          margin-bottom: 10px;
          font-weight: 700;
        }
        
        .gold-text {
          background: linear-gradient(90deg, #ffd700, #ffb700);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          font-weight: 800;
        }
        
        .vip-status {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 15px;
          margin-top: 10px;
        }
        
        .status-badge {
          background: linear-gradient(90deg, #00cc99, #00b386);
          padding: 5px 15px;
          border-radius: 20px;
          font-weight: 600;
          font-size: 14px;
        }
        
        .status-date {
          color: #aaa;
          font-size: 14px;
        }
        
        .vip-notification {
          background: linear-gradient(90deg, #8a2be2, #6a1cb9);
          border-radius: 12px;
          padding: 16px;
          display: flex;
          align-items: center;
          margin-bottom: 24px;
        }
        
        .notification-icon {
          font-size: 24px;
          margin-right: 15px;
          color: #ffd700;
        }
        
        .notification-content h3 {
          margin: 0 0 5px 0;
          font-size: 16px;
        }
        
        .notification-content p {
          margin: 0;
          font-size: 14px;
          opacity: 0.9;
        }
        
        .vip-tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 24px;
          border-bottom: 1px solid #2d2d42;
          padding-bottom: 10px;
        }
        
        .tab-btn {
          flex: 1;
          padding: 12px;
          border: none;
          border-radius: 8px;
          background: #2d2d42;
          color: #aaa;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .tab-btn:hover {
          background: #3d3d5c;
          color: #fff;
        }
        
        .tab-btn.active {
          background: linear-gradient(90deg, #8a2be2, #6a1cb9);
          color: #fff;
          box-shadow: 0 4px 10px rgba(138, 43, 226, 0.4);
        }
        
        .tab-content {
          background: #1e1e2f;
          border-radius: 12px;
          padding: 20px;
        }
        
        .tab-pane {
          display: none;
        }
        
        .tab-pane.active {
          display: block;
        }
        
        .vip-card {
          background: #2d2d42;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 20px;
        }
        
        .vip-card h2 {
          margin-top: 0;
          margin-bottom: 20px;
          font-size: 18px;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #ffd700;
        }
        
        .account-info {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 15px;
        }
        
        .info-item {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #3d3d5c;
        }
        
        .info-item label {
          color: #aaa;
        }
        
        .vip-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-weight: 600;
          font-size: 12px;
        }
        
        .vip-badge.diamond {
          background: linear-gradient(90deg, #b9f2ff, #e0f7ff);
          color: #0066cc;
        }
        
        .active-status {
          color: #00cc99;
          font-weight: 600;
        }
        
        .package-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }
        
        .package-item {
          background: #3d3d5c;
          border-radius: 12px;
          padding: 20px;
          position: relative;
          transition: all 0.3s;
        }
        
        .package-item.selected {
          background: linear-gradient(135deg, #3d3d5c 0%, #2d2d42 100%);
          border: 2px solid #8a2be2;
          transform: translateY(-5px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
        }
        
        .package-item h3 {
          margin-top: 0;
          color: #ffd700;
        }
        
        .package-price {
          font-size: 24px;
          font-weight: 700;
          margin: 15px 0;
          color: #fff;
        }
        
        .package-price span {
          font-size: 14px;
          color: #aaa;
          font-weight: 400;
        }
        
        .package-features {
          list-style: none;
          padding: 0;
          margin: 20px 0;
        }
        
        .package-features li {
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .package-features .fa-check {
          color: #00cc99;
        }
        
        .package-features .fa-times {
          color: #ff4d4d;
        }
        
        .vip-btn {
          width: 100%;
          padding: 12px;
          border: none;
          border-radius: 8px;
          background: linear-gradient(90deg, #8a2be2, #6a1cb9);
          color: #fff;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .vip-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 10px rgba(138, 43, 226, 0.4);
        }
        
        .vip-btn.outline {
          background: transparent;
          border: 2px solid #8a2be2;
          color: #8a2be2;
        }
        
        .vip-btn.disabled {
          background: #3d3d5c;
          color: #aaa;
          cursor: not-allowed;
        }
        
        .vip-btn.disabled:hover {
          transform: none;
          box-shadow: none;
        }
        
        .server-card {
          display: flex;
          align-items: center;
          background: #3d3d5c;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 20px;
        }
        
        .server-icon {
          font-size: 40px;
          color: #8a2be2;
          margin-right: 20px;
        }
        
        .server-details h3 {
          margin: 0 0 5px 0;
          color: #ffd700;
        }
        
        .server-details p {
          margin: 0 0 15px 0;
          color: #aaa;
        }
        
        .server-stats {
          display: flex;
          gap: 20px;
        }
        
        .stat {
          text-align: center;
        }
        
        .stat-value {
          display: block;
          font-size: 18px;
          font-weight: 700;
          color: #fff;
        }
        
        .stat-label {
          font-size: 12px;
          color: #aaa;
        }
        
        .server-settings h3, .appearance-settings h3 {
          color: #ffd700;
          margin-top: 0;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .setting-item {
          margin-bottom: 15px;
        }
        
        .setting-item label {
          display: block;
          margin-bottom: 8px;
          color: #aaa;
        }
        
        .vip-select {
          width: 100%;
          padding: 12px;
          border-radius: 8px;
          background: #3d3d5c;
          color: #fff;
          border: 1px solid #4d4d6c;
        }
        
        .checkbox-container {
          display: flex;
          align-items: center;
          cursor: pointer;
          position: relative;
          padding-left: 35px;
          margin-bottom: 12px;
          font-size: 16px;
          user-select: none;
        }
        
        .checkbox-container input {
          position: absolute;
          opacity: 0;
          cursor: pointer;
          height: 0;
          width: 0;
        }
        
        .checkmark {
          position: absolute;
          top: 0;
          left: 0;
          height: 24px;
          width: 24px;
          background-color: #3d3d5c;
          border-radius: 6px;
          border: 1px solid #4d4d6c;
        }
        
        .checkbox-container input:checked ~ .checkmark {
          background-color: #8a2be2;
        }
        
        .checkmark:after {
          content: "";
          position: absolute;
          display: none;
        }
        
        .checkbox-container input:checked ~ .checkmark:after {
          display: block;
        }
        
        .checkbox-container .checkmark:after {
          left: 9px;
          top: 5px;
          width: 5px;
          height: 10px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }
        
        .theme-selector h3 {
          color: #ffd700;
          margin-top: 0;
          margin-bottom: 15px;
        }
        
        .theme-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-bottom: 30px;
        }
        
        .theme-item {
          text-align: center;
          cursor: pointer;
        }
        
        .theme-preview {
          height: 80px;
          border-radius: 8px;
          margin-bottom: 8px;
          border: 2px solid transparent;
          transition: all 0.3s;
        }
        
        .theme-item.active .theme-preview {
          border-color: #8a2be2;
          box-shadow: 0 0 15px rgba(138, 43, 226, 0.5);
        }
        
        .dark-theme {
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
        }
        
        .light-theme {
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
        }
        
        .amoled-theme {
          background: linear-gradient(135deg, #000000 0%, #212121 100%);
        }
        
        .blue-theme {
          background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
        }
        
        .theme-item span {
          font-size: 12px;
          color: #aaa;
        }
        
        .theme-item.active span {
          color: #fff;
          font-weight: 600;
        }
        
        .benefits-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }
        
        .benefit-item {
          background: #3d3d5c;
          border-radius: 12px;
          padding: 20px;
          text-align: center;
          transition: all 0.3s;
        }
        
        .benefit-item:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
        }
        
        .benefit-icon {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 15px;
          font-size: 24px;
        }
        
        .benefit-icon.priority {
          background: linear-gradient(135deg, #00cc99, #00b386);
        }
        
        .benefit-icon.storage {
          background: linear-gradient(135deg, #8a2be2, #6a1cb9);
        }
        
        .benefit-icon.custom {
          background: linear-gradient(135deg, #ffd700, #ffb700);
        }
        
        .benefit-icon.exclusive {
          background: linear-gradient(135deg, #ff6b6b, #ee5253);
        }
        
        .benefit-item h3 {
          margin: 0 0 10px 0;
          color: #ffd700;
        }
        
        .benefit-item p {
          margin: 0;
          color: #aaa;
          font-size: 14px;
        }
        
        .promo-banner {
          background: linear-gradient(90deg, #ff6b6b, #ee5253);
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        
        .promo-content h3 {
          margin: 0 0 5px 0;
          font-size: 18px;
        }
        
        .promo-content p {
          margin: 0;
          opacity: 0.9;
        }
        
        .promo-badge {
          background: #fff;
          color: #ee5253;
          font-size: 24px;
          font-weight: 800;
          width: 70px;
          height: 70px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        
        /* Responsive */
        @media (max-width: 768px) {
          .vip-tabs {
            flex-direction: column;
          }
          
          .account-info, .package-grid, .benefits-grid {
            grid-template-columns: 1fr;
          }
          
          .theme-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .server-card {
            flex-direction: column;
            text-align: center;
          }
          
          .server-icon {
            margin-right: 0;
            margin-bottom: 15px;
          }
          
          .server-stats {
            justify-content: center;
          }
        }
      </style>
    </div>
  `;

  // Add tab switching functionality
  const tabButtons = container.querySelectorAll('.tab-btn');
  const tabPanes = container.querySelectorAll('.tab-pane');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const tabId = button.getAttribute('data-tab');
      
      // Update active tab button
      tabButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      
      // Show active tab pane
      tabPanes.forEach(pane => pane.classList.remove('active'));
      container.querySelector(`#${tabId}-tab`).classList.add('active');
    });
  });
}