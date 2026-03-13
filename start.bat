@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

set "ROOT=%~dp0"
set "ROOT=%ROOT:~0,-1%"
set "BACKEND=%ROOT%\back_xaxaton2025"
set "FRONTEND=%ROOT%\frontend-MyAfisha"

echo ============================================================
echo   MyAfisha - Запуск проекта с нуля
echo ============================================================
echo.

:: 1. Docker
echo [1/7] Проверка Docker...
where docker >nul 2>&1
if %errorlevel% neq 0 (
    echo   ОШИБКА: Docker не найден. Установите Docker Desktop.
    goto :error
)
echo   OK
echo.

:: 2. Backend .env
echo [2/7] Настройка бэкенда...
set "BE_ENV=%BACKEND%\.env"
if not exist "%BE_ENV%" (
    copy "%BACKEND%\env.template" "%BE_ENV%" >nul 2>&1
    echo   Создан .env из env.template
) else (
    echo   .env уже есть
)
pushd "%BACKEND%"
powershell -NoProfile -Command "if (Test-Path .env) { (Get-Content .env) -replace 'localhost:5173', 'localhost:5174' | Set-Content .env }"
popd
echo.

:: 3. Uploads
echo [3/7] Папки uploads...
if not exist "%BACKEND%\uploads\events" mkdir "%BACKEND%\uploads\events"
if not exist "%BACKEND%\uploads\avatars" mkdir "%BACKEND%\uploads\avatars"
echo   OK
echo.

:: 4. Frontend .env
echo [4/7] Настройка фронтенда...
set "FE_ENV=%FRONTEND%\.env"
if not exist "%FE_ENV%" (
    echo VITE_BASE_API_URL=/api> "%FE_ENV%"
    echo   Создан .env
) else (
    echo   .env уже есть
)
echo.

:: 5. npm install
echo [5/7] npm install...
pushd "%FRONTEND%"
call npm install
if %errorlevel% neq 0 (
    echo   ОШИБКА: npm install
    popd
    goto :error
)
popd
echo   OK
echo.

:: 6. Docker Compose
echo [6/7] Docker (PostgreSQL + бэкенд)...
pushd "%BACKEND%"
docker compose up -d --build
if %errorlevel% neq 0 (
    echo   ОШИБКА: docker compose
    popd
    goto :error
)
docker compose up -d --force-recreate app
popd
echo   Контейнеры запущены
echo   Ожидание готовности бэкенда...
set "RETRIES=0"
:wait_backend
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:8081/health' -UseBasicParsing -TimeoutSec 3; exit [int]($r.StatusCode -ne 200) } catch { exit 1 }" >nul 2>&1
if %errorlevel% equ 0 goto :backend_ready
set /a RETRIES+=1
if %RETRIES% geq 20 (
    echo   ОШИБКА: Бэкенд не отвечает за 60 сек. Проверьте логи: docker logs bekend-app
    goto :error
)
ping -n 2 127.0.0.1 >nul 2>&1
goto :wait_backend
:backend_ready
echo   Бэкенд готов
echo.

:: 7. Frontend dev
echo [7/7] Запуск фронтенда...
echo.
echo ============================================================
echo   Готово!
echo ============================================================
echo   Открывайте: http://localhost:5174
echo   API:        http://localhost:8081/api
echo   Health:     http://localhost:8081/health
echo   Админ:      admin@admin.com / Admin123!
echo.
echo ============================================================
echo.

start "MyAfisha" /d "%FRONTEND%" cmd /k "npm run dev"

echo Фронтенд в отдельном окне.
pause
goto :eof

:error
echo.
pause
exit /b 1
