#!/bin/bash

echo "================================"
echo "Система тестування студентів"
echo "================================"
echo ""

# Перевірка чи встановлений Python
if ! command -v python3 &> /dev/null; then
    echo "[ПОМИЛКА] Python не знайдено!"
    echo "Встановіть Python: sudo apt install python3 python3-pip"
    exit 1
fi

echo "[1/3] Встановлення залежностей..."
pip3 install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "[ПОМИЛКА] Не вдалося встановити залежності"
    exit 1
fi

echo ""
echo "[2/3] Запуск сервера..."
echo ""
echo "================================"
echo "Сервер запущено на http://localhost:5000"
echo "Натисніть Ctrl+C для зупинки"
echo "================================"
echo ""

# Відкриття браузера через 2 секунди (для Linux)
(sleep 2 && xdg-open http://localhost:5000 2>/dev/null) &

# Відкриття браузера для macOS
(sleep 2 && open http://localhost:5000 2>/dev/null) &

echo "[3/3] Сервер працює..."
python3 server.py
