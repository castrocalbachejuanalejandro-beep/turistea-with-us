@echo off
setlocal
set "app=%~dp0presentar.cjs"
if not exist "%app%" set "app=%~dp0Turistea-Orbita-v18\presentar.cjs"
if not exist "%app%" (echo Conserva el iniciador junto a la carpeta Turistea-Orbita-v18. & pause & exit /b 1)
if not exist "%ProgramFiles%\nodejs\node.exe" (echo Se necesita Node.js en este equipo. & pause & exit /b 1)
"%ProgramFiles%\nodejs\node.exe" "%app%" --abrir
if errorlevel 1 pause
