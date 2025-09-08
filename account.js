// account.js
const axios = require("axios").default;
const cheerio = require("cheerio");

/**
 * Tạo client Axios kèm cookie session
 */
function buildClient(cookiesJSON) {
  const cookieHeader = (Array.isArray(cookiesJSON.cookies) ? cookiesJSON.cookies : cookiesJSON)
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  const client = axios.create({
    headers: {
      Cookie: cookieHeader,
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
    },
    maxRedirects: 5,
  });

  return { client };
}

/**
 * Lấy thông tin tài khoản sau khi đã login
 */
async function getAccountInfo(baseUrl, cookiesJSON) {
  const { client } = buildClient(cookiesJSON);
  const url = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";

  const res = await client.get(url);
  const $ = cheerio.load(res.data);

  // ✅ Username từ thẻ <h4> Welcome, ...
  let username = "";
  const welcome = $("h4").filter((i, el) => $(el).text().includes("Welcome")).first().text();
  if (welcome) {
    const m = welcome.match(/Welcome,\s*(\w+)/i);
    if (m) username = m[1];
  }

  // ✅ Các loại tiền tệ
  function getValueByLabel($, label) {
  let val = "0";
  $(".bbcwhftl").each((i, el) => {
    const text = $(el).text();
    if (text.includes(label)) {
      val = $(el).find("b").first().text().trim() || "0";
    }
  });
  return val;
}

const credits     = getValueByLabel($, "Credits");
const goldCredits = getValueByLabel($, "Gold Credits");
const wcoins      = getValueByLabel($, "wCoins");   // 👈 giờ sẽ bắt đúng cả wCoins / WCoins
const vaultZen    = getValueByLabel($, "Vault Zen");


  return {
    username,
    credits,
    goldCredits,
    wcoins,
    vaultZen,
  };
}

module.exports = {
  getAccountInfo,
};
