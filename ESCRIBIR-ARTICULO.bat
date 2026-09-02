@echo off
chcp 65001 >nul
title Escribir articulo - Platinum
cd /d "%~dp0"

echo.
echo   Abriendo el editor del blog...
echo.

rem Enciende el servidor solo si no esta corriendo
netstat -ano | findstr ":4321" >nul
if errorlevel 1 (
    echo   Encendiendo el servidor...
    start "Platinum - Servidor (NO CERRAR esta ventana)" cmd /k "node server.js"
    timeout /t 3 /nobreak >nul
)

start "" "http://localhost:4321/blog/editor.html"

echo   Listo. En el navegador: ingresa la clave y escribi tu articulo.
echo.
timeout /t 5 /nobreak >nul
