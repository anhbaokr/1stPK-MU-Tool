// renderer.js
const loginCard = document.getElementById("loginCard");
const loginForm = document.getElementById("loginForm");
const logoutForm = document.getElementById("logoutForm");
const itemsContainer = document.getElementById("itemsContainer");
const statusLabel = document.getElementById("statusLabel");
const loginBtn = document.getElementById("loginBtn");
const loginSpinner = document.getElementById("loginSpinner");
const logoutBtn = document.getElementById("logoutBtn");

let menuBar = document.getElementById("menuBar");
let itemsList = document.getElementById("itemsList");


let CATEGORIES = [];
let currentCategory = 0;

/* ================= Hàm tập trung xử lý Logout ================= */
async function performLogoutUI(options = {}) {
  const { showToastMsg = true } = options;
  console.log("[APP] performLogoutUI called");

  // Thử gọi logout IPC (nếu được)
  try {
    await window.electronAPI.logout();
  } catch (err) {
    console.warn("[APP] logout IPC failed:", err);
  }

  // KHÔI PHỤC LẠI GIAO DIỆN VỀ TRẠNG THÁI BAN ĐẦU
  try {
    // 1. Xoá VIP content nếu có
    const vipContent = document.getElementById("vipContent");
    if (vipContent) vipContent.remove();
    
    // 2. Hiển thị lại inventoryTitle và itemsList nếu đang bị ẩn
    const title = document.getElementById("inventoryTitle");
    const itemsList = document.getElementById("itemsList");
    const container = document.getElementById("itemsContainer");
    
    if (title) title.style.display = "";
    if (itemsList) {
      itemsList.style.display = "";
      itemsList.innerHTML = "";
    } else {
      // Nếu itemsList bị xóa thì tạo lại
      const newItemsList = document.createElement("div");
      newItemsList.id = "itemsList";
      container.appendChild(newItemsList);
    }
    
    // 3. Khôi phục menuBar về trạng thái categories
    const menuBar = document.getElementById("menuBar");
    if (menuBar) {
      menuBar.innerHTML = "";
      // Xây dựng lại menu rỗng (sẽ được build đầy đủ khi login)
      buildMenu();
    }
  } catch (e) {
    console.warn("[DEBUG] Khôi phục giao diện thất bại:", e);
  }

  // Đảm bảo tồn tại inventoryTitle và itemsList (nếu đã bị xóa bởi code cũ)
  try {
    const container = document.getElementById("itemsContainer");
    if (container) {
      if (!document.getElementById("inventoryTitle")) {
        const titleEl = document.createElement("h3");
        titleEl.id = "inventoryTitle";
        titleEl.textContent = "Kho Đồ Của Bạn";
        container.appendChild(titleEl);
      }
      if (!document.getElementById("itemsList")) {
        const listEl = document.createElement("div");
        listEl.id = "itemsList";
        container.appendChild(listEl);
      }
    }
  } catch (e) {
    console.warn("[DEBUG] ensure inventory elements:", e);
  }

  console.log("[DEBUG] Đóng tất cả popup khi logout");

  // 🔥 Xử lý riêng cho itemModal
  try {
    if (typeof hideItemModal === "function") {
      hideItemModal();
      console.log("[DEBUG] hideItemModal() called");
    } else {
      const itemModal = document.getElementById("itemModal");
      if (itemModal) {
        itemModal.remove();
        console.log("[DEBUG] itemModal removed khỏi DOM");
      }
    }
  } catch (e) {
    console.warn("[DEBUG] lỗi khi đóng itemModal:", e);
  }

  // 🔥 Các modal khác
  ["registerModal", "accountModal"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove("show");
      el.classList.add("hide");
      el.style.display = "none";
      console.log(`[DEBUG] ${id} hidden`);
    }
  });

  // 🟡 Thêm đoạn debug popup còn sót lại
  console.log("[DEBUG] Liệt kê tất cả popup còn tồn tại:");
  document.querySelectorAll(".modal, #itemModal, #registerModal, #accountModal")
    .forEach(el => {
      const style = window.getComputedStyle(el);
      console.log(" -", el.id || el.className, "display:", style.display, "classList:", [...el.classList]);
    });

  // Reset UI chính
loginCard.classList.remove("compact");
loginForm.style.display = "block";
logoutForm.style.display = "none";
itemsContainer.style.display = "none";

// Reset biến toàn cục
CATEGORIES = [];
currentCategory = 0;

// Xóa nội dung cũ
if (menuBar) menuBar.innerHTML = "";
if (itemsList) itemsList.innerHTML = "";

// Xây dựng lại menu (sẽ được gọi lại khi login thành công)
buildMenu();

  // Xoá menu và status
  try {
    menuBar = document.getElementById("menuBar") || menuBar;
    if (menuBar) menuBar.innerHTML = "";
  } catch (e) {
    console.warn("[DEBUG] clear menuBar:", e);
  }

  statusLabel.textContent = "";

  const accBtn = document.getElementById("showAccountBtn");
  if (accBtn) accBtn.remove();

  const u = document.getElementById("username");
  const p = document.getElementById("password");
  if (u) u.value = "";
  if (p) p.value = "";

  const base = document.getElementById("baseUrl");
  if (base) base.focus();

  // Thông báo toast
  if (showToastMsg) {
    try {
      showToast("🔒 Phiên làm việc đã hết hạn. Vui lòng nhập lại key.");
    } catch (e) {
      console.warn("[DEBUG] lỗi showToast:", e);
    }
  }

  console.log("[APP] UI reset to login");
}

