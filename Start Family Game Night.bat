@echo off
title Family Game Night
cd /d "%~dp0app" || goto failed
if not exist node.exe goto failed
set "PORT=4317"
echo Keep this window open while you play.
echo Three games - Explain Yourself, The Price Is Probably Wrong, Trivia Night
echo Close this window when you are finished.
".\node.exe" launch.cjs
pause
exit /b
:failed
echo Please extract the entire ZIP before starting Family Game Night.
pause
