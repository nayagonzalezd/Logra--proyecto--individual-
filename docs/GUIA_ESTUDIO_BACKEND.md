# Guía de estudio: Backend de LOGRA

Esta guía está escrita para que puedas **entender y sustentar** el backend de LOGRA. Léela en orden, y trata de explicarla en voz alta como si se la contaras a tu profesor.

---

## 1. ¿Qué construí?

Antes, LOGRA guardaba las tareas en el **localStorage del navegador**: los datos vivían solo en ese navegador, en ese computador, y se perdían si limpiabas el navegador.

Ahora LOGRA tiene un **backend**: un programa en Java (Spring Boot) que:

1. Recibe peticiones del frontend (crear, consultar, editar, eliminar tareas).
2. Aplica las reglas (por ejemplo, el nombre debe tener mínimo 8 caracteres).
3. Guarda y lee las tareas en una **base de datos MySQL**.

Así las tareas quedan guardadas de forma permanente y centralizada.

**Idea clave para explicarlo:**

> El frontend es lo que el usuario ve. El backend es el "cerebro" que decide y guarda. La base de datos es la "bodega" donde se guarda todo. El frontend y el backend se comunican con **fetch** enviando **JSON**.

```
 NAVEGADOR (Frontend)                SERVIDOR (Backend)                 MySQL
┌──────────────────┐   fetch/JSON   ┌───────────────────────────┐   ┌──────────┐
│ HTML + CSS + JS  │ ─────────────► │ Controller → Service →    │ ─►│ tabla    │
│ (pages/, js/)    │ ◄───────────── │ Repository  (Model)       │ ◄─│ "tareas" │
└──────────────────┘   respuesta    └───────────────────────────┘   └──────────┘
```

---

## 2. Estructura del backend

```
backend/
├── pom.xml                                  ← configuración de Maven (librerías)
└── src/main/
    ├── resources/
    │   └── application.properties           ← configuración (puerto, MySQL)
    └── java/com/logra/backend/
        ├── LograApplication.java            ← clase principal (arranca todo)
        ├── model/Tarea.java                 ← MODEL (la tarea = tabla)
        ├── repository/TareaRepository.java  ← REPOSITORY (habla con MySQL)
        ├── service/TareaService.java        ← SERVICE (reglas y lógica)
        └── controller/TareaController.java  ← CONTROLLER (endpoints REST)
```

Frontend (carpeta raíz del repo):

```
js/api.js            ← NUEVO: todas las llamadas fetch al backend
js/crear-tarea.js    ← MODIFICADO
js/tareas.js         ← MODIFICADO
js/inicio.js         ← MODIFICADO (solo el resumen de tareas)
pages/*.html         ← MODIFICADOS (solo agregan <script src="../js/api.js">)
```

---

## 3. ¿Qué hace cada archivo del backend?

### `pom.xml` (Maven)
Maven es la herramienta que **descarga las librerías** que necesita el proyecto y lo **compila y ejecuta**. El `pom.xml` es su lista de compras. Pedimos tres cosas:

- **spring-boot-starter-web**: para crear el API REST y el servidor web.
- **spring-boot-starter-data-jpa**: para guardar objetos Java en la base de datos sin escribir SQL.
- **mysql-connector-j**: el *driver*, el "traductor" entre Java y MySQL.

### `application.properties`
Es la configuración: en qué puerto corre (8080), cómo conectarse a MySQL (URL, usuario y contraseña) y que Hibernate cree la tabla automáticamente (`ddl-auto=update`).

### `LograApplication.java`
Tiene el método `main`, el punto de arranque de cualquier programa Java. La anotación `@SpringBootApplication` le dice a Spring: *"arranca el servidor y busca mis clases"*.

### `Tarea.java` — el MODEL
Representa **una tarea**. Es una clase normal de Java con atributos (`id`, `nombre`, `descripcion`, `asignado`, `fecha`, `estado`), constructores, getters y setters (programación orientada a objetos: encapsulamiento).