/* ================= Modal Account Info với chức năng tạo nhân vật ================= */
const accModal = document.createElement("div");
accModal.id = "accountModal";
accModal.style.cssText = `
  display: none;
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  background: rgba(0,0,0,0.7);
  z-index: 2000;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(5px);
`;
accModal.innerHTML = `
  <div class="popup-content" style="
    background: #1a1a2e;
    color: #fff;
    padding: 25px;
    border-radius: 16px;
    width: 90%;
    max-width: 500px;
    max-height: 90%;
    overflow: auto;
    position: relative;
    box-shadow: 0 20px 40px rgba(0,0,0,0.4);
    border: 1px solid rgba(255,255,255,0.1);">
    <button id="accountModalClose" 
            style="position:absolute;top:12px;right:12px;
                   background:transparent;color:#aaa;border:none;
                   font-size:20px;cursor:pointer;width:30px;height:30px;
                   border-radius:50%;display:flex;align-items:center;justify-content:center;">
      ✖
    </button>
    <h2 style="margin:0 0 15px 0;font-size:20px;color:#ffd700;text-align:center;">
      Thông tin tài khoản
    </h2>
    <div id="accountInfoBox" style="line-height:1.8;font-size:15px;margin-bottom:20px;"></div>
    
    <!-- PHẦN TẠO NHÂN VẬT -->
    <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 20px;">
      <h3 style="color: #ffd700; margin-bottom: 15px; text-align: center;">Tạo nhân vật mới</h3>
      
      <div style="background: rgba(255, 243, 205, 0.15);
                  color: #ffd700;
                  border: 1px solid rgba(255, 234, 186, 0.3);
                  border-radius: 10px;
                  padding: 12px;
                  margin-bottom: 15px;
                  font-size: 13px;
                  line-height: 1.4;">
        <span style="font-size: 16px; margin-right: 8px;">⚠️</span>
        Khuyến cáo: Tạo nhân vật trong game để tránh lỗi
      </div>
      
      <form id="createCharFormInAccount">
        <div style="margin: 12px 0;">
          <label style="display: block; margin-bottom: 6px; color: #4fc3f7; font-weight: 500;">Tên nhân vật</label>
          <input id="charNameInputAccount" type="text" maxlength="10" 
                 style="width: 100%;
                        padding: 10px 12px;
                        border-radius: 8px;
                        border: 1px solid rgba(255,255,255,0.2);
                        background: rgba(0,0,0,0.3);
                        color: #fff;
                        font-size: 14px;"/>
        </div>
        <div style="margin: 12px 0;">
          <label style="display: block; margin-bottom: 6px; color: #4fc3f7; font-weight: 500;">Chọn Class</label>
          <select id="charClassInputAccount" 
                  style="width: 100%;
                         padding: 10px 12px;
                         border-radius: 8px;
                         border: 1px solid rgba(255,255,255,0.2);
                         background: rgba(0,0,0,0.3);
                         color: #fff;
                         font-size: 14px;">
            <optgroup label="Dark Wizard">
              <option value="0">Dark Wizard</option>
              <option value="1">Soul Master</option>
              <option value="2">Grand Master</option>
              <option value="3">Grand Master JPN</option>
            </optgroup>
            <optgroup label="Dark Knight">
              <option value="16">Dark Knight</option>
              <option value="17">Blade Knight</option>
              <option value="18">Blade Master</option>
              <option value="19">Blade Master JPN</option>
            </optgroup>
            <optgroup label="Elf">
              <option value="32">Elf</option>
              <option value="33">Muse Elf</option>
              <option value="34">High Elf</option>
              <option value="35">High Elf JPN</option>
            </optgroup>
            <optgroup label="Magic Gladiator">
              <option value="48">Magic Gladiator</option>
              <option value="49">Duel Master</option>
              <option value="50">Duel Master JPN</option>
            </optgroup>
            <optgroup label="Dark Lord">
              <option value="64">Dark Lord</option>
              <option value="65">Lord Emperor</option>
              <option value="66">Lord Emperor JPN</option>
            </optgroup>
            <optgroup label="Summoner">
              <option value="80">Summoner</option>
              <option value="81">Bloody Summoner</option>
              <option value="82">Dimension Master</option>
              <option value="83">Dimension Master JPN</option>
            </optgroup>
            <optgroup label="Rage Fighter">
              <option value="96">Rage Fighter</option>
              <option value="97">Fist Master</option>
              <option value="98">Fist Master JPN</option>
            </optgroup>
          </select>
        </div>
        <button type="submit" class="mvcore-button-style" style="width: 100%; padding: 12px; font-size: 14px;">
          <i class="fa-solid fa-plus"></i> Tạo nhân vật
        </button>
      </form>
      <div id="charMsgAccount" style="margin-top: 12px; padding: 10px; border-radius: 6px; text-align: center; min-height: 18px; font-size: 13px;"></div>
    </div>
  </div>
`;
document.body.appendChild(accModal);

function showAccountModal(info) {
  const box = document.getElementById("accountInfoBox");
  box.innerHTML = `
    <div><strong>Username:</strong> ${info.username}</div>
    <div><strong>Credits:</strong> ${info.credits}</div>
    <div><strong>Gold Credits:</strong> ${info.goldCredits}</div>
    <div><strong>wCoins:</strong> ${info.wCoins}</div>
    <div><strong>Vault Zen:</strong> ${info.vaultZen}</div>
    ${info.characters ? `<div><strong>Nhân vật:</strong> ${info.characters.join(', ')}</div>` : ''}
  `;
  accModal.style.display = "flex";
  accModal.classList.remove("hide");
  accModal.classList.add("show");
}

function hideAccountModal() {
  accModal.classList.remove("show");
  accModal.classList.add("hide");
  setTimeout(() => { accModal.style.display = "none"; }, 200);
}

accModal.addEventListener("click", (e) => {
  if (e.target === accModal) hideAccountModal();
});
document.getElementById("accountModalClose").addEventListener("click", hideAccountModal);

// Xử lý form tạo nhân vật trong account modal
document.getElementById("createCharFormInAccount").onsubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById("charNameInputAccount").value.trim();
  const cls = parseInt(document.getElementById("charClassInputAccount").value);
  const msg = document.getElementById("charMsgAccount");

  // Validate tên
  if (!/^[a-zA-Z0-9]{3,10}$/.test(name)) {
    msg.style.cssText = `
      color: #F56565;
      background: rgba(245, 101, 101, 0.1);
      border: 1px solid rgba(245, 101, 101, 0.3);
    `;
    msg.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> Tên chỉ cho phép chữ/số, dài 3-10 ký tự.`;
    return;
  }

  msg.style.cssText = `
    color: #ddd;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
  `;
  msg.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Đang tạo...`;

  const account = document.getElementById("username").value.trim();

  const res = await window.electronAPI.createCharacter({
    account,
    charName: name,
    charClass: cls
  });

  if (res.success) {
    msg.style.cssText = `
      color: #48BB78;
      background: rgba(72, 187, 120, 0.1);
      border: 1px solid rgba(72, 187, 120, 0.3);
    `;
    msg.innerHTML = `<i class="fa-solid fa-circle-check"></i> Tạo nhân vật thành công!`;
    
    // Reset form
    document.getElementById("charNameInputAccount").value = "";
    
    // Cập nhật lại thông tin tài khoản
    const accRes = await window.electronAPI.getAccountInfo();
    if (accRes.success) {
      showAccountModal(accRes.info);
    }
  } else {
    msg.style.cssText = `
      color: #F56565;
      background: rgba(245, 101, 101, 0.1);
      border: 1px solid rgba(245, 101, 101, 0.3);
    `;
    msg.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> ${res.message}`;
  }
};

/* ================= Thêm CSS animation popup + thông báo ================= */
// Trong phần style, thêm vào cuối:
const style = document.createElement("style");
style.textContent = `
  @keyframes fadeInPopup {
    from { opacity:0; transform:scale(0.95) translateY(10px); }
    to   { opacity:1; transform:scale(1) translateY(0); }
  }
  @keyframes fadeOutPopup {
    from { opacity:1; transform:scale(1) translateY(0); }
    to   { opacity:0; transform:scale(0.95) translateY(10px); }
  }
  #registerModal.show .popup-content,
  #itemModal.show #itemModalContent,
  #accountModal.show .popup-content {
    animation: fadeInPopup 0.3s ease-out;
  }
  #registerModal.hide .popup-content,
  #itemModal.hide #itemModalContent,
  #accountModal.hide .popup-content {
    animation: fadeOutPopup 0.2s ease-in;
  }
  #regMsg.success {
    background: rgba(72, 187, 120, 0.15);
    color: #48BB78;
    padding: 10px;
    border-radius: 8px;
    border: 1px solid rgba(72, 187, 120, 0.3);
  }
  #regMsg.error {
    background: rgba(245, 101, 101, 0.15);
    color: #F56565;
    padding: 10px;
    border-radius: 8px;
    border: 1px solid rgba(245, 101, 101, 0.3);
  }
  .mvcore-button-style {
    background: var(--primary);
    color: white;
    border: none;
    padding: 10px 16px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
    transition: var(--transition);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }
  .mvcore-button-style:hover {
    background: var(--primary-dark);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(85, 99, 222, 0.3);
  }
  .mvcore-button-style:active {
    transform: translateY(0);
  }

  /* THÊM CSS CHO VIP BUTTON */
  #vipSettingBtn {
    background: linear-gradient(45deg, #ff6b6b, #ee5a24);
    margin: 0 10px;
    padding: 8px 15px;
  }

  #vipSettingBtn:hover {
    background: linear-gradient(45deg, #ff5252, #d63031);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
  }
