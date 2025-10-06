// ranking-ui.js
export async function loadRankingUI() {
  try {
    const rankingContainer = document.getElementById("rankingContainer");
    if (!rankingContainer) {
      console.error("❌ rankingContainer not found");
      return;
    }

    // Hiển thị loading
    rankingContainer.innerHTML = `
      <div style="text-align: center; padding: 40px; color: #aaa;">
        <i class="fa-solid fa-spinner fa-spin" style="font-size: 24px;"></i>
        <div style="margin-top: 15px;">Đang tải dữ liệu ranking...</div>
      </div>
    `;

    // Gọi API để lấy dữ liệu
    const result = await window.electronAPI.getRanking();
    
    if (result.success) {
      renderRankingTabs(result.data);
    } else {
      rankingContainer.innerHTML = `
        <div style="text-align: center; padding: 40px; color: #f56565;">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 24px;"></i>
          <div style="margin-top: 15px;">${result.message || 'Lỗi khi tải ranking'}</div>
        </div>
      `;
    }
  } catch (error) {
    console.error("Lỗi load ranking UI:", error);
    const rankingContainer = document.getElementById("rankingContainer");
    if (rankingContainer) {
      rankingContainer.innerHTML = `
        <div style="text-align: center; padding: 40px; color: #f56565;">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 24px;"></i>
          <div style="margin-top: 15px;">Lỗi hệ thống khi tải ranking</div>
        </div>
      `;
    }
  }
}

function renderRankingTabs(data) {
  const container = document.getElementById("rankingContainer");
  if (!container) return;
  
  container.innerHTML = '';

  const tabs = [
    { 
      id: "topp", 
      name: "🏆 Top Players", 
      data: data.topPlayers || [], 
      columns: ['#', 'name', 'class', 'level', 'resets', 'master_gr', 'location', 'country'] 
    },
    { 
      id: "topg", 
      name: "🛡️ Top Guilds", 
      data: data.topGuilds || [], 
      columns: ['#', 'name', 'guild_master', 'score', 'members'] 
    },
    { 
      id: "topk", 
      name: "⚔️ Top Killers", 
      data: data.topKillers || [], 
      columns: ['#', 'name', 'location', 'player_kills', 'current_status', 'country'] 
    },
    { 
      id: "online", 
      name: "💡 Online Players", 
      data: data.onlinePlayers || [], 
      columns: ['#', 'name', 'level', 'resets', 'country'] 
    },
    { 
      id: "gms", 
      name: "👑 Game Masters", 
      data: data.gms || [], 
      columns: ['#', 'name', 'rank', 'country'] 
    },
    { 
      id: "vips", 
      name: "⭐ VIP Rank", 
      data: data.vips || [], 
      columns: ['#', 'name', 'class', 'level', 'map', 'vip_status'] 
    }
  ];

  // Tạo tab buttons
  const tabContainer = document.createElement("div");
  tabContainer.style.cssText = "text-align: center; margin-bottom: 20px;";
  
  tabs.forEach(tab => {
    const button = document.createElement("button");
    button.className = "mvcore-button-style";
    button.textContent = tab.name;
    button.style.margin = "0 5px 10px 5px";
    button.onclick = () => showRankingTable(tab);
    tabContainer.appendChild(button);
  });

  container.appendChild(tabContainer);

  // Container cho bảng
  const tableContainer = document.createElement("div");
  tableContainer.id = "rankingTableContainer";
  container.appendChild(tableContainer);

  // Hiển thị tab đầu tiên
  if (tabs.length > 0 && tabs[0].data && tabs[0].data.length > 0) {
    showRankingTable(tabs[0]);
  } else {
    tableContainer.innerHTML = `<div style="text-align: center; padding: 40px; color: #aaa;">Không có dữ liệu ranking</div>`;
  }
}

