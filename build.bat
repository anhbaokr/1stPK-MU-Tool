@echo off
echo ==========================
echo 🧹 Xoa cache + build app
echo ==========================

:: Di chuyen den thu muc project
cd /d E:\webdatxetaxi\myapp

:: Xoa node_modules
if exist node_modules (
  echo Xoa node_modules...
  rd /s /q node_modules
)

:: Xoa build cu
if exist dist (
  echo Xoa dist...
  rd /s /q dist
)
if exist out (
  echo Xoa out...
  rd /s /q out
)

:: Xoa cache npm
echo Xoa npm cache...
npm cache clean --force

:: Cai lai package
echo Cai lai npm package...
npm install

:: Build lai app (neu dung electron-builder)
echo Build lai voi electron-builder...
npx electron-builder

:: Neu dung electron-packager thi dung dong nay thay the:
:: npx electron-packager . MyApp

echo ==========================
echo ✅ Da build xong!
echo ==========================

pause
