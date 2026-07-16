Write-Host "Instalando dependencias del servidor..."
Set-Location -Path "server"

npm install

Write-Host "Instalando dependencias del cliente..."
Set-Location -Path "..\client"
npm install

Write-Host "Instalación completa. Configure .env y ejecute docker-compose up -d"
