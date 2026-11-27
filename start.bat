@echo off
title SwiftServe POS Server
cd /d "%~dp0"
if not exist node_modules (
  echo Installing the server piece (once)...
  call npm install
)
node server.js
pause
