# 🌌 The Mandalorian - Sistema de Alquileres de capitulos 

Este proyecto es una aplicación de gestión de alquileres de capítulos de la serie *The Mandalorian*. Utiliza **Redis** como base de datos NoSQL para gestionar estados en tiempo real (Disponible, Reservado, Alquilado) mediante el uso de **TTLs (Time To Live)**.

## 🛠️ Tecnologías Utilizadas
* **Backend:** Node.js + Express
* **Frontend:** React (Hooks) + Tailwind CSS
* **Base de Datos:** Redis (Hashes y Key Expiration)
* **Infraestructura:** Docker & Docker Compose
* **Imagen Base:** `node:current-alpine3.22`

## 🚀 Requisitos Previos
* Tener instalado [Docker](https://www.docker.com/) y Docker Compose.

## 📦 Instalación y Ejecución

Pasos a seguir para levantar el entorno completo en tu equipo:

### 1. Clonar el repositorio
```bash
git clone https://github.com/donatodebattista/mandalorian-API.git
cd mandalorian-API
```

### 2. Levantar los contenedores
```bash
docker-compose up --build -d
```

### 3. Cargar la base de datos (Seed)
Una vez que los contenedores estén corriendo, ejecute el siguiente comando para cargar los capítulos de las 3 temporadas en Redis:

```bash
docker exec -it mandalorian-app node src/data/seed.js
```

### 4. Acceder a la aplicación
Abra su navegador en: http://localhost:3000