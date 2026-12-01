// Reseñas de la comunidad - PixelRealm
// Las reseñas se guardan en el navegador (localStorage), no en un servidor.

const CLAVE_RESENAS = "pixelrealm-resenas";

const formResena = document.getElementById("form-resena");
const listaResenas = document.getElementById("lista-resenas");
const sinResenas = document.getElementById("sin-resenas");
const formMensaje = document.getElementById("form-mensaje");

// Lee las reseñas guardadas. Si hay un error, devuelve una lista vacía.
function cargarResenas() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_RESENAS));
        return Array.isArray(datos) ? datos : [];
    } catch (error) {
        return [];
    }
}

// Guarda la lista completa de reseñas.
function guardarResenas(resenas) {
    try {
        localStorage.setItem(CLAVE_RESENAS, JSON.stringify(resenas));
    } catch (error) {
        mostrarMensaje("No se pudo guardar la reseña en este navegador.", "error");
    }
}

function mostrarMensaje(texto, tipo) {
    formMensaje.textContent = texto;
    formMensaje.className = "form-mensaje " + (tipo === "error" ? "form-mensaje-error" : "form-mensaje-ok");
}

// Crea el HTML de una reseña usando textContent para evitar inyecciones.
function crearTarjetaResena(resena) {
    const articulo = document.createElement("article");
    articulo.className = "detalle-item resena-comunidad-item";

    const cabecera = document.createElement("div");
    cabecera.className = "resena-cabecera";

    const titulo = document.createElement("h3");
    titulo.textContent = resena.juego;

    const puntuacion = document.createElement("span");
    puntuacion.className = "resena-puntuacion";
    puntuacion.textContent = resena.puntuacion + " / 10";

    cabecera.append(titulo, puntuacion);

    const autor = document.createElement("p");
    autor.className = "resena-autor";
    autor.textContent = "Por " + resena.nombre + " · " + resena.fecha;

    const comentario = document.createElement("p");
    comentario.className = "resena-comentario";
    comentario.textContent = resena.comentario;

    const borrar = document.createElement("button");
    borrar.type = "button";
    borrar.className = "resena-borrar";
    borrar.textContent = "Eliminar";
    borrar.setAttribute("aria-label", "Eliminar la reseña de " + resena.juego);
    borrar.addEventListener("click", function () {
        eliminarResena(resena.id);
    });

    articulo.append(cabecera, autor, comentario, borrar);
    return articulo;
}

// Dibuja todas las reseñas guardadas en pantalla.
function renderizarResenas() {
    const resenas = cargarResenas();

    listaResenas.textContent = "";
    sinResenas.hidden = resenas.length > 0;

    resenas.forEach(function (resena) {
        listaResenas.appendChild(crearTarjetaResena(resena));
    });
}

function eliminarResena(id) {
    const resenas = cargarResenas().filter(function (resena) {
        return resena.id !== id;
    });

    guardarResenas(resenas);
    renderizarResenas();
    mostrarMensaje("Reseña eliminada.", "ok");
}

// Envío del formulario: valida, guarda y vuelve a dibujar la lista.
formResena.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const juego = document.getElementById("juego").value.trim();
    const puntuacion = document.getElementById("puntuacion").value;
    const comentario = document.getElementById("comentario").value.trim();

    if (!nombre || !juego || !puntuacion || !comentario) {
        mostrarMensaje("Completa todos los campos para publicar tu reseña.", "error");
        return;
    }

    const nuevaResena = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        nombre: nombre,
        juego: juego,
        puntuacion: puntuacion,
        comentario: comentario,
        fecha: new Date().toLocaleDateString("es-MX", {
            day: "numeric",
            month: "long",
            year: "numeric"
        })
    };

    const resenas = cargarResenas();
    resenas.unshift(nuevaResena);
    guardarResenas(resenas);

    renderizarResenas();
    formResena.reset();
    mostrarMensaje("¡Gracias! Tu reseña se publicó correctamente.", "ok");

    document.getElementById("nombre").focus();
});

// Muestra las reseñas al cargar la página.
renderizarResenas();
