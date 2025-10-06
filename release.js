// release.js
const { execSync } = require("child_process");
const fs = require("fs");

function run(cmd) {
  console.log("👉 " + cmd);
  execSync(cmd, { stdio: "inherit", shell: true });
}

async function release(type) {
  try {
    console.log(`🚀 Bắt đầu release (${type})...`);

    // tăng version (patch/minor/major)
    run(`npm version ${type} --no-git-tag-version`);

    // commit + push code
    run("git add .");
    run('git commit -m "auto release" || echo No changes to commit');
    run("git push");

    // build + publish
    run("node build.js");

    console.log("✅ Release + Build + Publish thành công!");
  } catch (e) {
    console.error("❌ Lỗi release:", e.message);
  }
}

// lấy tham số từ command line
const type = process.argv[2] || "patch";
release(type);