`;
document.head.appendChild(style);

/* ================= Modal (popup) Item ================= */
const modal = document.createElement("div");
modal.id = "itemModal";
modal.style.cssText = `
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.7);
  z-index: 1000;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(5px);
`;
modal.innerHTML = `
  <div id="itemModalContent" class="popup-content"
       style="background: #1a1a2e;
              color: #fff;
              padding: 25px;
              border-radius: 16px;
              width: 90%;
              max-width: 550px;
              max-height: 90%;
              overflow: auto;
              position: relative;
              box-shadow: 0 20px 40px rgba(0,0,0,0.4);
              border: 1px solid rgba(255,255,255,0.1);">
    <button id="itemModalClose" 
            style="position: absolute;
                   top: 12px;
                   right: 12px;
                   background: transparent;
                   color: #aaa;
                   border: none;
                   font-size: 20px;
                   cursor: pointer;
                   width: 30px;
                   height: 30px;
                   border-radius: 50%;
                   display: flex;
                   align-items: center;
                   justify-content: center;
                   transition: var(--transition);">✖</button>
    <div id="itemDetailContainer" style="font-size: 15px; line-height: 1.6;"></div>
  </div>
`;
document.body.appendChild(modal);

function showItemModal() {
  modal.style.display = "flex";
  modal.classList.remove("hide");
  modal.classList.add("show");
}

function hideItemModal() {
  modal.classList.remove("show");
  modal.classList.add("hide");
  setTimeout(() => { modal.style.display = "none"; }, 200);
}

modal.addEventListener("click", (e) => { 
  if (e.target === modal) hideItemModal(); 
});

document.getElementById("itemModalClose").addEventListener("click", hideItemModal);
document.getElementById("itemModalClose").addEventListener("mouseover", function() {
  this.style.background = "rgba(255,255,255,0.1)";
});
document.getElementById("itemModalClose").addEventListener("mouseout", function() {
  this.style.background = "transparent";
});

/* ================= Menu ================= */
function buildMenu() {
  // refresh refs (trong trường hợp DOM đã thay đổi)
  menuBar = document.getElementById("menuBar") || menuBar;
  itemsList = document.getElementById("itemsList") || itemsList;
  const container = document.getElementById("itemsContainer");

  if (!menuBar) {
    console.error("❌ buildMenu: menuBar không tồn tại");
    return;
  }

  // Xóa nội dung cũ trước khi xây dựng lại
  menuBar.innerHTML = "";

  // Chỉ xây dựng menu nếu có categories
  if (CATEGORIES && CATEGORIES.length > 0) {
    // Render categories
    CATEGORIES.forEach((name, idx) => {
      const btn = document.createElement("button");
      btn.textContent = name;
      btn.addEventListener("click", () => {
        document.querySelectorAll(".topbar button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentCategory = idx;
        loadItems(idx);
      });
      if (idx === 0) btn.classList.add("active");
      menuBar.appendChild(btn);
    });

    // Tạo nút VIP cố định
    const vipBtn = document.createElement("button");
    vipBtn.id = "vipSettingBtn";
    vipBtn.type = "button";
    vipBtn.textContent = "⚙️ VIP Setting";
    vipBtn.className = "mvcore-button-style";
    vipBtn.style.margin = "0 10px";
    vipBtn.style.padding = "8px 15px";

    vipBtn.addEventListener("click", async () => {
      console.log("🖱️ VIP button clicked");

      // refresh nodes
      itemsList = document.getElementById("itemsList") || itemsList;
      const title = document.getElementById("inventoryTitle");
      let vipContent = document.getElementById("vipContent");

      // Nếu đang ở chế độ "Quay lại"
      if (vipBtn.textContent === "🔙 Quay lại") {
        // Đổi label
        vipBtn.textContent = "⚙️ VIP Setting";

        // Phục hồi menu categories + VIP
        menuBar.innerHTML = "";
        CATEGORIES.forEach((name, idx) => {
          const btn = document.createElement("button");
          btn.textContent = name;
          btn.addEventListener("click", () => {
            document.querySelectorAll(".topbar button").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentCategory = idx;
            loadItems(idx);
          });
          if (idx === 0) btn.classList.add("active");
          menuBar.appendChild(btn);
        });
        menuBar.appendChild(vipBtn);

        // Xóa vipContent nếu có
        if (vipContent) vipContent.remove();

        // Hiện lại title + list (nếu bị ẩn)
        if (title) title.style.display = "";
        if (itemsList) {
          itemsList.style.display = "";
          itemsList.innerHTML = ""; // clear cũ
        } else {
          // nếu itemsList bị xóa trước đó thì tạo mới
          itemsList = document.createElement("div");
          itemsList.id = "itemsList";
          container.appendChild(itemsList);
        }

        // Reload items
        loadItems(currentCategory);

      } else {
        // Vào VIP: đổi label, chỉ giữ nút Quay lại ở menu
        vipBtn.textContent = "🔙 Quay lại";
        menuBar.innerHTML = "";
        menuBar.appendChild(vipBtn);

        // Ẩn title + items list (không xóa)
        if (title) title.style.display = "none";
        if (itemsList) itemsList.style.display = "none";

        // Tạo vipContent nếu chưa có, append ngay trong container (sau menuBar)
        if (!vipContent) {
          vipContent = document.createElement("div");
          vipContent.id = "vipContent";
          vipContent.style.padding = "20px";
          vipContent.style.minHeight = "400px";
          // ensure VIP sits under menuBar
          container.appendChild(vipContent);
        } else {
          vipContent.style.display = "";
        }

        // Load VIP UI
        vipContent.innerHTML = "⏳ Đang tải cài đặt VIP...";
        try {
          const module = await import("./vipsetting.js");
          if (module && typeof module.renderVipSetting === "function") {
            module.renderVipSetting(vipContent);
          } else {
            vipContent.innerHTML = "❌ Không tìm thấy hàm renderVipSetting";
          }
        } catch (err) {
          vipContent.innerHTML = "❌ Lỗi khi load vipsetting.js";
          console.error(err);
        }
      }
    });

    menuBar.appendChild(vipBtn);
  }
}


/* ================= Render items ================= */
function renderItems(items) {
  itemsList.innerHTML = "";

  items.forEach(item => {
    const div = document.createElement("div");
    div.className = "item-card";
    div.innerHTML = `
  <img src="${item.image || ''}" 
       alt="${item.name || ''}" 
       style="width:80px; height:80px; object-fit:contain; margin-bottom:8px;"
       onerror="this.src='https://via.placeholder.com/80?text=No+Image'"/>
  <strong>${item.name || "Không tên"}</strong>