- `@Entity` → "esta clase es una tabla de la base de datos".
- `@Id` + `@GeneratedValue` → `id` es la llave primaria y MySQL la genera sola (1, 2, 3…).
- `@Column` → configura la columna (obligatoria, tamaño máximo).
- Cada objeto `Tarea` = una fila de la tabla `tareas`.

### `TareaRepository.java` — el REPOSITORY
Es una **interfaz** (sin código dentro). Al extender `JpaRepository<Tarea, Long>`, Spring genera automáticamente `save`, `findAll`, `findById`, `existsById` y `deleteById`. Es decir, hace el CRUD **sin escribir SQL**.

### `TareaService.java` — el SERVICE
Aquí está la **lógica**. Sus métodos: `listarTodas`, `buscarPorId`, `crear`, `actualizar`, `cambiarEstado`, `eliminar`.
También **valida** con las mismas reglas del formulario:

| Campo | Regla |
|-------|-------|
| nombre | 8 a 100 caracteres |
| descripcion | 15 a 500 caracteres |
| asignado | 8 a 100 caracteres |
| fecha | obligatoria |
| estado | `por-hacer`, `en-progreso` o `completada` |

Si algo está mal, lanza un error **400** (datos incorrectos). Si la tarea no existe, lanza un error **404** (no encontrado).

### `TareaController.java` — el CONTROLLER
Es la **puerta de entrada**: recibe las peticiones HTTP del frontend, llama al Service y devuelve JSON.

- `@RestController` → responde con JSON.
- `@RequestMapping("/api/tareas")` → todas las rutas empiezan así.
- `@GetMapping`, `@PostMapping`, `@PutMapping`, `@PatchMapping`, `@DeleteMapping` → qué método HTTP atiende cada función.
- `@PathVariable` → toma el `id` de la URL. `@RequestBody` → convierte el JSON recibido en un objeto Java.
- `@CrossOrigin` → permite que el frontend (otro puerto) llame al backend (explicado en la sección 9).

---

## 4. Cómo funcionan Controller, Service, Repository y Model

Piensa en un **restaurante**:

| Capa | En el restaurante | En LOGRA |
|------|-------------------|----------|
| **Controller** | El mesero: recibe el pedido y lo entrega | Recibe la petición de `fetch` y devuelve la respuesta |
| **Service** | El chef: decide cómo se prepara, rechaza pedidos imposibles | Valida las reglas (nombre ≥ 8 caracteres, estado válido…) |
| **Repository** | El encargado de la bodega: trae y guarda ingredientes | Guarda y busca en MySQL |
| **Model** | El plato / el ingrediente | La clase `Tarea` |

**¿Por qué separar en capas?** Porque cada clase tiene una sola responsabilidad: es más fácil de entender, de probar y de cambiar. Si mañana cambia la base de datos, solo toco el Repository; si cambia una regla, solo el Service.

**Regla de oro:** el Controller nunca habla con la base de datos directamente. El flujo siempre es: `Controller → Service → Repository → MySQL`.

---

## 5. ¿Cómo se conecta Java con MySQL?

1. En `application.properties` está la URL: `jdbc:mysql://localhost:3306/logra`
   (JDBC = la forma estándar en que Java habla con bases de datos).
2. El **driver** `mysql-connector-j` (en el `pom.xml`) traduce las órdenes de Java a MySQL.
3. **JPA/Hibernate** convierte objetos Java en filas: cuando llamo `tareaRepository.save(tarea)`, Hibernate genera el `INSERT INTO tareas ...` por mí (puedes verlo en la consola porque activé `show-sql`).
4. Con `ddl-auto=update`, Hibernate **crea la tabla `tareas`** leyendo la clase `Tarea`. Y con `createDatabaseIfNotExist=true`, MySQL crea la base `logra` si no existe.

---

## 6. Endpoints (rutas del API)

Un **endpoint** es una dirección del backend a la que el frontend le pide algo.

