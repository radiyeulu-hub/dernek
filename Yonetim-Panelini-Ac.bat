@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==============================================================
echo   Gonul Koprusu - Otomatik GitHub Push Yonetim Paneli
echo ==============================================================
echo   Tarayicida acilan panelden yaptiginiz her haber ekleme,
echo   duzenleme ve silme islemi otomatik olarak GitHub'a push edilir!
echo   Isleminiz bitene kadar bu siyah pencereyi acik tutun.
echo ==============================================================
start "" "http://localhost:3000/admin/dashboard.html"
node server.js
pause
