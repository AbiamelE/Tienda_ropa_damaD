# Sistema de Gestión para Tienda de Ropa para Dama

El sistema se desarrolló con:
- **Lenguaje:** Java 17  
- **Framework:** Spring Boot 3.3.4  
- **Base de datos:** SQL Server 2019 Express  
- **IDE:** Eclipse IDE for Java Developers 2024-12  
- **Gestor de dependencias:** Maven  

### Objetivo
Automatizar los procesos administrativos de una tienda de ropa, reduciendo errores manuales y mejorando la trazabilidad de operaciones de venta, inventario y control de clientes.
---
## Estructura del proyecto
src/main/java/com/tienda
├── clientes
│ ├── model
│ ├── dao
│ ├── service
│ └── controller
├── productos
│ ├── model
│ ├── dao
│ ├── service
│ └── controller
├── ventas
│ ├── model
│ ├── dao
│ ├── service
│ └── controller
├── apartados
│ ├── model
│ ├── dao
│ ├── service
│ └── controller
└── usuarios
├── model
├── dao
├── service
└── controller

---

## Módulos principales

### Clientes
Permite registrar, actualizar, eliminar y consultar clientes activos.  
**Endpoints:**  
`GET /api/clientes` – listar  
`POST /api/clientes` – crear  
`PUT /api/clientes/{id}` – actualizar  
`DELETE /api/clientes/{id}` – eliminar  

---

### Productos e Inventario
Administra productos, variantes (color/talla) y su inventario.  
**Endpoints:**  
`GET /api/productos` – listar productos  
`POST /api/productos` – crear  
`POST /api/productos/{id}/variantes` – agregar variantes  
`POST /api/productos/inventario/{idVariante}/ajustar` – ajustar existencias  

---

### Ventas
Registra ventas, descuenta inventario y genera movimientos de bitácora.  
**Endpoints:**  
`POST /api/ventas` – crear venta  
`GET /api/ventas/{id}` – consultar venta  

---

### Apartados y Abonos
Permite crear apartados, registrar abonos parciales y calcular saldo restante.  
**Endpoints:**  
`POST /api/apartados?idCliente={id}&total={total}` – crear apartado  
`POST /api/apartados/{id}/abonos?monto={valor}` – registrar abono  
`GET /api/apartados/{id}/saldo` – ver saldo  
`POST /api/apartados/{id}/cancelar` – cancelar  

---

### Usuarios y Roles
Gestión básica de usuarios del sistema con contraseñas cifradas y roles.  
**Endpoints:**  
`POST /api/usuarios?password=` – crear usuario  
`POST /api/usuarios/{id}/password` – cambiar contraseña  
`POST /api/usuarios/roles` – crear rol  
`POST /api/usuarios/{idUsuario}/roles/{idRol}` – asignar rol  
`GET /api/usuarios/{idUsuario}/roles` – ver roles  

---
