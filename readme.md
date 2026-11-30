## LOGRA — Gestor de tareas
Organiza tus ideas. Cumple tus metas

**LOGRA** 
Es una aplicación web diseñada para organizar tareas, administrar pendientes y hacer seguimiento al progreso de las actividades de manera sencilla y mas práctica.

## Objetivo
Facilitar la planificación y organización de las tareas diarias mediante una interfaz clara y fácil de usar.

## Tecnologías
- HTML
- CSS
- JavaScript (fetch y JSON)
- Bootstrap
- Java 17 + Spring Boot (API REST)
- Maven
- MySQL

## Funcionalidades proyectadas
- Crear tareas.
- Consultar tareas pendientes.
- Organizar tareas por estado.
- Marcar tareas como completadas.

## Estructura del proyecto
```
css/ js/ pages/ images/   -> Frontend (HTML, CSS y JavaScript)
backend/                  -> Backend (Spring Boot + Maven + MySQL)
docs/GUIA_ESTUDIO_BACKEND.md -> Guía para entender y sustentar el backend
```

## Cómo ejecutar LOGRA
1. Ten MySQL encendido (puerto 3306).
2. Revisa usuario y contraseña en `backend/src/main/resources/application.properties`
   (o define las variables de entorno `DB_USER` y `DB_PASSWORD`).
3. Backend: `cd backend` y luego `mvn spring-boot:run` (queda en http://localhost:8080).
4. Frontend: abre `pages/index.html` con Live Server (VS Code).

Más detalles en `docs/GUIA_ESTUDIO_BACKEND.md`.

## API REST
| Método | Ruta | Para qué sirve |
|--------|------|----------------|
| GET | /api/tareas | Consultar todas las tareas |
| GET | /api/tareas/{id} | Consultar una tarea |
| POST | /api/tareas | Crear una tarea |
| PUT | /api/tareas/{id} | Editar una tarea |
| PATCH | /api/tareas/{id}/estado | Cambiar el estado |
| DELETE | /api/tareas/{id} | Eliminar una tarea |

## Estado del proyecto
En desarrollo.