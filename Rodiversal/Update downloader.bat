@echo off
title Update downloader
echo Getting the newest link downloader...
"%LOCALAPPDATA%\ReelStudio\venv\Scripts\python.exe" -m pip install --upgrade "yt-dlp[default,deno]"
pause