| Método | Ruta | Para qué sirve | Respuesta |
|--------|------|----------------|-----------|
| GET | `/api/tareas` | Consultar todas las tareas | 200 + lista JSON |
| GET | `/api/tareas/{id}` | Consultar una tarea por id | 200 + tarea / 404 |
| POST | `/api/tareas` | Crear una tarea | 201 + tarea creada / 400 |
| PUT | `/api/tareas/{id}` | Editar una tarea | 200 + tarea / 400 / 404 |
| PATCH | `/api/tareas/{id}/estado` | Cambiar solo el estado | 200 + tarea / 400 / 404 |
| DELETE | `/api/tareas/{id}` | Eliminar una tarea | 204 (sin contenido) / 404 |

Correspondencia con el CRUD: **C**reate = POST, **R**ead = GET, **U**pdate = PUT/PATCH, **D**elete = DELETE.

Ejemplo de JSON de una tarea:

```json
{
  "id": 1,
  "nombre": "Estudiar para el parcial",
  "descripcion": "Repasar Spring Boot y MySQL",
  "asignado": "Naya Gonzalez",
  "fecha": "2026-12-31",
  "estado": "por-hacer"
}
```

**Códigos de estado HTTP** (para explicarlos): 200 = todo bien · 201 = creado · 204 = hecho, sin nada que devolver · 400 = datos incorrectos · 404 = no existe.

**¿PUT o PATCH?** PUT reemplaza los datos completos de la tarea (editar). PATCH cambia solo una parte (el estado, cuando arrastro la tarjeta).

---

## 7. ¿Cómo se conecta el frontend con el backend?

Con **fetch** y **JSON**:

- `fetch(url)` es la función de JavaScript que hace una petición HTTP al backend.
- **JSON** es el formato de texto con el que se envían los datos.
  - `JSON.stringify(objeto)` → convierte un objeto de JavaScript en texto JSON (para **enviar**).
  - `respuesta.json()` → convierte el texto JSON recibido en objeto de JavaScript (para **leer**).
- `fetch` devuelve una **promesa**: algo que se resolverá cuando llegue la respuesta. Usamos `.then(...)` para "cuando llegue, haz esto" y `.catch(...)` para "si falla, haz esto".

Creé **un solo archivo, `js/api.js`**, con una función por cada operación (`obtenerTareas`, `crearTarea`, `actualizarTarea`, `cambiarEstadoTarea`, `eliminarTarea`). Así las demás páginas no repiten código de `fetch`.

### Archivos del frontend que modifiqué y por qué

| Archivo | Qué cambió | Por qué |
|---------|-----------|---------|
| `js/api.js` (nuevo) | Todas las llamadas `fetch` al backend | Centralizar la comunicación en un solo lugar |
| `js/crear-tarea.js` | Ya no usa `localStorage` ni `Date.now()` como id; ahora llama a `crearTarea()` | El id lo genera MySQL y la tarea se guarda en la base de datos |
| `js/tareas.js` | Carga las tareas con `obtenerTareas()`. Editar → `actualizarTarea()`, eliminar → `eliminarTarea()`, arrastrar a otra columna → `cambiarEstadoTarea()` | El tablero ahora lee y guarda en MySQL |
| `js/inicio.js` | El resumen ("tareas guardadas", "completadas", "próximas tareas") se calcula con las tareas del backend | Mostrar datos reales de la base de datos |
| `pages/crear-tarea.html`, `pages/tareas.html`, `pages/index.html` | Agregan `<script src="../js/api.js">` antes del script de la página | Para que esas páginas puedan usar las funciones de `api.js` |

**No cambié** el diseño, los estilos CSS ni el HTML visible. Los widgets de la página de inicio (pendientes rápidos, agua, notas y hábitos) **siguen usando localStorage**, porque no son las tareas del tablero y no hacen parte del backend de tareas.

Pequeño detalle: en el "Editar" agregué una validación de la fecha (formato `AAAA-MM-DD`), porque el backend necesita una fecha válida y esa edición usa ventanas `prompt`.

