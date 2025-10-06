// ranking.js
const axios = require("axios").default;
const tough = require("tough-cookie");
const { wrapper } = require("axios-cookiejar-support");
const cheerio = require("cheerio");

function normalizeBase(baseUrl) {
  if (!baseUrl) return "/";
  return baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
}

function buildClient(cookiesJSON) {
  const jar = (cookiesJSON && Object.keys(cookiesJSON).length)
    ? tough.CookieJar.fromJSON(cookiesJSON)
    : new tough.CookieJar();
  const client = wrapper(axios.create({
    jar,
    withCredentials: true,
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36",
    },
    timeout: 20000,
    validateStatus: () => true,
  }));
  return { client, jar };
}

function parseRankingTable($, tableSelector, type) {
  const rows = $(`${tableSelector} tbody tr`).slice(1);
  const data = [];
  
  const headers = [];
  $(`${tableSelector} tr.mvcore-tabletr td`).each((i, td) => {
    headers.push($(td).text().trim().toLowerCase().replace(/\s+/g, '_'));
  });
  
  rows.each((i, tr) => {
    const cols = $(tr).find("td");
    if (!cols.length) return;
    
    const row = { type };
    cols.each((index, td) => {
      const tdElement = $(td);
      const header = headers[index] || `col_${index}`;
      
      row[header] = tdElement.text().trim();
      
      // Xử lý link và online status
      const link = tdElement.find("a");
      if (link.length > 0) {
        row[`${header}_link`] = link.attr("href") || "";
        
        const onlineImg = link.find('img[src*="on.png"]');
        const offlineImg = link.find('img[src*="off.png"]');
        if (onlineImg.length > 0) {
          row['online'] = true;
        } else if (offlineImg.length > 0) {
          row['online'] = false;
        }
      }
      
      // Xử lý cờ quốc gia
      const flags = tdElement.find(".mvcoreflag");
      if (flags.length > 0) {
        const flagClass = flags.attr("class") || "";
        const countryMatch = flagClass.match(/mvcoreflag-([a-z]{2})/);
        if (countryMatch) {
          row['country'] = countryMatch[1].toUpperCase();
        }
      }
    });
    
    if (Object.keys(row).length > 1) {
      data.push(row);
    }
  });
  
  return data;
}

async function getRankingData(baseUrl, cookiesJSON = {}) {
  try {
    const normalizedBase = normalizeBase(baseUrl);
    const { client } = buildClient(cookiesJSON);

    const url = `${normalizedBase}-id-Rankings.html`;
    const res = await client.get(url, { 
      headers: { 
        Referer: normalizedBase,
        'Cache-Control': 'no-cache'
      } 
    });
    
    if (res.status !== 200) {
      throw new Error(`HTTP ${res.status}: Không thể tải trang ranking`);
    }
    
    const html = res.data || "";
    const $ = cheerio.load(html);

    return {
      success: true,
      data: {
        topPlayers: parseRankingTable($, "#div-topp table.mvcore-table", "player"),
        topGuilds: parseRankingTable($, "#div-topg table.mvcore-table", "guild"),
        topKillers: parseRankingTable($, "#div-topk table.mvcore-table", "killer"),
        onlinePlayers: parseRankingTable($, "#div-online table.mvcore-table", "online"),
        gms: parseRankingTable($, "#div-gms table.mvcore-table", "gm"),
        vips: parseRankingTable($, "#div-vips table.mvcore-table", "vip"),
      },
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("Lỗi khi lấy ranking:", error);
    return {
      success: false,
      message: error.message,
      data: null
    };
  }
}

module.exports = { getRankingData };