// webshop.js
const axios = require("axios").default;
const tough = require("tough-cookie");
const { wrapper } = require("axios-cookiejar-support");
const cheerio = require("cheerio");
const querystring = require("querystring");


// ✅ Bật/tắt log debug
const DEBUG_MODE = true;

// ===== Danh mục (giữ nguyên thứ tự) =====
const categories = [
  "Swords","Axes","Scepters","Spears","Bows","Staffs","Shields","Helms",
  "Armor","Pants","Gloves","Boots","Wings, Crystals",
  "Miscellaneous Items","Miscellaneous Items II","Scrolls",
];

/* ================= Helpers ================= */
function normalizeBase(baseUrl) {
  if (!baseUrl) return "/";
  return baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
}
function absUrl(base, rel) {
  try { return new URL(rel, base).toString(); } catch { return rel || ""; }
}
function buildClient(cookiesJSON) {
  const jar = (cookiesJSON && Object.keys(cookiesJSON).length)
    ? tough.CookieJar.fromJSON(cookiesJSON)
    : new tough.CookieJar();
  const client = wrapper(axios.create({
    jar,
    withCredentials: true,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
        "(KHTML, like Gecko) Chrome/124 Safari/537.36",
    },
    timeout: 20000,
    validateStatus: () => true,
    maxRedirects: 0,
  }));
  return { client, jar };
}
function pickText($node) {
  if (!$node || !$node.length) return "";
  return $node.text().replace(/\s+/g, " ").trim();
}
function pickNum($node) {
  const t = pickText($node);
  const m = t.match(/-?\d+/);
  return m ? m[0] : "0";
}