---

## 8. El recorrido de una tarea: desde que la creo hasta MySQL

1. En `crear-tarea.html` escribo los datos y pulso **Guardar tarea**.
2. `crear-tarea.js` captura el evento `submit`, lee los campos y los valida (igual que antes).
3. Crea el objeto `nuevaTarea` (sin id) y llama a `crearTarea(nuevaTarea)` de `api.js`.
4. `api.js` hace `fetch("http://localhost:8080/api/tareas", { method: "POST", body: JSON.stringify(...) })`.
5. El **Controller** (`@PostMapping`) recibe el JSON; Spring lo convierte en un objeto `Tarea` (`@RequestBody`).
6. El Controller llama a `tareaService.crear(tarea)`.
7. El **Service** valida las reglas. Si algo falla → error 400 con un mensaje. Si todo bien, limpia espacios y llama a `tareaRepository.save(tarea)`.
8. El **Repository** (JPA/Hibernate) ejecuta `INSERT INTO tareas ...` en **MySQL**. MySQL asigna el `id`.
9. La tarea guardada (ahora con `id`) vuelve por el mismo camino como JSON con código **201**.
10. En el navegador, `.then(...)` muestra "¡Tu tarea se guardó correctamente!" y redirige a `tareas.html`.
11. `tareas.js` llama a `obtenerTareas()` → `GET /api/tareas` → `findAll()` → `SELECT * FROM tareas` → el tablero muestra la tarea en su columna.

Si algo falla (backend apagado, datos inválidos), el `.catch(...)` muestra un `alert` con el mensaje.

---

## 9. ¿Qué es CORS y por qué existe `@CrossOrigin`?

El navegador, por seguridad, **bloquea** que una página servida desde un origen (por ejemplo `http://127.0.0.1:5500`, Live Server) llame a otro origen distinto (`http://localhost:8080`, el backend). A eso se le llama política **CORS**.
La anotación `@CrossOrigin(origins = "*")` en el Controller le dice al navegador: *"este backend permite peticiones desde otros orígenes"*. Con `"*"` permite cualquiera, algo cómodo para aprender; en un proyecto real se limitaría solo al dominio del frontend.

---

## 10. Cómo ejecutar el proyecto

### Requisitos
- **Java 17 o superior** (JDK) → comprueba con `java -version`.
- **Maven** → `mvn -v` (o usa tu IDE: IntelliJ / VS Code con Java, que ya lo traen).
- **MySQL** instalado y encendido (puerto 3306).
- **VS Code con la extensión Live Server** (para abrir el frontend).

### Paso a paso
1. **Enciende MySQL.** No necesitas crear la base: el backend la crea (`logra`).
2. **Revisa tu usuario y contraseña** en `backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.username=${DB_USER:root}
   spring.datasource.password=${DB_PASSWORD:root}
   ```
   Lo que está después de los `:` es el valor por defecto. Cambia `root` (contraseña) por la tuya, o define las variables de entorno `DB_USER` y `DB_PASSWORD`.
3. **Arranca el backend:**
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   (O ejecuta la clase `LograApplication` desde tu IDE.) Debe aparecer en consola `Started LograApplication` y verás el `create table tareas ...`.
4. **Abre el frontend:** clic derecho sobre `pages/index.html` → *Open with Live Server*.

Importante: el frontend **solo funciona con el backend encendido**. Si no, verás el aviso "No se pudo conectar con el servidor".

---

## 11. Cómo probarlo

### Desde la aplicación (lo más fácil)
1. Ve a **Nueva tarea**, llena el formulario y guarda → debe aparecer en el tablero.
2. Arrastra la tarjeta a otra columna → recarga la página (F5): **sigue en la nueva columna** (prueba de que está en MySQL y no en el navegador).
3. Edita y elimina una tarea.
4. En **Inicio**, revisa que el contador de tareas y "Próximas tareas" coincidan.
5. Apaga el backend y recarga: debe avisarte que no hay conexión.

