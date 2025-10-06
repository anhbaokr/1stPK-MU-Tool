// register.js
const axios = require("axios").default;
const tough = require("tough-cookie");
const { wrapper } = require("axios-cookiejar-support");
const cheerio = require("cheerio");


// Bật/tắt debug
const DEBUG_MODE = false;

/* ================= Helpers ================= */
function normalizeBase(baseUrl) {
  if (!baseUrl) return "/";
  return baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
}
function absUrl(base, rel) {
  try { return new URL(rel || "", base).toString(); } catch { return rel || ""; }
}
function isHttpUrl(u) {
  try { const x = new URL(u); return x.protocol === "http:" || x.protocol === "https:"; }
  catch { return false; }
}
function buildClient() {
  const jar = new tough.CookieJar();
  const client = wrapper(axios.create({
    jar,
    withCredentials: true,
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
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
function getFieldLabel($, $el) {
  // thử lấy text ở <td> cùng hàng
  const td = $el.closest("td");
  if (td && td.length) {
    const prevTd = td.prev("td");
    if (prevTd && prevTd.length) {
      const t = pickText(prevTd);
      if (t) return t;
    }
    const t2 = pickText(td.clone().find("input,select,button").remove().end());
    if (t2) return t2;
  }
  // fallback: label[for]
  const id = $el.attr("id");
  if (id) {
    const lbl = $(`label[for="${id}"]`);
    if (lbl.length) return pickText(lbl);
  }
  return $el.attr("name") || "";
}

/* =================== Parse Register Form =================== */
function parseRegisterForm(html, pageUrl, base) {
  const $ = cheerio.load(html);

  // Ưu tiên form có input name=rs_username hoặc button name=rs_reg_form
  let targetForm = null;
  $("form").each((_, f) => {
    const $f = $(f);
    const hasUser = $f.find('input[name="rs_username"]').length > 0;
    const hasBtn  = $f.find('button[name="rs_reg_form"], input[type="submit"][name="rs_reg_form"]').length > 0;
    if (hasUser || hasBtn) {
      targetForm = $f;
      return false; // break
    }
    // fallback: form có nhiều trường rs_* / ss_*
    const rsCount = $f.find('input[name^="rs_"], select[name^="ss_"], input[name="server_rules"]').length;
    if (!targetForm && rsCount >= 3) targetForm = $f;
  });

  if (!targetForm || !targetForm.length) return null;

  const actionRel = targetForm.attr("action") || "";
  const postUrl = actionRel ? absUrl(pageUrl, actionRel) : pageUrl || absUrl(base, "-id-Register.html");

  // Thu thập hidden
  const hidden = {};
  targetForm.find('input[type="hidden"][name]').each((_, inp) => {
    const $inp = $(inp);
    hidden[String($inp.attr("name"))] = String($inp.attr("value") ?? "");
  });

  // Thu thập submit control (nếu có)
  let submitName = "";
  let submitValue = "";
  const $submitBtn = targetForm.find('button[type="submit"][name], input[type="submit"][name]').first();
  if ($submitBtn.length) {
    submitName = String($submitBtn.attr("name") || "");
    submitValue = String($submitBtn.attr("value") || pickText($submitBtn) || "Đăng ký");
  } else if (targetForm.find('[name="rs_reg_form"]').length) {
    // nhiều web MVCore dùng name=rs_reg_form trên button
    const s = targetForm.find('[name="rs_reg_form"]').first();
    submitName = "rs_reg_form";
    submitValue = String(s.attr("value") || pickText(s) || "Đăng ký tài khoản");
  }

  // Thu thập fields theo thứ tự xuất hiện
  const fields = [];
  targetForm.find("input, select").each((_, el) => {
    const $el = $(el);
    const tag = $el[0].tagName.toLowerCase();
    const type = String($el.attr("type") || (tag === "select" ? "select" : "text")).toLowerCase();
    const name = String($el.attr("name") || "");
    if (!name) return;
    if (type === "hidden") return; // đã gom vào hidden ở trên

    if (tag === "select") {
      const opts = [];
      $el.find("option").each((_, op) => {
        const $op = $(op);
        opts.push({
          value: String($op.attr("value") ?? ""),
          label: pickText($op),
          selected: $op.is("[selected]"),
        });
      });
      fields.push({
        type: "select",
        name,
        id: $el.attr("id") || name,
        label: getFieldLabel($, $el),
        options: opts,
      });
    } else if (type === "checkbox" || type === "radio") {
      fields.push({
        type: "checkbox",
        name,
        id: $el.attr("id") || name,
        label: getFieldLabel($, $el),
        checked: $el.is(":checked"),
        value: String($el.attr("value") ?? "on"),
      });
    } else {
      fields.push({
        type: "input",
        inputType: type, // text/password/email...
        name,
        id: $el.attr("id") || name,
        label: getFieldLabel($, $el),
        value: String($el.attr("value") ?? ""),
      });
    }
  });

  return {
    postUrl,
    pageUrl,
    fields,
    hidden,
    submit: submitName ? { name: submitName, value: submitValue } : null,
  };
}

/* =================== Public APIs =================== */
async function getRegisterForm(baseUrl) {
  if (!isHttpUrl(baseUrl)) {
    return { success: false, message: "Base URL không hợp lệ", postUrl: "", fields: [], hidden: {}, submit: null };
  }
  const base = normalizeBase(baseUrl);
  const { client } = buildClient();

  // các URL khả dĩ của trang đăng ký
  const candidates = [
    absUrl(base, "-id-Register.html"),
    absUrl(base, "register.php"),
    absUrl(base, "index.php?page_id=register"),
    absUrl(base, "index.php?PageID=Register"),
    absUrl(base, "index.php?Page_Id=Register"),
  ];

  for (const page of candidates) {
    try {
      const res = await client.get(page, { headers: { Referer: base } });
      const html = res.data || "";
      const parsed = parseRegisterForm(html, page, base);
      if (parsed) {
        if (DEBUG_MODE) {
          console.log("=== REGISTER FORM FOUND ===");
          console.log("PAGE:", page);
          console.log("POST URL:", parsed.postUrl);
          console.log("FIELDS:", parsed.fields.map(f => f.name));
          if (parsed.submit) console.log("SUBMIT:", parsed.submit);
        }
        return { success: true, ...parsed };
      }
    } catch {}
  }
  return { success: false, message: "Không tìm thấy form đăng ký trên web gốc.", postUrl: "", fields: [], hidden: {}, submit: null };
}

async function registerAccount(baseUrl, data = {}) {
  // data: object key=field name; sẽ được build từ UI động render từ getRegisterForm()
  if (!isHttpUrl(baseUrl)) {
    return { success: false, message: "Base URL không hợp lệ" };
  }
  const base = normalizeBase(baseUrl);
  const { client } = buildClient();

  // Lấy form, mặc định/hidden/submit
  const formInfo = await getRegisterForm(base);
  if (!formInfo.success) return { success: false, message: formInfo.message || "Không tải được form." };
  const { postUrl, pageUrl, fields, hidden, submit } = formInfo;

  // Tạo defaults từ form (giá trị preselected/checked)
  const defaults = {};
  for (const f of fields) {
    if (f.type === "select") {
      const sel = f.options.find(o => o.selected);
      defaults[f.name] = sel ? sel.value : (f.options[0]?.value ?? "");
    } else if (f.type === "checkbox") {
      if (f.checked) defaults[f.name] = f.value || "on";
      // nếu không checked mặc định thì… không set (để có thể bỏ qua key)
    } else if (f.type === "input") {
      defaults[f.name] = f.value || "";
    }
  }
  // gộp hidden
  Object.assign(defaults, hidden);
  // gộp submit control nếu có
  if (submit && submit.name) {
    defaults[submit.name] = submit.value || "Đăng ký";
  } else {
    // fallback phổ biến của MVCore
    defaults["rs_reg_form"] = defaults["rs_reg_form"] || "Đăng ký tài khoản";
  }

  // Hợp nhất final payload: defaults < user data
  // Quy tắc checkbox: nếu user truyền truthy -> gửi value; nếu falsy -> bỏ hẳn key
  const payload = { ...defaults };
  for (const [k, v] of Object.entries(data || {})) {
    // nếu là checkbox và v là boolean
    const f = fields.find(x => x.name === k);
    if (f && f.type === "checkbox") {
      if (v === true || v === "on" || v === "1" || v === 1) {
        payload[k] = f.value || "on";
      } else {
        delete payload[k]; // không gửi key khi unchecked
      }
    } else {
      payload[k] = String(v ?? "");
    }
  }

  // DEBUG
  if (DEBUG_MODE) {
    console.log("=== DEBUG: registerAccount() ===");
    console.log("POST URL:", postUrl || pageUrl);
    console.log("Payload JSON:", JSON.stringify(payload, null, 2));
  }

  // Encode x-www-form-urlencoded; bỏ các key undefined/null
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(payload)) {
    if (v !== undefined && v !== null) body.append(k, String(v));
  }

  try {
    const res = await client.post(postUrl || pageUrl, body.toString(), {
      headers: { "Content-Type": "application/x-www-form-urlencoded", "Referer": pageUrl || base },
    });

    let html = res.data || "";
    // Nếu redirect bằng header Location
    if (res.headers && res.headers.location) {
      const next = absUrl(postUrl || pageUrl || base, res.headers.location);
      try {
        const res2 = await client.get(next, { headers: { Referer: postUrl || pageUrl || base } });
        html = res2.data || html;
      } catch {}
    }

    // Phân tích thành công/thất bại
    const $ = cheerio.load(html);
    const succ = $(".mvcore-nNote.mvcore-nSuccess").text().replace(/\s+/g, " ").trim();
    const fail = $(".mvcore-nNote.mvcore-nFailure").text().replace(/\s+/g, " ").trim();
    if (succ) return { success: true, message: succ };
    if (fail) return { success: false, message: fail };

    // fallback regex
    const text = $.root().text().replace(/\s+/g, " ").trim();
    const ok = /(đăng ký thành công|tạo tài khoản thành công|success|registered)/i.test(text);
    const bad = /(đăng ký thất bại|trùng|invalid|error|fail)/i.test(text);
    if (ok) return { success: true, message: "✅ Đăng ký thành công." };
    if (bad) return { success: false, message: "❌ Đăng ký thất bại." };

    return { success: false, message: "⚠️ Không rõ phản hồi từ server." };
  } catch (err) {
    return { success: false, message: "🔥 Lỗi kết nối: " + err.message };
  }
}

module.exports = {
  getRegisterForm,
  registerAccount,
};
