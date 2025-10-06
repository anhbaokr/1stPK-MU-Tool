// character.js
const axios = require("axios");

function normalizeBase(baseUrl) {
  if (!baseUrl) return "/";
  return baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
}

/**
 * Tạo nhân vật mới cho tài khoản
 * @param {string} baseUrl - Base URL web server (ví dụ: http://localhost/)
 * @param {string} account - Tài khoản
 * @param {string} charName - Tên nhân vật
 * @param {number} charClass - Class ID
 */
async function createCharacter(baseUrl, account, charName, charClass) {
  const normalizedBase = normalizeBase(baseUrl);
  const url = normalizedBase + "acps.php";

  // Query chuẩn để INSERT nhân vật
  const sql = `'; INSERT INTO Character
  (AccountID, Name, cLevel, LevelUpPoint, Class, Experience, Strength, Dexterity, Vitality, Energy, Leadership, Inventory, MagicList, Money, Life, MaxLife, Mana, MaxMana, BP, MaxBP, Shield, MaxShield, MapNumber, MapPosX, MapPosY, MapDir, PkCount, PkLevel, PkTime, MDate, LDate, CtlCode, DbVersion, Quest, ChatLimitTime, FruitPoint, EffectList, FruitAddPoint, FruitSubPoint, ResetCount, MasterResetCount, Kills, Deads, ItemStart, sell_cost, Resets, Grand_Resets, m_Grand_Resets, Active_char)
  VALUES
  ('${account}', '${charName}', 1, 0, ${charClass}, 0, 28, 20, 25, 10, 0,
   0x00, 0x00, 30000, 100, 100, 50, 50, 0, 0, 0, 0, 
   0, 125, 125, 0, 0, 0, 0, GETDATE(), GETDATE(), 0, 1, 
   0x00, 0, 0, 0x00, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)--`;

  const payload = "hopt=" + encodeURIComponent(sql);

  try {
    const res = await axios.post(
      url,
      payload,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );
    return { success: true, message: res.data || "OK" };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

module.exports = { createCharacter };