### Desde la consola con curl (para probar solo el backend)
```bash
# Crear
curl -X POST http://localhost:8080/api/tareas -H "Content-Type: application/json" \
  -d '{"nombre":"Estudiar para el parcial","descripcion":"Repasar Spring Boot y MySQL","asignado":"Naya Gonzalez","fecha":"2026-12-31","estado":"por-hacer"}'

# Consultar todas / una
curl http://localhost:8080/api/tareas
curl http://localhost:8080/api/tareas/1

# Editar
curl -X PUT http://localhost:8080/api/tareas/1 -H "Content-Type: application/json" \
  -d '{"nombre":"Estudiar para el parcial final","descripcion":"Repasar Spring Boot y MySQL","asignado":"Naya Gonzalez","fecha":"2026-12-31","estado":"en-progreso"}'

# Cambiar estado
curl -X PATCH http://localhost:8080/api/tareas/1/estado -H "Content-Type: application/json" \
  -d '{"estado":"completada"}'

# Eliminar
curl -X DELETE http://localhost:8080/api/tareas/1
```
También puedes usar **Postman** o abrir `http://localhost:8080/api/tareas` en el navegador (solo sirve para GET).

### Ver los datos directamente en MySQL
```sql
USE logra;
SELECT * FROM tareas;
```

### Probar los errores (muy bueno para mostrar en la sustentación)
- POST con `"nombre":"corto"` → responde **400** con el mensaje de validación.
- `GET /api/tareas/9999` → responde **404** "No existe una tarea con id 9999".

---

## 12. Preguntas de sustentación y respuestas

**1. ¿Qué es un backend y por qué lo necesita LOGRA?**
Es la parte del sistema que corre en un servidor, aplica la lógica y guarda los datos. LOGRA lo necesita para que las tareas se guarden de forma permanente en una base de datos y no solo en el navegador (localStorage).

**2. ¿Qué es una API REST?**
Es una forma de comunicar programas usando HTTP. El backend expone *endpoints* (rutas) y usa los métodos GET, POST, PUT, PATCH y DELETE para consultar, crear, editar y eliminar recursos, normalmente respondiendo en JSON.

**3. Explica Controller, Service, Repository y Model.**
Model: la clase `Tarea` (tabla). Repository: guarda y busca en MySQL. Service: valida y decide la lógica. Controller: recibe las peticiones y devuelve las respuestas. El flujo es Controller → Service → Repository → MySQL.

**4. ¿Por qué separar el código en capas?**
Para que cada clase tenga una sola responsabilidad. Es más ordenado, más fácil de entender, probar y modificar sin dañar lo demás.

**5. ¿Qué es Maven y para qué sirve el `pom.xml`?**
Maven es una herramienta que gestiona dependencias y compila/ejecuta el proyecto. El `pom.xml` lista las librerías que se necesitan (Spring Web, JPA, driver de MySQL).

**6. ¿Qué es Spring Boot?**
Un framework de Java que simplifica crear aplicaciones: trae un servidor integrado y configura casi todo automáticamente, así me concentro en mi lógica.

**7. ¿Qué hace `@Entity`?**
Indica que la clase es una tabla en la base de datos. Cada objeto es una fila y cada atributo una columna.

**8. ¿Qué es JPA/Hibernate y por qué no escribiste SQL?**
JPA es el estándar de Java para asociar objetos con tablas, e Hibernate es quien lo implementa. Al usar `JpaRepository`, Spring genera las operaciones del CRUD (`INSERT`, `SELECT`, `UPDATE`, `DELETE`) por mí.

**9. ¿Cómo se conecta Java con MySQL?**
Con JDBC, usando la URL, usuario y contraseña de `application.properties` y el driver `mysql-connector-j` como traductor.

**10. ¿Qué significa `ddl-auto=update`?**
Que Hibernate crea la tabla si no existe y la ajusta si cambio el Model, sin borrar los datos existentes.

