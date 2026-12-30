@echo off
title Lukas Othen Portfolio - Local Dev Server
cd /d "%~dp0"
echo Starting Vite dev server on http://localhost:5173 ...
call npm.cmd run dev
pause
