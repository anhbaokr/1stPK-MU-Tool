// renderer.js


const loginCard = document.getElementById("loginCard");
const loginForm = document.getElementById("loginForm");
const logoutForm = document.getElementById("logoutForm");
const itemsContainer = document.getElementById("itemsContainer");
const statusLabel = document.getElementById("statusLabel");
const loginBtn = document.getElementById("loginBtn");
const loginSpinner = document.getElementById("loginSpinner");
const logoutBtn = document.getElementById("logoutBtn");

const menuBar = document.getElementById("menuBar");
const itemsList = document.getElementById("itemsList");

let CATEGORIES = [];
let currentCategory = 0;

/* ================= Modal Account Info ================= */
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
    <div id="accountInfoBox" style="line-height:1.8;font-size:15px;"></div>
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


/* ================= Thêm CSS animation popup + thông báo ================= */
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
  #createCharModal.show .popup-content {
    animation: fadeInPopup 0.3s ease-out;
  }
  #registerModal.hide .popup-content,
  #itemModal.hide #itemModalContent,
  #createCharModal.hide .popup-content {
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
}

/* ================= Render items ================= */
function renderItems(items) {
  itemsList.innerHTML = "";
  if (!items || items.length === 0) {
    itemsList.innerHTML = `<div style="color: rgba(255,255,255,0.8); text-align: center; padding: 20px;">Không có item nào.</div>`;
    return;
  }
  
  items.forEach(item => {
    const div = document.createElement("div");
    div.className = "item-card";
    div.innerHTML = `
      <img src="${item.image || ''}" alt="${item.name || ''}" 
           onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDEyMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEyMCIgaGVpZ2h0PSIxMjAiIGZpbGw9IiMzNDM0MzQiIHJ4PSI2Ii8+PHBhdGggZD0iTTQ1IDQ1SDU1VjU1SDQ1VjQ1Wk02NSA0NUg3NVY1NUg2NVY0NVpNNDUgNjVINTVWNzVINDVWNjVaTTY1IDY1SDc1Vjc1SDY1VjY1Wk0zNSA0NUg0NVY1NUgzNVY0NVpNMzUgNjVINDVWNzVIMzVWNjVaTTc1IDQ1SDg1VjU1SDc1VjQ1Wk03NSA2NUg4NVY3NUg3NVY2NVoiIGZpbGw9IiM1NTYzREUiLz48L3N2Zz4='"/>
      <strong>${item.name || "Không tên"}</strong>
    `;
    div.addEventListener("click", () => showItemDetail(item));
    itemsList.appendChild(div);
  });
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

  // Thu thập form data
  const formData = {};
  (d.options || []).forEach(opt => {
    const el = document.getElementById(opt.id);
    if (!el) return;
    if (opt.type === "select") formData[opt.id] = el.value;
    else if (opt.type === "checkbox") formData[opt.name || opt.id] = el.checked ? 1 : 0;
    else formData[opt.name || opt.id] = el.value;
  });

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
      // ⚠️ Phân loại cảnh báo đặc biệt
      let isWarning = /max is|warehouse seems to be full/i.test(res.message);
      if (isWarning) {
        msgBox.style.cssText = `color: #FFD700; background: rgba(255, 215, 0, 0.1); border: 1px solid rgba(255, 215, 0, 0.3);`;
        msgBox.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${res.message}`;
      } else if (/create character/i.test(res.message)) {
        // 🚀 Nếu báo chưa có nhân vật → mở popup tạo nhân vật
        hideItemModal();
        showCharModal();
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

    btnVip.addEventListener("click", handleBuy);
    btnCred.addEventListener("click", handleBuy);
	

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

/* ================= Popup Tạo Nhân Vật ================= */
const charModal = document.createElement("div");
charModal.id = "createCharModal";
charModal.style.cssText = `
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.65);
  z-index: 2100;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(5px);
`;
charModal.innerHTML = `
  <style>
    @keyframes blink {
      0%   { opacity: 1; }
      50%  { opacity: 0.5; }
      100% { opacity: 1; }
    }
    .blink {
      animation: blink 1.2s infinite;
    }
  </style>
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
    <button id="charModalClose" 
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
      Tạo nhân vật
    </h2>

    <!-- ⚠️ Label cảnh báo -->
    <div style="background: rgba(255, 243, 205, 0.15);
                color: #ffd700;
                border: 1px solid rgba(255, 234, 186, 0.3);
                border-radius: 10px;
                padding: 15px;
                margin-bottom: 20px;
                font-size: 14px;
                line-height: 1.5;
                display: flex;
                align-items: flex-start;
                gap: 12px;">
      <span class="blink" style="font-size: 20px; margin-top: 2px;">⚠️</span>
      <span>
        <strong>Khuyến cáo:</strong> Bạn nên đăng nhập game và tạo nhân vật trực tiếp trong game 
        để tránh lỗi hoặc mất dữ liệu.
      </span>
    </div>

    <form id="createCharForm">
      <div style="margin: 12px 0;">
        <label style="display: block; margin-bottom: 6px; color: #4fc3f7; font-weight: 500;">Tên nhân vật</label>
        <input id="charNameInput" type="text" maxlength="10" 
               style="width: 100%;
                      padding: 12px 14px;
                      border-radius: 8px;
                      border: 1px solid rgba(255,255,255,0.2);
                      background: rgba(0,0,0,0.3);
                      color: #fff;
                      font-size: 15px;"
               onfocus="this.style.borderColor='var(--primary)'; this.style.boxShadow='0 0 0 3px rgba(85, 99, 222, 0.2)';"
               onblur="this.style.borderColor='rgba(255,255,255,0.2)'; this.style.boxShadow='none';"/>
      </div>
      <div style="margin: 12px 0;">
        <label style="display: block; margin-bottom: 6px; color: #4fc3f7; font-weight: 500;">Chọn Class</label>
        <select id="charClassInput" 
                style="width: 100%;
                       padding: 12px 14px;
                       border-radius: 8px;
                       border: 1px solid rgba(255,255,255,0.2);
                       background: rgba(0,0,0,0.3);
                       color: #fff;
                       font-size: 15px;"
                onfocus="this.style.borderColor='var(--primary)'; this.style.boxShadow='0 0 0 3px rgba(85, 99, 222, 0.2)';"
                onblur="this.style.borderColor='rgba(255,255,255,0.2)'; this.style.boxShadow='none';">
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
      <button type="submit" class="mvcore-button-style" style="width: 100%; padding: 14px; font-size: 16px;">
        <i class="fa-solid fa-plus"></i> Tạo nhân vật
      </button>
    </form>
    <div id="charMsg" style="margin-top: 15px; padding: 12px; border-radius: 8px; text-align: center; min-height: 20px;"></div>
  </div>
`;
document.body.appendChild(charModal);

function showCharModal() {
  charModal.style.display = "flex";
  charModal.classList.remove("hide");
  charModal.classList.add("show");
}

function hideCharModal() {
  charModal.classList.remove("show");
  charModal.classList.add("hide");
  setTimeout(() => { charModal.style.display = "none"; }, 200);
}

document.getElementById("charModalClose").onclick = hideCharModal;
document.getElementById("charModalClose").addEventListener("mouseover", function() {
  this.style.background = "rgba(255,255,255,0.1)";
});
document.getElementById("charModalClose").addEventListener("mouseout", function() {
  this.style.background = "transparent";
});

document.getElementById("createCharForm").onsubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById("charNameInput").value.trim();
  const cls  = parseInt(document.getElementById("charClassInput").value);
  const msg  = document.getElementById("charMsg");

  // validate tên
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
    setTimeout(() => {
      hideCharModal();
      // reset thông báo trong popup mua item nếu có
      const buyMsg = document.getElementById("buyMsg");
      if (buyMsg) {
        buyMsg.style.cssText = `
          color: #48BB78;
          background: rgba(72, 187, 120, 0.1);
          border: 1px solid rgba(72, 187, 120, 0.3);
        `;
        buyMsg.innerHTML = `<i class="fa-solid fa-circle-check"></i> Nhân vật đã được tạo, hãy thử mua lại item.`;
      }
    }, 1200);
  } else {
    msg.style.cssText = `
      color: #F56565;
      background: rgba(245, 101, 101, 0.1);
      border: 1px solid rgba(245, 101, 101, 0.3);
    `;
    msg.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> ${res.message}`;
  }
};