**11. ¿Qué es CRUD y cómo lo implementaste?**
Create, Read, Update, Delete. POST crea, GET consulta, PUT/PATCH edita y DELETE elimina; el Repository hace las operaciones reales en MySQL.

**12. ¿Diferencia entre PUT y PATCH?**
PUT envía la tarea completa para editarla; PATCH cambia solo una parte. Usé PATCH para el estado porque, al arrastrar una tarjeta, solo cambia ese dato.

**13. ¿Qué hacen `@PathVariable` y `@RequestBody`?**
`@PathVariable` toma el valor de la URL (el `id` en `/api/tareas/5`). `@RequestBody` convierte el JSON del cuerpo de la petición en un objeto Java.

**14. ¿Qué es JSON y cómo lo usas con `fetch`?**
Es un formato de texto para intercambiar datos. Con `JSON.stringify` convierto un objeto de JavaScript a texto para enviarlo, y con `respuesta.json()` convierto la respuesta en un objeto que puedo usar.

**15. ¿Qué es una promesa y para qué sirven `.then` y `.catch`?**
`fetch` no responde al instante: devuelve una promesa. `.then` se ejecuta cuando llega la respuesta, y `.catch` si ocurre un error (por ejemplo, backend apagado).

**16. ¿Qué es CORS y cómo lo resolviste?**
Es una protección del navegador que bloquea peticiones entre orígenes distintos (frontend y backend en puertos diferentes). Lo resolví con `@CrossOrigin` en el Controller.

**17. ¿Qué validaciones hace el backend y por qué si el frontend ya valida?**
Valida longitudes, fecha y estado. El frontend se puede saltar (cualquiera puede enviar una petición directa), así que el backend siempre debe validar; la validación del frontend solo mejora la experiencia del usuario.

**18. ¿Qué significan los códigos 200, 201, 204, 400 y 404?**
200 = bien; 201 = creado; 204 = hecho sin contenido; 400 = datos inválidos; 404 = no encontrado.

**19. ¿Qué es la inyección de dependencias?**
Spring crea los objetos (Service, Repository) y me los entrega en el constructor de la clase que los necesita, en vez de crearlos yo con `new`.

**20. ¿Qué pasó con localStorage?**
Las tareas ya no se guardan allí: todo va a MySQL a través del backend. Solo los widgets de la página de inicio (pendientes rápidos, agua, notas y hábitos) siguen en localStorage porque no son parte de las tareas del tablero.

**21. ¿Qué pasaría si el backend está apagado?**
El `fetch` falla, entra al `.catch` y se muestra un mensaje que indica que no se pudo conectar con el servidor.

**22. ¿Cómo mejorarías el proyecto en el futuro?**
Con autenticación de usuarios, para que cada persona vea solo sus tareas; con validaciones más completas; con pruebas automáticas; y limitando CORS solo al dominio del frontend. (Son ideas a futuro: todavía no las he estudiado.)

---

## 13. Posibles errores al ejecutar y cómo resolverlos

| Síntoma | Causa probable | Solución |
|---------|---------------|----------|
| `Access denied for user 'root'` al arrancar | Contraseña de MySQL incorrecta | Corrige `DB_PASSWORD` o `application.properties` |
| `Communications link failure` | MySQL apagado o puerto distinto | Enciende MySQL; verifica el puerto 3306 |
| `Port 8080 was already in use` | Otro programa usa el puerto 8080 | Ciérralo o cambia `server.port` (y `API_TAREAS` en `js/api.js`) |
| El frontend dice "No se pudo conectar con el servidor" | Backend apagado | Arranca el backend |
| Error CORS en la consola del navegador | Backend apagado o `@CrossOrigin` quitado | Verifica que el backend corre y que el Controller tiene `@CrossOrigin` |
| `release version 17 not supported` | JDK anterior a 17 | Instala JDK 17 o superior |
| El tablero aparece vacío tras el cambio | Tus tareas viejas estaban en localStorage | Es normal: crea tareas nuevas; ahora viven en MySQL |
