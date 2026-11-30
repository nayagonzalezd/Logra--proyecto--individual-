/* ==========================================================
   API.JS — Conexión del frontend con el backend de LOGRA

   Aquí están TODAS las llamadas fetch() al backend en un solo
   archivo. Las demás páginas (crear tarea, tablero, inicio)
   solo llaman a estas funciones.

   Para que funcione, el backend debe estar encendido en
   http://localhost:8080
   ========================================================== */

// Dirección base del API REST de tareas.
const API_TAREAS = "http://localhost:8080/api/tareas";


/* FUNCIÓN AUXILIAR
   Hace la petición con fetch() y revisa la respuesta.
   - Si el backend responde con error (400, 404...), lanza un error
     con el mensaje que envió el backend.
   - Si todo sale bien, devuelve los datos ya convertidos de JSON
     a objetos de JavaScript.
*/
function pedirAlServidor(url, opciones) {

    return fetch(url, opciones).then(function (respuesta) {

        // 204 = "sin contenido" (así responde DELETE). No hay JSON que leer.
        if (respuesta.status === 204) {
            return null;
        }

        // response.json() convierte el texto JSON en objetos de JavaScript.
        return respuesta.json().catch(function () {
            return null;
        }).then(function (datos) {

            // respuesta.ok es false cuando el código es 400, 404, 500...
            if (!respuesta.ok) {
                const mensaje = datos && datos.message
                    ? datos.message
                    : "Ocurrió un error en el servidor.";
                throw new Error(mensaje);
            }

            return datos;
        });
    });
}


// Opciones comunes para enviar JSON en el body de la petición.
function opcionesConJson(metodo, objeto) {
    return {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        // JSON.stringify() convierte el objeto de JavaScript en texto JSON.
        body: JSON.stringify(objeto)
    };
}


// GET /api/tareas -> devuelve la lista de todas las tareas.
function obtenerTareas() {
    return pedirAlServidor(API_TAREAS);
}

// GET /api/tareas/{id} -> devuelve una sola tarea.
function obtenerTareaPorId(id) {
    return pedirAlServidor(API_TAREAS + "/" + id);
}

// POST /api/tareas -> crea una tarea y devuelve la tarea guardada (con su id).
function crearTarea(tarea) {
    return pedirAlServidor(API_TAREAS, opcionesConJson("POST", tarea));
}

// PUT /api/tareas/{id} -> edita una tarea completa.
function actualizarTarea(id, tarea) {
    return pedirAlServidor(API_TAREAS + "/" + id, opcionesConJson("PUT", tarea));
}

// PATCH /api/tareas/{id}/estado -> cambia solo el estado.
function cambiarEstadoTarea(id, estado) {
    return pedirAlServidor(
        API_TAREAS + "/" + id + "/estado",
        opcionesConJson("PATCH", { estado: estado })
    );
}

// DELETE /api/tareas/{id} -> elimina una tarea.
function eliminarTarea(id) {
    return pedirAlServidor(API_TAREAS + "/" + id, { method: "DELETE" });
}

// Mensaje cuando fetch() ni siquiera logra comunicarse con el backend.
function mensajeDeError(error) {
    if (error instanceof TypeError) {
        return "No se pudo conectar con el servidor. " +
            "Verifica que el backend de LOGRA esté encendido (http://localhost:8080).";
    }

    return error.message;
}