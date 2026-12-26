@echo off
title Repair Rodiversal
echo.
echo   This makes Rodiversal check its tools again the next time it opens.
echo   Your videos, projects and notes are not touched.
echo.
del "%LOCALAPPDATA%\ReelStudio\tried-node.txt" "%LOCALAPPDATA%\ReelStudio\tried-claude.txt" "%LOCALAPPDATA%\ReelStudio\installed.txt" "%LOCALAPPDATA%\ReelStudio\remotion-installed.txt" 2>nul
echo   Done. Now open Rodiversal with the ROD icon.
pause
