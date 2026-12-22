@echo off
setlocal
title Budgetly Android and Windows Build and Release
rem Run from the repository root, even when launched from Explorer or another folder.
pushd "%~dp0" || exit /b 1
where powershell.exe >nul 2>&1
if errorlevel 1 (
    echo Windows PowerShell is required.
    set "BUILD_EXIT=1"
    goto finish
)
where node.exe >nul 2>&1
if errorlevel 1 (
    echo Install Node.js 22.12+ or 24 LTS before building Budgetly.
    set "BUILD_EXIT=1"
    goto finish
)
node.exe -e "const [major,minor]=process.versions.node.split('.').map(Number);if(major<22 || (major===22 && minor<12)){console.error('Budgetly requires Node.js 22.12+ or 24 LTS.');process.exit(1)}"
if errorlevel 1 (
    set "BUILD_EXIT=1"
    goto finish
)
node.exe scripts\version.mjs --check
if errorlevel 1 (
    echo Run npm run version:sync after setting the release version in package.json.
    set "BUILD_EXIT=1"
    goto finish
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\release-android.ps1" %*
set "BUILD_EXIT=%ERRORLEVEL%"
:finish
popd
if not "%BUILD_EXIT%"=="0" echo See the diagnostics above for the step that stopped.
if not "%BUDGETLY_NO_PAUSE%"=="1" pause
exit /b %BUILD_EXIT%
