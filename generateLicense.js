const jwt = require("jsonwebtoken");

const SECRET = "KEY_BÍ_MẬT_CỦA_BẠN"; // phải giống với renderer.js

function generateLicense(machineId, daysValid = 30) {
  const expireAt = new Date();
  expireAt.setDate(expireAt.getDate() + daysValid);

  const payload = {
    machineId,
    expireAt: expireAt.toISOString(),
  };

  return jwt.sign(payload, SECRET);
}

// Ví dụ
const machineId = "PUT_MACHINE_ID_CUA_USER_VAO_DAY"; 
const key = generateLicense(machineId, 30);
console.log("License Key:", key);
