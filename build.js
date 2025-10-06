// build.js
const fs = require("fs-extra");
const path = require("path");
const { execSync } = require("child_process");
const JavaScriptObfuscator = require("javascript-obfuscator");

const rootDir = __dirname; // thư mục gốc dự án
const tempDir = path.join(rootDir, "../src_temp");
const backupDir = path.join(rootDir, "../backup_src");

async function backupSource() {
  console.log("📂 Tạo backup source gốc...");
  await fs.remove(backupDir);
  await fs.copy(rootDir, backupDir, {
    filter: (src) => !/node_modules|dist|build|src_temp|backup_src/.test(src),
  });
}

async function prepareTemp() {
  console.log("📂 Tạo bản copy source (bỏ qua node_modules, dist, build)...");
  await fs.remove(tempDir);
  await fs.copy(rootDir, tempDir, {
    filter: (src) => !/node_modules|dist|build|src_temp|backup_src/.test(src),
  });
}

async function obfuscateFiles(dir) {
  const files = await fs.readdir(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = await fs.stat(filePath);

    if (stat.isDirectory()) {
      await obfuscateFiles(filePath);
    } else if (file.endsWith(".js")) {
      const code = await fs.readFile(filePath, "utf8");
      const obfuscated = JavaScriptObfuscator.obfuscate(code, {
        compact: true,
        controlFlowFlattening: true,
      });
      await fs.writeFile(filePath, obfuscated.getObfuscatedCode(), "utf8");
      console.log("🔒 Obfuscated:", filePath);
    }
  }
}

async function copyObfuscatedBack() {
  console.log("📂 Ghi đè source gốc bằng code obfuscate...");
  await fs.copy(tempDir, rootDir, {
    overwrite: true,
    filter: (src) => !/node_modules|dist|build|src_temp|backup_src/.test(src),
  });
}

async function buildApp() {
  console.log("📦 Đang build app và publish lên GitHub...");
  execSync("npx electron-builder --win --publish always", {
    stdio: "inherit",   // vẫn hiển thị log trong terminal
    windowsHide: true   // ngăn mở cửa sổ cmd mới
  });
}

async function restoreSource() {
  console.log("♻️ Khôi phục source gốc từ backup...");
  await fs.copy(backupDir, rootDir, { overwrite: true });
  await fs.remove(tempDir);
  await fs.remove(backupDir);
}

async function build() {
  try {
    console.log("🚀 Bắt đầu quá trình build...");
    await backupSource();
    await prepareTemp();
    console.log("🔒 Đang obfuscate code...");
    await obfuscateFiles(tempDir);
    await copyObfuscatedBack();
    await buildApp();
    await restoreSource();
    console.log("✅ Build + Publish hoàn tất!");
  } catch (err) {
    console.error("❌ Lỗi build:", err);
    await restoreSource();
  }
}

build();
