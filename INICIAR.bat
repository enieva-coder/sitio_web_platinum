@echo off
chcp 65001 >nul
title Platinum Ciberseguridad
cd /d "%~dp0"

echo.
echo   ============================================
echo      PLATINUM CIBERSEGURIDAD  -  Iniciar
echo   ============================================
echo.

rem ¿Ya hay un servidor escuchando en el puerto 4321?
netstat -ano | findstr ":4321" >nul
if errorlevel 1 (
    echo   Encendiendo el servidor...
    start "Platinum - Servidor (NO CERRAR esta ventana)" cmd /k "node server.js"
    timeout /t 3 /nobreak >nul
) else (
    echo   El servidor ya estaba encendido.
)

echo   Abriendo el sitio en el navegador...
start "" "http://localhost:4321/index.html"

echo.
echo   Listo. Direcciones utiles:
echo.
echo     Sitio    ^>  http://localhost:4321/index.html
echo     Blog     ^>  http://localhost:4321/blog/index.html
echo     Escribir ^>  http://localhost:4321/blog/editor.html
echo.
echo   Para APAGAR todo, cerra la ventana
echo   "Platinum - Servidor (NO CERRAR esta ventana)".
echo.
timeout /t 7 /nobreak >nul
