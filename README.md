# README.md

# Aplicación de Recetas y Datos

Una aplicación backend construida con Node.js y Express que gestiona autenticación de usuarios, datos personales y una base de datos de recetas.

## 📋 Descripción del Proyecto

Este proyecto es una API REST que proporciona funcionalidades para:
- **Autenticación**: Registro e inicio de sesión de usuarios
- **Gestión de Datos**: Almacenamiento y consulta de datos personales
- **Recetas**: Gestión completa de recetas culinarias

## 📁 Estructura del Proyecto

```
.
├── .env                 # Variables de entorno
├── .gitignore          # Archivos a ignorar en Git
├── db.js               # Configuración de base de datos
├── index.js            # Archivo principal de la aplicación
├── package.json        # Dependencias y scripts
├── controllers/        # Lógica de negocio
│   ├── authController.js      # Controlador de autenticación
│   ├── datosController.js     # Controlador de datos
│   └── recetasController.js   # Controlador de recetas
├── middleware/         # Middleware personalizado
│   └── auth.js         # Middleware de autenticación
└── routes/             # Definición de rutas
    ├── auth.js         # Rutas de autenticación
    ├── datosRouter.js  # Rutas de datos
    └── recetasRouter.js # Rutas de recetas
```

## 🚀 Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <tu-repositorio>
   cd <nombre-del-proyecto>
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   Crear un archivo `.env` con las siguientes variables:
   ```
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=tu_contraseña
   DB_NAME=tu_base_datos
   JWT_SECRET=tu_clave_secreta
   ```

4. **Iniciar la aplicación**
   ```bash
   npm run dev
   ```

## 🔧 Configuración

### Base de Datos
La configuración de la base de datos se encuentra en [db.js](db.js).

### Autenticación
El middleware de autenticación se encuentra en [middleware/auth.js](middleware/auth.js).

## 📚 Endpoints Principales

### Autenticación
- `POST /auth/register` - Registrar nuevo usuario
- `POST /auth/login` - Iniciar sesión

### Datos
- `GET /datos` - Obtener datos
- `POST /datos` - Crear datos
- `PUT /datos/:id` - Actualizar datos

### Recetas
- `GET /recetas` - Listar todas las recetas

## 📦 Dependencias

Ver archivo [package.json](package.json) para la lista completa de dependencias.

Dependencias típicas:
- `express` - Framework web
- `mysql` o `mongoose` - Base de datos
- `jsonwebtoken` - Autenticación con JWT
- `dotenv` - Gestión de variables de entorno
- `bcrypt` - Encriptación de contraseñas

## 🔐 Seguridad

- Las contraseñas se encriptan usando bcrypt
- La autenticación se realiza mediante JWT tokens
- El middleware de autenticación protege las rutas sensibles
- Las variables sensibles se almacenan en `.env`

## 🛠️ Scripts Disponibles

```bash
npm start      
npm test       
npm run dev   
```