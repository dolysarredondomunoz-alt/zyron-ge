#!/usr/bin/env bash
set -e

echo "Instalando dependencias del servidor..."
cd server
npm install

echo "Instalando dependencias del cliente..."
cd ../client
npm install

echo "Listo. Recuerda configurar .env y levantar Postgres con docker-compose." 