/* ================= Gắn link mở form đăng ký ================= */
const regLink = document.createElement("a");
regLink.href = "#";
regLink.textContent = "Đăng ký? nếu chưa có tài khoản";
regLink.style.cssText = `
  display: block;
  margin-top: 15px;
  color: var(--primary);
  cursor: pointer;
  text-decoration: none;
  font-weight: 500;
  text-align: center;
  transition: var(--transition);
`;
regLink.addEventListener("mouseover", function() {
  this.style.color = "var(--primary-dark)";
});
regLink.addEventListener("mouseout", function() {
  this.style.color = "var(--primary)";
});
regLink.addEventListener("click", (e) => {
  e.preventDefault();
  showRegisterForm();
});
loginForm.appendChild(regLink);

/* ================= LOGIN / LOGOUT ================= */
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
  accBtn.type = "button";   // 🔥 thêm dòng này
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

logoutBtn.addEventListener("click", async () => {
  await window.electronAPI.logout();

  loginCard.classList.remove("compact");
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

  // reset input user/pass
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";

  // đóng popup nếu đang mở
  const accModal = document.getElementById("accountModal");
  if (accModal) accModal.style.display = "none";
});

/* ==================== Lắng nghe IPC Update ==================== */
window.electronAPI.onUpdateMessage((msg) => {
  setStatus(msg);
});