/* =============== Parse detail page (GIỮ ĐẦY ĐỦ SELECT/CHECKBOX/SOCKET) =============== */
function parseDetailFromHtml(html, base) {
  const $ = cheerio.load(html);
  const scope = $("#supitemchc").length ? $("#supitemchc") : $.root();

  const form = scope.find("form#item_form");
  if (!form.length) return null;

  const actionRel = form.attr("action") || "";
  const postUrl = actionRel ? absUrl(base, actionRel) : "";

  let name =
    form.find("#buy_item").attr("value") ||
    pickText(scope.find("table.mvcore-table tr").first().find("td").first());

  const imgRel =
    scope.find("table.mvcore-table img").first().attr("src") ||
    scope.find("img").first().attr("src") || "";
  const image = imgRel ? absUrl(base, imgRel.replace(/^\//, "")) : "";

  const bought   = pickNum(scope.find("#total_bought"));
  const vipMoney = pickNum(scope.find("#total_credits_g"));
  const credits  = pickNum(scope.find("#total_credits"));

  const hidden = {};
  form.find('input[type="hidden"][name]').each((_, inp) => {
    const $inp = $(inp);
    hidden[String($inp.attr("name"))] = String($inp.attr("value") ?? "");
  });

  const options = [];

  function pushSelect(id, fallback) {
    const sel = scope.find(`select#${id}`);
    if (!sel.length) return;
    const opts = [];
    sel.find("option").each((_, op) => {
      const $op = $(op);
      opts.push({
        value: String($op.attr("value") ?? ""),
        label: pickText($op),
        selected: $op.is("[selected]"),
      });
    });
    options.push({
      type: "select",
      id,
      name: sel.attr("name") || id,
      label: fallback || id,
      options: opts,
    });
  }
  function pushCheckbox(id, fallback, containerId) {
    const input = scope.find(`input#${id}[type="checkbox"]`);
    if (!input.length) return;
    let label = fallback || id;
    if (containerId) {
      const div = scope.find(`#${containerId}`);
      if (div.length) {
        const cloned = div.clone(); cloned.find("input").remove();
        const text = pickText(cloned);
        if (text) label = text.replace(/\s*[:：]\s*$/, "");
      }
    } else {
      const div = input.closest("div");
      if (div.length) {
        const cloned = div.clone(); cloned.find("input").remove();
        const text = pickText(cloned);
        if (text) label = text.replace(/\s*[:：]\s*$/, "");
      }
    }
    options.push({
      type: "checkbox",
      id,
      name: input.attr("name") || id,
      label,
      checked: input.is(":checked"),
      value: String(input.attr("value") ?? "1"),
    });
  }

  // level / item option
  pushSelect("item_level", "Level");
  pushSelect("item_opt", "Item Option");
  // harmony
  pushSelect("item_harmony", "Harmony");
  pushSelect("item_hamopt", "Harmony Option");
  // luck / skill / ref
  pushCheckbox("item_luck", "Item Luck", "div_item_luck");
  pushCheckbox("item_skill", "Item Skill", "div_item_skill");
  pushCheckbox("item_ref",   "Item Ref",   "div_item_ref");
  // excellent options ex1..ex6
  for (let i = 1; i <= 6; i++) {
    pushCheckbox(`ex${i}`, `Excellent Option ${i}`, `div_item_opt${i}`);
  }
  // sockets 1..5
  for (let i = 1; i <= 5; i++) {
    const id = `socket${i}`;
    const sel = scope.find(`select#${id}`);
    if (!sel.length) continue;
    const opts = [];
    sel.find("option").each((_, op) => {
      const $op = $(op);
      opts.push({
        value: String($op.attr("value") ?? ""),
        label: pickText($op),
        selected: $op.is("[selected]"),
      });
    });
    options.push({
      type: "select",
      id,
      name: sel.attr("name") || id,
      label: `Socket ${i}`,
      options: opts,
    });
  }

  return {
    name: name || "",
    bought: bought || "0",
    vipMoney: vipMoney || "0",
    credits: credits || "0",
    image,
    postUrl,
    options,
    hidden,
  };
}

/* =============== Public APIs =============== */
async function getItems(baseUrl, cookiesJSON = {}, categoryId = 0) {
  const normalizedBase = normalizeBase(baseUrl);
  const { client } = buildClient(cookiesJSON);

  const cid = Number.isInteger(categoryId) ? categoryId : 0;
  const url = `${normalizedBase}-id-Webshop-id-${cid}.html`;

  const res = await client.get(url, {
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
    "Referer": normalizedBase + "-id-Webshop-id--id-sc.html",
    "Origin": normalizedBase.replace(/\/$/, ""),
    "Accept":
      "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  },
  timeout: 20000,
});

  const html = (res && res.data) || "";
  const $ = cheerio.load(html);
  const items = [];

  const nodes = $("table tr td.mvcore-item-top");
  nodes.each((i, el) => {
    const tbody   = $(el).closest("tbody");
    const nameRaw = $(el).find("font").text().trim() || $(el).text().trim();
    const name    = nameRaw.replace(/\s+/g, " ");
    const imgRel  = tbody.find("td.mvcore-item-mid img").attr("src");
    const onclick = tbody.find("tr[onclick]").attr("onclick") || "";
    const mId     = onclick.match(/formSubmit(\d+)/);
    const id      = mId ? mId[1] : null;

    const image = imgRel ? absUrl(normalizedBase, String(imgRel).replace(/^\//, "")) : null;

    if (name) {
      items.push({ id, name, image, price: "" });
    }
  });

  return items;
}

async function getItemDetail(baseUrl, cookiesJSON = {}, itemId) {
  const normalizedBase = normalizeBase(baseUrl);
  const { client } = buildClient(cookiesJSON);
  const idStr = String(itemId ?? "");
  if (!idStr) {
    return {
      name: "", bought: "0", vipMoney: "0", credits: "0",
      image: "", postUrl: "", options: [], hidden: {}
    };
  }

  // Thử vào trang -id-sc trực tiếp
  const tryScUrl = `${normalizedBase}-id-Webshop-id-${idStr}-id-sc.html`;
  try {
    const resA = await client.get(tryScUrl);
    const htmlA = (resA && resA.data) || "";
    const parsedA = parseDetailFromHtml(htmlA, normalizedBase);
    if (parsedA) return parsedA;
  } catch {}

  // Fallback: quét qua các category để tìm form và post ra trang chi tiết
  for (let cat = 0; cat <= 15; cat++) {
    const catUrl = `${normalizedBase}-id-Webshop-id-${cat}.html`;
    try {
      const resB = await client.get(catUrl);
      const htmlB = (resB && resB.data) || "";
      const $ = cheerio.load(htmlB);
      const form = $(`#formSubmit${idStr}`);
      const realForm = form.length ? form : $(`form input[type="hidden"][value="${idStr}"]`).closest("form");
      if (!realForm.length) continue;

      const actionRel = realForm.attr("action") || `-id-Webshop-id-${cat}.html`;
      const actionUrl = absUrl(normalizedBase, actionRel);

      const payload = {};
      realForm.find("input[name]").each((_, inp) => {
        const $inp = $(inp);
        const name = String($inp.attr("name"));
        const type = String($inp.attr("type") || "").toLowerCase();
        if (type === "checkbox" || type === "radio") {
          if ($inp.is(":checked")) payload[name] = String($inp.attr("value") ?? "1");
        } else {
          payload[name] = String($inp.attr("value") ?? "");
        }
      });

      const resPost = await client.post(
        actionUrl,
        new URLSearchParams(payload),
        { headers: { "Content-Type": "application/x-www-form-urlencoded", "Referer": catUrl } }
      );

      const htmlDetail = (resPost && resPost.data) || "";
      const parsedB = parseDetailFromHtml(htmlDetail, normalizedBase);
      if (parsedB) return parsedB;
    } catch {}
  }

  return {
    name: "", bought: "0", vipMoney: "0", credits: "0",
    image: "", postUrl: "", options: [], hidden: {}
  };
}

/* =============== Helpers cho buy flow =============== */
function extractStatus(html) {
  const $ = cheerio.load(html);
  // MVCore note boxes
  const succ = $(".mvcore-nNote.mvcore-nSuccess").text().replace(/\s+/g," ").trim();
  const fail = $(".mvcore-nNote.mvcore-nFailure").text().replace(/\s+/g," ").trim();
  if (succ || fail) return { succ, fail };

  // Thử bắt các mẫu hay gặp khác
  const text = $.root().text().replace(/\s+/g, " ").trim();
  const regexSucc = /(mua thành công|thành công|success|purchased|item bought)/i;
  const regexFail = /(không đủ|thất bại|fail|error|insufficient)/i;
  return {
    succ: regexSucc.test(text) ? text.match(regexSucc)[0] : "",
    fail: regexFail.test(text) ? text.match(regexFail)[0] : "",
  };
}
function findScUrlInHtml(html, base) {
  const metaMatch = html.match(/<meta[^>]*http-equiv=["']refresh["'][^>]*content=["'][^"']*url=([^"']+)["']/i);
  if (metaMatch) return absUrl(base, metaMatch[1]);
  const locMatch = html.match(/(?:window\.location(?:\.href)?|location\.assign)\s*=\s*['"]([^'"]+)['"]/i);
  if (locMatch) return absUrl(base, locMatch[1]);
  const scMatch = html.match(/(-id-Webshop-id-[^-]*-id-sc\.html)/i) || html.match(/(-id-Webshop-id--id-sc\.html)/i);
  if (scMatch) return absUrl(base, scMatch[1]);
  return null;
}
async function fetchFormDefaults(client, postUrl, referer) {
  try {
    const res = await client.get(postUrl, {
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
    "Referer": referer || (normalizedBase + "-id-Webshop-id--id-sc.html"),
    "Origin": normalizedBase.replace(/\/$/, ""),
    "Accept":
      "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  },
  timeout: 20000,
});

    const html = res.data || "";
    const $ = cheerio.load(html);
    const form = $("form#item_form");
    const defaults = {};
    if (form.length) {
      form.find("input[name]").each((_, el) => {
        const $el = $(el);
        const type = String($el.attr("type") || "").toLowerCase();
        const name = String($el.attr("name"));
        if (!name) return;
        if (type === "checkbox" || type === "radio") {
          if ($el.is(":checked")) defaults[name] = String($el.attr("value") ?? "1");
        } else {
          defaults[name] = String($el.attr("value") ?? "");
        }
      });
      form.find("select[name]").each((_, el) => {
        const $el = $(el);
        const name = String($el.attr("name"));
        const sel = $el.find("option[selected]").attr("value");
        if (name) defaults[name] = String(sel ?? $el.val() ?? "");
      });
    }
    return defaults;
  } catch {
    return {};
  }
}

/* =============== Check Characters & Online =============== */
async function getCharacters(baseUrl, client) {
  try {
    const res = await client.get(absUrl(baseUrl, "-id-Waiting_Room.html"));
    const html = res.data || "";
    const $ = cheerio.load(html);
    const chars = [];
    $("#charslotselect option").each((i, el) => {
      const val = $(el).attr("value");
      const name = $(el).text().trim();
      if (val && val !== "0" && name && !/- Empty Slot -/i.test(name)) {
        chars.push(name);
      }
    });
    return chars;
  } catch {
    return [];
  }
}
async function getOnlineCharacters(baseUrl, client) {
  try {
    const res = await client.get(absUrl(baseUrl, "-id-Rankings.html"));
    const html = res.data || "";
    const $ = cheerio.load(html);
    const online = [];
    $("#div-online table.mvcore-table tr").each((i, tr) => {
      if (i === 0) return;
      const name = $(tr).find("td").eq(1).text().trim();
      if (name) online.push(name);
    });
    return online;
  } catch {
    return [];
  }
}

// ================= BUY ITEM =================
async function buyItem(baseUrl, cookiesJSON, postUrl, formData = {}, method = "buycred") {
  console.log("=== DEBUG: buyItem() ===");

  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
  const jar = tough.CookieJar.fromJSON(cookiesJSON || {});
  const client = wrapper(axios.create({ jar, withCredentials: true }));

  // build payload như cũ ...
  const getcgzfw = [
    formData["buy_item"] || "",
    formData["elementsys"] || "undefined",
    formData["item_level"] || "0",
    formData["item_skill"] || "0",
    formData["item_ref"] || "0",
    formData["item_harm"] || "undefined",
    formData["item_anc"] || "undefined",
    formData["fenrir"] || "0",
    formData["socket1"] || "undefined",
    formData["socket2"] || "undefined",
    formData["socket3"] || "undefined",
    formData["socket4"] || "undefined",
    formData["socket5"] || "undefined",
    formData["ex1"] || "0",
    formData["ex2"] || "0",
    formData["ex3"] || "0",
    formData["ex4"] || "0",
    formData["ex5"] || "0",
    formData["ex6"] || "0",
    formData["item_luck"] || "0",
    formData["item_opt"] || "0",
    formData["socket1level"] || "undefined",
    formData["socket2level"] || "undefined",
    formData["socket3level"] || "undefined",
    formData["socket4level"] || "undefined",
    formData["socket5level"] || "undefined",
  ].join("-ids-");

  formData["getcgzfw"] = getcgzfw;

  const payload = new URLSearchParams(formData).toString();

  const referer = `${normalizedBase}-id-Webshop-id-0-id-sc.html`;

  try {
    const res = await client.post(
      postUrl || normalizedBase + "acps.php",
      payload,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Referer": referer,
        },
        maxRedirects: 0,
        validateStatus: () => true,
        timeout: 20000,
      }
    );

    const html = res.data || "";
const $ = cheerio.load(html);

// log để kiểm tra
console.log("=== RAW RESPONSE BLOCKS ===");
console.log("Failure blocks:", $(".mvcore-nFailure").length);
$(".mvcore-nFailure").each((i, el) => {
  console.log("Failure[" + i + "]:", $(el).text().trim());
});
console.log("Success blocks:", $(".mvcore-nSuccess").length);
$(".mvcore-nSuccess").each((i, el) => {
  console.log("Success[" + i + "]:", $(el).text().trim());
});

let msg = "";
let success = false;

// ⚠️ Ưu tiên lỗi
if ($(".mvcore-nFailure").length > 0) {
  msg = $(".mvcore-nFailure").map((_, el) => $(el).text().trim()).get().join(" ");
  success = false;
} else if ($(".mvcore-nSuccess").length > 0) {
  msg = $(".mvcore-nSuccess").map((_, el) => $(el).text().trim()).get().join(" ");
  success = true;
} else {
  msg = $("body").text().replace(/\s+/g, " ").trim().slice(0, 200) + "...";
  success = false;
}

console.log("=== FINAL DECISION ===");
console.log("Success?", success);
console.log("Message:", msg);

if (/create character/i.test(msg)) {
  return { success: false, code: "NO_CHARACTER", message: msg };
}

return { success, message: msg };

  } catch (err) {
    console.error("BuyItem error:", err.message);
    return { success: false, message: "❌ Lỗi kết nối: " + (err?.message || "Unknown") };
  }
}


module.exports = { buyItem };


module.exports = {
  categories,
  getItems,
  getItemDetail,
  buyItem,
  normalizeBase,   // 👈 thêm
  buildClient      // 👈 thêm
};
