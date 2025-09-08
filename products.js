// products.js
const cheerio = require("cheerio");
const { buildClient, normalizeBase } = require("./webshop");

function isHttpUrl(u) {
  try {
    const x = new URL(u);
    return x.protocol === "http:" || x.protocol === "https:";
  } catch {
    return false;
  }
}

async function loginToWeb(baseUrl, username, password) {
  console.log("⚡ Login request starting...");
  console.log("🌐 Base URL:", baseUrl);
  console.log("👤 Username:", username);

  if (!isHttpUrl(baseUrl)) {
    return { success: false, message: "Base URL không hợp lệ (cần http/https)" };
  }

  const normalizedBase = normalizeBase(baseUrl);
  const { client, jar } = buildClient();

  try {
    const res = await client.post(
      normalizedBase + "index.php",
      new URLSearchParams({
        usern: username,
        passn: password,
        loginacc: "Login",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Referer": normalizedBase,
          "Origin": normalizedBase.replace(/\/$/, ""),
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
            "AppleWebKit/537.36 (KHTML, like Gecko) " +
            "Chrome/124.0 Safari/537.36",
        },
        timeout: 20000,
        maxRedirects: 0,
        validateStatus: () => true,
      }
    );

    console.log("📥 Response status:", res.status);

    if (res.status === 302 && res.headers.location) {
      console.log("✅ LOGIN SUCCESS via redirect ->", res.headers.location);
      return { success: true, cookies: jar.toJSON() };
    }

    const html = res.data || "";
    const $ = cheerio.load(html);
    if (html.includes("mvcore-nFailure")) {
      return { success: false, message: "Sai tài khoản hoặc mật khẩu" };
    }
    if (/logout/i.test(html) || $("a[href*='logout']").length) {
      return { success: true, cookies: jar.toJSON() };
    }

    return { success: false, message: "Phản hồi không xác định" };
  } catch (err) {
    console.error("🔥 Login request failed:", err.message);
    return { success: false, message: "Không thể kết nối server: " + err.message };
  }
}

module.exports = { loginToWeb };
