@echo off
setlocal EnableExtensions
title Rodiversal
cd /d "%~dp0"
if not exist "app\server.py" goto zipped
set "PYTHONUTF8=1"
set "HF_HUB_DISABLE_SYMLINKS_WARNING=1"
rem  Same tools folder as Reel Studio, so nothing is downloaded twice.
set "HOME_DIR=%LOCALAPPDATA%\ReelStudio"
set "VENV=%HOME_DIR%\venv"
if not exist "%VENV%\Scripts\python.exe" goto setup
fc /b "app\requirements.txt" "%HOME_DIR%\installed.txt" >nul 2>&1
if errorlevel 1 goto packages
goto run

:setup
echo.
echo   Setting up Rodiversal. This happens once and can take 10 minutes or more.
echo   Please keep this window open.
echo.
if not exist "%HOME_DIR%" mkdir "%HOME_DIR%"
set "PY="
for %%V in (3.12 3.13 3.11 3.10) do if not defined PY call :try %%V
if defined PY goto venv
echo   Installing Python...
winget install -e --id Python.Python.3.12 --scope user --silent --accept-package-agreements --accept-source-agreements
if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" set "PY="%LOCALAPPDATA%\Programs\Python\Python312\python.exe""
if not defined PY call :try 3.12
if not defined PY goto nopython

:venv
%PY% -m venv "%VENV%"
if errorlevel 1 goto failed

:packages
echo   [1 of 4] Python tools: FFmpeg, Whisper and yt-dlp...
"%VENV%\Scripts\python.exe" -m pip install --disable-pip-version-check --upgrade -r "app\requirements.txt"
if errorlevel 1 goto failed
copy /y "app\requirements.txt" "%HOME_DIR%\installed.txt" >nul

:run
rem  Put a ROD shortcut on the desktop. It opens Rodiversal with no window.
set "RV_EXE=%VENV%\Scripts\pythonw.exe"
set "RV_APP=%~dp0app\launch.pyw"
set "RV_DIR=%~dp0"
set "RV_ICO=%HOME_DIR%\rod.ico"
set "RV_WAS="
copy /y "app\rod.ico" "%RV_ICO%" >nul 2>&1
if exist "%HOME_DIR%\shortcut2.txt" set /p RV_WAS=<"%HOME_DIR%\shortcut2.txt"
if "%RV_WAS%"=="%RV_APP%" goto tools
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $d=[Environment]::GetFolderPath('Desktop'); $s=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $d 'Rodiversal.lnk')); $q=[char]34; $s.TargetPath=$env:RV_EXE; $s.Arguments=$q+$env:RV_APP+$q; $s.WorkingDirectory=$env:RV_DIR; $s.IconLocation=$env:RV_ICO; $s.WindowStyle=1; $s.Description='Rodiversal photo and video editor'; $s.Save()"
if errorlevel 1 goto tools
>"%HOME_DIR%\shortcut2.txt" echo(%RV_APP%
echo   A ROD shortcut is on your desktop. Use it to open Rodiversal next time.

:tools
set "PATH=%VENV%\Scripts;%PATH%;%ProgramFiles%\nodejs;%LOCALAPPDATA%\Microsoft\WinGet\Links;%USERPROFILE%\.local\bin"
set "RODIVERSAL_REMOTION=%HOME_DIR%\remotion"
rem  These extras never stop the editor from opening. If one fails, the editor says so.
where node >nul 2>&1
if not errorlevel 1 goto remotion
if exist "%HOME_DIR%\tried-node.txt" goto remotion
echo   [2 of 4] Node.js...
winget install -e --id OpenJS.NodeJS.LTS --silent --accept-package-agreements --accept-source-agreements
echo tried>"%HOME_DIR%\tried-node.txt"

:remotion
where node >nul 2>&1
if errorlevel 1 goto claude
robocopy "app\remotion" "%RODIVERSAL_REMOTION%" /E /XD node_modules /NFL /NDL /NJH /NJS /NP >nul
if not exist "%RODIVERSAL_REMOTION%\node_modules\remotion" goto getremotion
fc /b "app\remotion\package.json" "%HOME_DIR%\remotion-installed.txt" >nul 2>&1
if not errorlevel 1 goto claude
:getremotion
echo   [3 of 4] Remotion...
pushd "%RODIVERSAL_REMOTION%"
call npm install --no-audit --no-fund --loglevel=error
if not errorlevel 1 copy /y package.json "%HOME_DIR%\remotion-installed.txt" >nul
popd

:claude
if exist "%HOME_DIR%\tried-claude.txt" goto open
where claude >nul 2>&1
if not errorlevel 1 goto obsidian
echo   [4 of 4] Claude Code and Obsidian...
winget install -e --id Anthropic.ClaudeCode --silent --accept-package-agreements --accept-source-agreements
:obsidian
if not exist "%LOCALAPPDATA%\Programs\Obsidian\Obsidian.exe" if not exist "%LOCALAPPDATA%\Obsidian\Obsidian.exe" winget install -e --id Obsidian.Obsidian --silent --accept-package-agreements --accept-source-agreements
echo tried>"%HOME_DIR%\tried-claude.txt"

:open
echo   Opening Rodiversal. This window closes by itself.
start "" "%RV_EXE%" "%RV_APP%"
timeout /t 4 /nobreak >nul
exit /b 0

:try
py -%1 -c "import sys" >nul 2>&1
if not errorlevel 1 set "PY=py -%1"
exit /b 0

:zipped
echo.
echo   Unzip the folder first: right-click the zip, choose "Extract All",
echo   then open "Start Rodiversal" from the new folder.
goto wait
:nopython
echo.
echo   Python couldn't be installed automatically.
echo   Get Python 3.12 from https://www.python.org/downloads/ and open this again.
goto wait
:failed
echo.
echo   Setup didn't finish. Check your internet and open this again.
echo   If it keeps happening, send Claude a picture of this window.
goto wait
:wait
echo.
pause
exit /b 1