`;

    div.addEventListener("click", () => handleItemClick(item));
    itemsList.appendChild(div);
  });
}

/* ================= Handle item click ================= */
async function handleItemClick(item) {
  try {
    console.log("[DEBUG] handleItemClick:", item);

    const res = await window.electronAPI.checkKeyValid?.();
    console.log("[DEBUG] checkKeyValid result:", res);

    if (!res || !res.valid) {
      console.log("[DEBUG] Key invalid → logout");
      await performLogoutUI();
      return;
    }

    console.log("[DEBUG] Key valid → mở popup");
    showItemDetail(item);
  } catch (err) {
    console.error("[DEBUG] handleItemClick error:", err);
    await performLogoutUI();
  }
}

async function loadItems(categoryId = 0) {
  itemsList.innerHTML = `
    <div style="color: rgba(255,255,255,0.8); text-align: center; padding: 30px; width: 100%;">
      <div style="margin-bottom: 15px;"><i class="fa-solid fa-spinner fa-spin" style="font-size: 24px;"></i></div>
      <div>Đang tải...</div>
    </div>
  `;
  
  try {
    const { success, items, message } = await window.electronAPI.getItems({ categoryId });
    if (!success) {
      itemsList.innerHTML = `
        <div style="color: #F56565; text-align: center; padding: 20px;">
          <div style="margin-bottom: 10px;"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div>Lỗi tải items: ${message || ""}</div>
        </div>
      `;
      return;
    }
    renderItems(items);
  } catch (e) {
    itemsList.innerHTML = `
      <div style="color: #F56565; text-align: center; padding: 20px;">
        <div style="margin-bottom: 10px;"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div>Lỗi tải items.</div>
      </div>
    `;
  }
}

/* ================= helper: dựng control cho 1 option (Item) ================= */
function renderOptionControl(opt) {
  if (!opt) return "";
  
  const inputStyle = `
    width: 100%;
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid rgba(255,255,255,0.2);
    background: rgba(0,0,0,0.3);
    color: #fff;
    font-size: 14px;
    transition: var(--transition);
  `;
  
  const focusStyle = `
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(85, 99, 222, 0.2);
  `;
  
  if (opt.type === "select") {
    return `
      <div style="margin: 10px 0;">
        <label for="${opt.id}" style="display: block; margin-bottom: 6px; color: #4fc3f7; font-weight: 500;">${opt.label || opt.id}</label>
        <select id="${opt.id}" name="${opt.name || opt.id}" 
                style="${inputStyle}"
                onfocus="this.style.borderColor='var(--primary)'; this.style.boxShadow='0 0 0 3px rgba(85, 99, 222, 0.2)';"
                onblur="this.style.borderColor='rgba(255,255,255,0.2)'; this.style.boxShadow='none';">
          ${(opt.options || []).map(o =>
            `<option value="${o.value}" ${o.selected ? "selected" : ""}>${o.label}</option>`
          ).join("")}
        </select>
      </div>
    `;
  }
  
  if (opt.type === "checkbox") {
    return `
      <div style="margin: 12px 0; display: flex; align-items: center;">
        <input type="checkbox" id="${opt.id}" name="${opt.name || opt.id}" 
               value="${opt.value || "1"}" ${opt.checked ? "checked" : ""}
               style="margin-right: 8px; width: 18px; height: 18px; accent-color: var(--primary);"/>
        <label for="${opt.id}" style="color: #fff; cursor: pointer;">${opt.label || opt.id}</label>
      </div>
    `;
  }
  
  return `
    <div style="margin: 10px 0;">
      <label for="${opt.id}" style="display: block; margin-bottom: 6px; color: #4fc3f7; font-weight: 500;">${opt.label || opt.id}</label>
      <input id="${opt.id}" name="${opt.name || opt.id}" type="text" value="${opt.value || ""}"
             style="${inputStyle}"
             onfocus="this.style.borderColor='var(--primary)'; this.style.boxShadow='0 0 0 3px rgba(85, 99, 222, 0.2)';"
             onblur="this.style.borderColor='rgba(255,255,255,0.2)'; this.style.boxShadow='none';"/>
    </div>
  `;
}

/* ================= helper: gom nhóm option (Item) ================= */
function groupAndRenderOptions(optionsArr = []) {
  if (!optionsArr.length) return "";
  
  const groups = {
    "Level & Item Option": [], 
    "Luck/Skill/Ref": [],
    "Excellent": [], 
    "Sockets": [], 
    "Harmony": [], 
    "Others": []
  };
  
  optionsArr.forEach(opt => {
    const id = (opt.id || "").toLowerCase();
    const label = (opt.label || "").toLowerCase();
    
    if (id.includes("level") || id.includes("item_opt") || label.includes("item option")) {
      groups["Level & Item Option"].push(opt);
    } else if (id.includes("luck") || id.includes("skill") || id.includes("ref")) {
      groups["Luck/Skill/Ref"].push(opt);
    } else if (id.match(/^ex\d+/)) {
      groups["Excellent"].push(opt);
    } else if (id.includes("socket")) {
      groups["Sockets"].push(opt);
    } else if (id.includes("harm") || label.includes("harm")) {
      groups["Harmony"].push(opt);
    } else {
      groups["Others"].push(opt);
    }
  });
  
  const order = ["Level & Item Option", "Luck/Skill/Ref", "Excellent", "Harmony", "Sockets", "Others"];
  let html = "";
  
  order.forEach(gr => {
    if (groups[gr].length) {
      html += `<h3 style="color: #ffd700; margin: 20px 0 12px 0; padding-bottom: 6px; border-bottom: 1px solid rgba(255,255,255,0.1);">${gr}</h3>`;
      
      if (gr === "Level & Item Option" || gr === "Excellent") {
        html += `<div style="margin: 12px 0; padding: 15px; border: 1px dashed rgba(255,255,255,0.2); border-radius: 10px; background: rgba(0,0,0,0.2);">`;
        groups[gr].forEach(o => { html += renderOptionControl(o); });
        html += `</div>`;
      } else {
        groups[gr].forEach(o => { html += renderOptionControl(o); });
      }
    }
  });
  
  return html;
}

/* ================= Chi tiết item ================= */
async function showItemDetail(item) {
  console.log("[UI] showItemDetail:", item);
  showItemModal();
  const detailBox = document.getElementById("itemDetailContainer");
  detailBox.innerHTML = `
    <div style="text-align: center; padding: 20px;">
      <i class="fa-solid fa-spinner fa-spin" style="font-size: 24px;"></i>
      <div>⏳ Đang tải chi tiết...</div>
    </div>
  `;

  try {
    const result = await window.electronAPI.getItemDetail({ id: item.id });
    if (!result.success) {
      detailBox.innerHTML = `<div style="color:red; text-align:center; padding:20px;">${result.message || "Không lấy được chi tiết"}</div>`;
      return;
    }

    const d = result.item;
    let html = `
      <h2 style="margin-bottom: 15px; text-align: center; color: #ffd700;">
        ${d.name || item.name || "Không tên"}
      </h2>
      <div style="text-align: center; margin-bottom: 15px;">
        <img src="${d.image || item.image || ""}" style="max-width: 120px;"/>
      </div>

      ${groupAndRenderOptions(d.options || [])}

      <div style="margin: 20px 0; text-align: center;">
        <input id="buyCodeInput" type="text" value="1stPK-MU"
          style="padding:10px; border-radius:8px; width:100%; text-align:center; background:rgba(0,0,0,0.3); color:#fff;"
        />
      </div>

      <div style="margin:20px 0; text-align:center; display:flex; justify-content:center; gap:10px;">
        <button id="btnBuyVip" class="mvcore-button-style" name="1stPK-MU">
          <i class="fa-solid fa-coins"></i> Mua Free (Gold Credits)
        </button>
        <button id="btnBuyCred" class="mvcore-button-style" name="1stPK-MU">
          <i class="fa-solid fa-gem"></i> Mua Free (Credits)
        </button>
      </div>

      <div id="buyMsg" style="margin-top: 10px; text-align: center;"></div>
    `;

    detailBox.innerHTML = html;

    const codeEl = document.getElementById("buyCodeInput");
    const msgBox = document.getElementById("buyMsg");
    const btnVip = document.getElementById("btnBuyVip");
    const btnCred = document.getElementById("btnBuyCred");

    async function handleBuy(method) {
  msgBox.textContent = "";
  const code = codeEl.value.trim();

  if (code !== "1stPK-MU") {
    msgBox.style.cssText = `color: #F56565; background: rgba(245, 101, 101, 0.1); border: 1px solid rgba(245, 101, 101, 0.3);`;
    msgBox.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> Bạn phải nhập đúng mã '1stPK-MU' mới mua được!`;
    return;
  }

  // ✅ Thu thập form data
  const formData = {};
  (d.options || []).forEach(opt => {
    const el = document.getElementById(opt.id);
    if (!el) return;

    if (opt.type === "select") {
      formData[opt.name || opt.id] = el.value;
    } else if (opt.type === "checkbox") {
      if (el.checked) {
        // dùng đúng value gốc (ex1=1, ex2=2, ..., luck=1, skill=1, ...)
        formData[opt.name || opt.id] = el.value || "1";
      } else {
        // server yêu cầu có mặt với giá trị 0 nếu không chọn
        formData[opt.name || opt.id] = "0";
      }
    } else {
      formData[opt.name || opt.id] = el.value;
    }
  });

  // thêm hidden bắt buộc
  formData["1stPK-MU"] = "1";
  formData.buy_item = d.name || item.name;

  const detailUrl = d.postUrl;

  btnVip.disabled = true;
  btnCred.disabled = true;
  msgBox.style.cssText = `color: #ddd; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);`;
  msgBox.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...`;

  try {
    const res = await window.electronAPI.buyItem({
      id: item.id,
      postUrl: detailUrl,
      data: formData,
      method
    });

    if (res.success) {
      msgBox.style.cssText = `color: #48BB78; background: rgba(72, 187, 120, 0.1); border: 1px solid rgba(72, 187, 120, 0.3);`;
      msgBox.innerHTML = `<i class="fa-solid fa-circle-check"></i> Mua thành công! Item đã được thêm vào kho.`;
    } else {
      let isWarning = /max is|warehouse seems to be full/i.test(res.message);
      if (isWarning) {
        msgBox.style.cssText = `color: #FFD700; background: rgba(255, 215, 0, 0.1); border: 1px solid rgba(255, 215, 0, 0.3);`;
        msgBox.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${res.message}`;
      } else if (/create character/i.test(res.message)) {
        hideItemModal();
        const accRes = await window.electronAPI.getAccountInfo();
        if (accRes.success) {
          showAccountModal(accRes.info);
          setTimeout(() => {
            document.getElementById('charNameInputAccount')?.focus();
          }, 300);
        }
      } else {
        msgBox.style.cssText = `color: #F56565; background: rgba(245, 101, 101, 0.1); border: 1px solid rgba(245, 101, 101, 0.3);`;
        msgBox.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> ${res.message || "Mua thất bại"}`;
      }
    }
  } catch (err) {
    msgBox.style.cssText = `color: #F56565; background: rgba(245, 101, 101, 0.1); border: 1px solid rgba(245, 101, 101, 0.3);`;
    msgBox.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> Lỗi khi mua item`;
  } finally {
    btnVip.disabled = false;
    btnCred.disabled = false;
  }
}


    btnVip.addEventListener("click", () => handleBuy('vip'));
    btnCred.addEventListener("click", () => handleBuy('cred'));

  } catch (err) {
    detailBox.innerHTML = `<div style="color:red; text-align:center; padding:20px;">Lỗi load chi tiết.</div>`;
  }
}

/* ================= helper: dựng field cho form đăng ký ================= */
function renderRegisterField(field) {
  const inputStyle = `
    width: 100%;
    padding: 12px 14px;
    border-radius: 8px;
    border: 1px solid rgba(255,255,255,0.2);
    background: rgba(0,0,0,0.3);
    color: #fff;
    font-size: 15px;
    transition: var(--transition);
  `;
  
  const focusStyle = `
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(85, 99, 222, 0.2);
  `;
  
  if (field.type === "select") {
    return `
      <div style="margin: 12px 0;">
        <label style="display: block; margin-bottom: 6px; color: #4fc3f7; font-weight: 500;">${field.label}</label>
        <select id="${field.id}" name="${field.name}" 
                style="${inputStyle}"
                onfocus="this.style.borderColor='var(--primary)'; this.style.boxShadow='0 0 0 3px rgba(85, 99, 222, 0.2)';"
                onblur="this.style.borderColor='rgba(255,255,255,0.2)'; this.style.boxShadow='none';">
          ${(field.options||[]).map(o => 
            `<option value="${o.value}" ${o.selected ? "selected":""}>${o.label}</option>`
          ).join("")}
        </select>
      </div>`;
  }
  
  if (field.type === "checkbox") {
    return `
      <div style="margin: 12px 0; display: flex; align-items: center;">
        <input type="checkbox" id="${field.id}" name="${field.name}" value="${field.value ?? 1}"
               style="margin-right: 8px; width: 18px; height: 18px; accent-color: var(--primary);"/>
        <label for="${field.id}" style="color: #fff; cursor: pointer;">${field.label}</label>
      </div>`;
  }
  
  if (field.inputType === "hidden") {
    return `<input id="${field.id}" name="${field.name}" type="hidden" value="${field.value ?? ""}"/>`;
  }
  
  return `
    <div style="margin: 12px 0;">
      <label style="display: block; margin-bottom: 6px; color: #4fc3f7; font-weight: 500;">${field.label}</label>
      <input id="${field.id}" name="${field.name}" type="${field.inputType || "text"}" value="${field.value ?? ""}" 
             style="${inputStyle}"
             onfocus="this.style.borderColor='var(--primary)'; this.style.boxShadow='0 0 0 3px rgba(85, 99, 222, 0.2)';"
             onblur="this.style.borderColor='rgba(255,255,255,0.2)'; this.style.boxShadow='none';"/>
    </div>`;
}

/* ================= Popup Đăng ký ================= */
let LAST_REG_FIELDS = null;
let LAST_REG_HIDDEN = {};

const regModal = document.createElement("div");
regModal.id = "registerModal";
regModal.style.cssText = `
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.65);
  z-index: 2000;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(5px);
`;
regModal.innerHTML = `
  <div class="popup-content"
       style="background: #1a1a2e;
              color: #fff;
              padding: 25px;
              border-radius: 16px;
              width: 90%;
              max-width: 450px;
              max-height: 95%;
              overflow: auto;
              position: relative;
              border: 1px solid rgba(255,255,255,0.1);
              box-shadow: 0 20px 40px rgba(0,0,0,0.4);">
    <button id="regModalClose" 
            style="position: absolute;
                   top: 12px;
                   right: 12px;
                   background: transparent;
                   color: #aaa;
                   border: none;
                   font-size: 20px;
                   cursor: pointer;
                   width: 30px;
                   height: 30px;
                   border-radius: 50%;
                   display: flex;
                   align-items: center;
                   justify-content: center;
                   transition: var(--transition);">✖</button>
    <h2 style="margin: 0 0 20px 0;
               text-align: center;
               color: #ffd700;
               font-size: 22px;
               font-weight: 700;
               border-bottom: 2px solid rgba(255,255,255,0.1);
               padding-bottom: 12px;">
      Đăng ký tài khoản
    </h2>
    <form id="registerForm"></form>
    <div id="regMsg" style="margin-top: 15px; padding: 12px; border-radius: 8px; text-align: center; min-height: 20px;"></div>
    <div style="margin-top: 20px; text-align: center;">
      <a href="#" id="gotoLoginLink" 
         style="color: #4fc3f7; 
                cursor: pointer;
                text-decoration: none;
                font-weight: 500;
                transition: var(--transition);"
         onmouseover="this.style.color='#29B6F6';"
         onmouseout="this.style.color='#4fc3f7';">Đã có tài khoản? Đăng nhập</a>
    </div>
  </div>
`;
document.body.appendChild(regModal);

function showRegisterForm() {
  regModal.style.display = "flex";
  regModal.classList.remove("hide");
  regModal.classList.add("show");
  const regForm = document.getElementById("registerForm");
  const regMsg  = document.getElementById("regMsg");
  regForm.innerHTML = `
    <div style="text-align: center; padding: 20px;">
      <div style="margin-bottom: 15px;"><i class="fa-solid fa-spinner fa-spin" style="font-size: 24px;"></i></div>
      <div>⏳ Đang tải form...</div>
    </div>
  `;
  regMsg.textContent = "";
  regMsg.className = "";
  LAST_REG_FIELDS = null; 
  LAST_REG_HIDDEN = {};

  document.getElementById("regModalClose").onclick = hideRegModal;
  document.getElementById("regModalClose").addEventListener("mouseover", function() {
    this.style.background = "rgba(255,255,255,0.1)";
  });
  document.getElementById("regModalClose").addEventListener("mouseout", function() {
    this.style.background = "transparent";
  });
  
  document.getElementById("gotoLoginLink").onclick = (e) => {
    e.preventDefault();
    hideRegModal();
  };

  loadRegisterForm(regForm, regMsg);
}

function hideRegModal() {
  regModal.classList.remove("show");
  regModal.classList.add("hide");
  setTimeout(() => { regModal.style.display = "none"; }, 200);
}

async function loadRegisterForm(regForm, regMsg) {
  try {
    const baseUrl = document.getElementById("baseUrl").value.trim();
    const res = await window.electronAPI.getRegisterForm({ baseUrl });
    
    if (res && res.success && Array.isArray(res.fields) && res.fields.length) {
      LAST_REG_FIELDS = res.fields;
      LAST_REG_HIDDEN = res.hidden || {};
      
      regForm.innerHTML = res.fields.map(f => renderRegisterField(f)).join("");
      
      const submitBtn = document.createElement("button");
      submitBtn.type = "submit";
      submitBtn.textContent = "Đăng ký";
      submitBtn.className = "mvcore-button-style";
      submitBtn.style.cssText = `
        width: 100%;
        padding: 14px;
        margin-top: 10px;
        font-size: 16px;
      `;
      regForm.appendChild(submitBtn);
      
      // Reset thông báo khi người dùng nhập lại
      regForm.querySelectorAll("input, select, textarea").forEach(el => {
        el.addEventListener("input", () => {
          regMsg.textContent = "";
          regMsg.className = "";
        });
      });
      
      regForm.onsubmit = async (e) => {
        e.preventDefault();
        regMsg.textContent = "⏳ Đang gửi...";
        regMsg.className = "";
        
        try {
          const data = {};
          LAST_REG_FIELDS.forEach(f => {
            const el = document.getElementById(f.id);
            if (!el) return;

            let name = f.name;

            // Map field cho đúng Register.php
            if (name === "username") name = "rs_username";
            if (name === "password") name = "rs_password";
            if (name === "repassword") name = "rs_repassword";
            if (name === "email") name = "rs_email";
            if (name === "question") name = "ss_question";
            if (name === "answer") name = "ss_answer";
            if (name === "country") name = "ss_country";
            if (name === "rules") name = "server_rules";

            if (f.type === "checkbox") {
              data[name] = el.checked ? 1 : 0;
            } else {
              data[name] = el.value;
            }
          });

          Object.assign(data, LAST_REG_HIDDEN);
          const resp = await window.electronAPI.register({
            baseUrl, data
          });

          if (resp && resp.success) {
            regMsg.className = "success";
            regMsg.innerHTML = `<i class="fa-solid fa-circle-check"></i> Đăng ký thành công! Tự động quay về đăng nhập...`;
            setTimeout(hideRegModal, 3000);
          } else {
            regMsg.className = "error";
            regMsg.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> ${resp.message || "Đăng ký thất bại"}`;
          }
        } catch (err) {
          regMsg.className = "error";
          regMsg.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> Lỗi khi gửi yêu cầu`;
        }
      };
    } else {
      regForm.innerHTML = `
        <div style="color: #F56565; text-align: center; padding: 20px;">
          <div style="margin-bottom: 10px;"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div>❌ Không tải được form đăng ký</div>
        </div>
      `;
    }
  } catch (err) {
    regForm.innerHTML = `
      <div style="color: #F56565; text-align: center; padding: 20px;">
        <div style="margin-bottom: 10px;"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div>❌ Lỗi tải form đăng ký</div>
      </div>
    `;
  }
}

// ================= VIP Toggle Function =================
function initVipToggle() {
  console.log("🔄 initVipToggle called");
  
  const menuBar = document.getElementById("menuBar");
  if (!menuBar) {
    console.error("❌ menuBar không tồn tại!");
    return;
  }

  // Tránh tạo nhiều lần
  if (document.getElementById("vipSettingBtn")) {
    console.log("ℹ️ VIP button already exists");
    return;
  }

  console.log("✅ Creating VIP button...");
  
  // Tạo nút VIP - đặt trong menuBar
  const vipBtn = document.createElement("button");
  vipBtn.id = "vipSettingBtn";
  vipBtn.type = "button";
  vipBtn.textContent = "⚙️ VIP Setting";
  vipBtn.className = "mvcore-button-style";
  vipBtn.style.margin = "0 10px";
  vipBtn.style.padding = "8px 15px";

  // Thêm nút vào menuBar
  menuBar.appendChild(vipBtn);
  console.log("✅ VIP button added to menuBar");

  // Biến để lưu trữ trạng thái ban đầu
  let originalMenuBarHTML = "";
  let originalItemsListHTML = "";

  // Xử lý click toggle
  vipBtn.addEventListener("click", async () => {
    console.log("🖱️ VIP button clicked");
    
    // Nếu đang ở chế độ VIP (nút hiển thị "Quay lại")
    if (vipBtn.textContent === "🔙 Quay lại") {
      // Khôi phục menu và items ban đầu
      menuBar.innerHTML = originalMenuBarHTML;
      itemsList.innerHTML = originalItemsListHTML;
      
      // Khôi phục nút VIP
      vipBtn.textContent = "⚙️ VIP Setting";
      menuBar.appendChild(vipBtn);
      
      // Gắn lại sự kiện cho các nút menu
      document.querySelectorAll(".topbar button").forEach((btn, idx) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".topbar button").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          currentCategory = idx;
          loadItems(idx);
        });
      });
    } else {
      // Lưu trữ trạng thái ban đầu
      originalMenuBarHTML = menuBar.innerHTML;
      originalItemsListHTML = itemsList.innerHTML;
      
      // Chuyển sang chế độ VIP
      vipBtn.textContent = "🔙 Quay lại";
      
      // Xóa menu và items hiện tại, chỉ giữ nút VIP
      menuBar.innerHTML = '';
      menuBar.appendChild(vipBtn);
      
      // Hiển thị nội dung VIP trong itemsList
      itemsList.innerHTML = `
        <div style="padding: 20px; text-align: center;">
          <div style="margin-bottom: 15px; font-size: 18px; color: #ffd700;">
            ⚙️ Cài đặt VIP
          </div>
          <div id="vipContent">⏳ Đang tải cài đặt VIP...</div>
        </div>
      `;

      // Load module VIP
      try {
        const module = await import("./vipsetting.js");
        if (module && typeof module.renderVipSetting === "function") {
          module.renderVipSetting(document.getElementById("vipContent"));
        } else {
          document.getElementById("vipContent").innerHTML = "❌ Không tìm thấy hàm renderVipSetting";
        }
      } catch (err) {
        document.getElementById("vipContent").innerHTML = "❌ Lỗi khi load vipsetting.js";
        console.error(err);
      }
    }
  });
}

// ================= LOGIN / LOGOUT =================
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginBtn.disabled = true;
  loginSpinner.style.display = "inline-block";
  
  try {
    const result = await window.electronAPI.login({
      baseUrl: document.getElementById("baseUrl").value.trim(),
      username: document.getElementById("username").value.trim(),
      password: document.getElementById("password").value.trim(),
    });
    
    if (result.success) {
      statusLabel.textContent = "✅ Login thành công!";
      statusLabel.style.color = "var(--success)";
      loginCard.classList.add("compact");
      loginForm.style.display = "none";
      logoutForm.style.display = "block";
      itemsContainer.style.display = "block";

      // 👉 tạo nút Thông tin tài khoản nếu chưa có
      if (!document.getElementById("showAccountBtn")) {
        const accBtn = document.createElement("button");
        accBtn.id = "showAccountBtn";
        accBtn.type = "button";
        accBtn.textContent = "Thông tin tài khoản";
        accBtn.className = "mvcore-button-style";
        accBtn.style.marginTop = "10px";
        logoutForm.appendChild(accBtn);

        accBtn.addEventListener("click", async () => {
          const res = await window.electronAPI.getAccountInfo();
          if (res.success) {
            showAccountModal(res.info);
          } else {
            alert("❌ Không lấy được thông tin tài khoản");
          }
        });
      }
	  
      CATEGORIES = await window.electronAPI.getCategories();
      
      // Xây dựng lại menu và load items
      buildMenu();
      currentCategory = 0;
      await loadItems(0);
    } else {
      statusLabel.textContent = "❌ " + (result.message || "Login thất bại");
      statusLabel.style.color = "var(--error)";
    }
  } finally {
    loginBtn.disabled = false;
    loginSpinner.style.display = "none";
  }
});
// ======= THÊM LABEL ĐĂNG KÝ Ở ĐÂY =======
const registerLabel = document.createElement("div");
registerLabel.style.cssText = `
  text-align: center;
  margin: 15px 0;
  padding: 10px;
  color: #4fc3f7;
  font-size: 14px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  border-radius: 6px;
  background: rgba(79, 195, 247, 0.1);
`;

registerLabel.textContent = "Đăng ký? nếu chưa có tài khoản";

registerLabel.addEventListener('mouseover', () => {
  registerLabel.style.background = 'rgba(79, 195, 247, 0.2)';
  registerLabel.style.color = '#29B6F6';
});

registerLabel.addEventListener('mouseout', () => {
  registerLabel.style.background = 'rgba(79, 195, 247, 0.1)';
  registerLabel.style.color = '#4fc3f7';
});

registerLabel.addEventListener('click', showRegisterForm);

loginForm.appendChild(registerLabel);
// ======= KẾT THÚC THÊM LABEL ĐĂNG KÝ =======

logoutBtn.addEventListener("click", async () => {
  // Sử dụng performLogoutUI để reset sạch layout (và gọi IPC logout)
  await performLogoutUI({ showToastMsg: false });
});

  loginForm.style.display = "block";
  logoutForm.style.display = "none";
  itemsContainer.style.display = "none";
  itemsList.innerHTML = "";
  menuBar.innerHTML = "";
  statusLabel.textContent = "";

  // 👉 Xoá nút "Thông tin tài khoản" khi logout
  const accBtn = document.getElementById("showAccountBtn");
  if (accBtn) {
    accBtn.remove();
  }
  // đóng popup nếu đang mở
  if (accModal) accModal.style.display = "none";


/* ==================== Lắng nghe IPC Update ==================== */

// Tạo popup cố định thay cho toast
const updateModal = document.createElement("div");
updateModal.id = "updateModal";
updateModal.style.cssText = `
  display: none;
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  background: rgba(0,0,0,0.65);
  z-index: 3000;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(5px);
`;
updateModal.innerHTML = `
  <div style="background:#1a1a2e;color:#fff;padding:25px;border-radius:16px;
              width:90%;max-width:420px;box-shadow:0 20px 40px rgba(0,0,0,0.4);
              text-align:center;">
    <h2 style="margin-bottom:15px;color:#ffd700;">Cập nhật phần mềm</h2>
    
    <div id="updateStatus" style="margin-bottom:15px;">Đang kiểm tra...</div>

    <!-- thanh progress -->
    <div style="width:100%;background:rgba(255,255,255,0.1);border-radius:8px;overflow:hidden;
                height:20px;margin-bottom:10px;display:none;" id="progressBarWrapper">
      <div id="progressBar" style="height:100%;width:0%;background:linear-gradient(90deg,#4fc3f7,#3f51b5);"></div>
    </div>
    <div id="progressText" style="font-size:13px;color:#aaa;margin-bottom:20px;"></div>

    <button id="confirmUpdateBtn" class="mvcore-button-style" style="display:none;">
      ✅ Xác nhận cập nhật
    </button>
  </div>
`;
document.body.appendChild(updateModal);

function showUpdateModal() {
  updateModal.style.display = "flex";
}
function hideUpdateModal() {
  updateModal.style.display = "none";
}

window.electronAPI.onUpdateMessage((msg) => {
  showUpdateModal();
  const status = document.getElementById("updateStatus");
  const progressBar = document.getElementById("progressBar");
  const progressWrap = document.getElementById("progressBarWrapper");
  const progressText = document.getElementById("progressText");

  // Nếu là dòng tiến trình tải có %
  if (msg.includes("Đang tải:")) {
    const match = msg.match(/(\d+)% \((\d+)\/(\d+)\)/);
    if (match) {
      const percent = parseInt(match[1], 10);
      const transferred = (parseInt(match[2], 10) / (1024*1024)).toFixed(2);
      const total = (parseInt(match[3], 10) / (1024*1024)).toFixed(2);

      progressWrap.style.display = "block";
      progressBar.style.width = percent + "%";
      progressText.innerText = `${percent}% (${transferred} MB / ${total} MB)`;
      status.innerText = "⬇️ Đang tải bản cập nhật...";
    }
  } 
  else if (msg.includes("Bạn đang dùng bản mới nhất")) {
    status.innerText = msg;
    progressWrap.style.display = "none";
    progressText.innerText = "";
    setTimeout(() => hideUpdateModal(), 2000);
  }
  else {
    status.innerText = msg;
  }
});

// Khi update đã tải xong
window.electronAPI.onUpdateReady((msg) => {
  showUpdateModal();
  document.getElementById("updateStatus").innerText = msg;
  document.getElementById("progressBarWrapper").style.display = "none";
  document.getElementById("progressText").innerText = "";

  const btn = document.getElementById("confirmUpdateBtn");
  btn.style.display = "inline-block";
  btn.onclick = () => {
    window.electronAPI.doUpdate();
  };
});

// Helper function để hiển thị toast thông báo
function showToast(message, duration = 3000) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 400);
  }, duration);
}

/* ==================== Lượt truy cập (Counter + MID + IP + Connect + Logout) ==================== */
const API_URL = "https://script.google.com/macros/s/AKfycby-pDPmeYVsFFRS_n_2KvXUHObCzdqwXYfWd44vnXxLp7-KnpuVVJdHVT05c7O2V1ku/exec";

// Lấy IP công cộng
async function getPublicIP() {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    return data.ip;
  } catch (err) {
    console.error("Error getPublicIP:", err);
    return "unknown";
  }
}

// POST lên server
async function postToAPI(payload) {
  try {
    const res = await fetch(API_URL, { 
      method: "POST", 
      body: JSON.stringify(payload),
      headers: { "Content-Type": "application/json" }
    });
    return await res.json();
  } catch (err) {
    console.error("Error postToAPI:", err);
    return null;
  }
}

// Cộng +1 lượt khi mở app
async function increaseCounter() {
  const mid = await window.electronAPI.getMachineId();
  const ip = await getPublicIP();

  const data = await postToAPI({ mid, ip, action: "open" });
  if (!data) return;

  console.log("Đã cộng lượt:", data.total, "MID:", data.mid, "IP:", data.ip, "Connect:", data.connect);

  document.getElementById("counterDisplay").textContent = data.total;
  document.getElementById("midDisplay").textContent = data.mid;
  document.getElementById("ipDisplay").textContent = data.ip;
  document.getElementById("connectDisplay").textContent = data.connect;
}

// Gửi logout trước khi tắt app
async function sendLogout() {
  const mid = await window.electronAPI.getMachineId();
  const ip = await getPublicIP();

  const data = await postToAPI({ mid, ip, action: "logout" });
  console.log("Logout gửi xong:", data);
}

// Chỉ lấy tổng số lượt (không cộng thêm)
async function getCounter() {
  const data = await postToAPI({});
  if (!data) return;

  console.log("Tổng lượt:", data.total);
  document.getElementById("counterDisplay").textContent = data.total;
  if (data.connect !== undefined) {
    document.getElementById("connectDisplay").textContent = data.connect;
  }
}

// Khi app mở: cộng lượt + hiển thị ngay
increaseCounter();

// Sau đó cứ 30 phút chỉ lấy lại số lượt (không cộng thêm)
setInterval(() => {
  getCounter();
}, 1800000); // 30 phút

// Bắt sự kiện đóng app để gửi logout
window.addEventListener("beforeunload", (e) => {
  // đồng bộ, chặn tạm để gửi request
  navigator.sendBeacon(API_URL, JSON.stringify({ 
    mid: window.electronAPI.getMachineId(), 
    ip: null, // IP có thể để null hoặc lấy trước
    action: "logout" 
  }));
});