function showRankingTable(tab) {
  const container = document.getElementById("rankingTableContainer");
  if (!container) return;
  
  if (!tab.data || tab.data.length === 0) {
    container.innerHTML = `<div style="text-align: center; padding: 40px; color: #aaa;">Không có dữ liệu ${tab.name}</div>`;
    return;
  }

  // Tạo bảng
  const table = document.createElement("table");
  table.className = "ranking-table";
  table.style.width = "100%";
  table.cellPadding = "0";
  table.cellSpacing = "0";

  // Tạo header
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  headerRow.className = "ranking-table-header";

  tab.columns.forEach(col => {
    const th = document.createElement("th");
    th.textContent = col.replace(/_/g, ' ').toUpperCase();
    th.style.padding = "12px 8px";
    th.style.textAlign = "center";
    th.style.fontWeight = "bold";
    th.style.background = "rgba(255, 215, 0, 0.1)";
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Tạo body
  const tbody = document.createElement("tbody");
  
  tab.data.forEach((item, index) => {
    const row = document.createElement("tr");
    row.style.borderBottom = "1px solid rgba(255, 255, 255, 0.1)";

    tab.columns.forEach(col => {
      const td = document.createElement("td");
      td.style.padding = "10px 8px";
      td.style.textAlign = "center";
      
      if (item[col] !== undefined) {
        // Xử lý các cột đặc biệt
        if (col === 'name') {
          const wrapper = document.createElement("div");
          wrapper.style.display = "flex";
          wrapper.style.alignItems = "center";
          wrapper.style.justifyContent = "center";
          wrapper.style.gap = "5px";
          
          const nameSpan = document.createElement("span");
          nameSpan.textContent = item[col] || "N/A";
          
          // Kiểm tra trạng thái online
          if (item['online'] !== undefined) {
            const statusImg = document.createElement("img");
            statusImg.src = item['online'] ? 
              "system/engine_images/on.png" : 
              "system/engine_images/off.png";
            statusImg.style.width = "12px";
            statusImg.style.height = "12px";
            statusImg.alt = item['online'] ? "Online" : "Offline";
            wrapper.appendChild(statusImg);
          }
          
          wrapper.appendChild(nameSpan);
          td.appendChild(wrapper);
        } else if (col === 'country' && item['country']) {
          const flag = document.createElement("div");
          flag.className = `mvcoreflag mvcoreflag-${item['country'].toLowerCase()}`;
          flag.title = item['country'];
          flag.style.display = "inline-block";
          flag.style.width = "16px";
          flag.style.height = "11px";
          flag.style.background = "#ccc";
          flag.style.border = "1px solid #999";
          td.appendChild(flag);
        } else {
          td.textContent = item[col] || "-";
        }
      } else {
        td.textContent = "-";
      }
      
      row.appendChild(td);
    });

    tbody.appendChild(row);
  });

  table.appendChild(tbody);
  container.innerHTML = '';
  container.appendChild(table);
}

export function addRankingStyles() {
  if (document.getElementById('ranking-styles')) return;

  const style = document.createElement('style');
  style.id = 'ranking-styles';
  style.textContent = `
    .ranking-table { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 15px 0;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 8px;
      overflow: hidden;
    }
    .ranking-table-header { 
      background: rgba(255, 215, 0, 0.1) !important;
    }
    .ranking-table th { 
      padding: 12px 8px;
      font-weight: bold;
      text-align: center;
      border-bottom: 2px solid rgba(255, 215, 0, 0.3);
    }
    .ranking-table td { 
      padding: 10px 8px; 
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1); 
    }
    .ranking-table tr:hover { 
      background: rgba(255, 255, 255, 0.05); 
    }
    .mvcore-button-style {
      background: var(--primary);
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: var(--transition);
    }
    .mvcore-button-style:hover {
      background: var(--primary-dark);
      transform: translateY(-2px);
    }
  `;
  document.head.appendChild(style);
}

// Fallback cho trường hợp module không được import đúng cách
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { loadRankingUI, addRankingStyles };
}