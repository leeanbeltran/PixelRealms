// Reseñas de los juegos demo / indie - PixelRealm
// Las reseñas se guardan en el navegador (localStorage), no en un servidor.

const CLAVE_RESENAS_JUEGOS = "pixelrealm-resenas-juegos";

const formJuego = document.getElementById("form-resena-juego-indie");
const listaJuegos = document.getElementById("lista-resenas-juegos");
const sinResenasJuegos = document.getElementById("sin-resenas-juegos");
const mensajeJuego = document.getElementById("form-mensaje-juego");
const filtrosJuegos = document.getElementById("filtros-juegos");

let filtroJuegoActual = "todos";

// Lee las reseñas guardadas. Si hay un error, devuelve una lista vacía.
function cargarResenasJuegos() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_RESENAS_JUEGOS));
        return Array.isArray(datos) ? datos : [];
    } catch (error) {
        return [];
    }
}

// Guarda la lista completa de reseñas.
function guardarResenasJuegos(resenas) {
    try {
        localStorage.setItem(CLAVE_RESENAS_JUEGOS, JSON.stringify(resenas));
    } catch (error) {
        mostrarMensajeJuego("No se pudo guardar la reseña en este navegador.", "error");
    }
}

function mostrarMensajeJuego(texto, tipo) {
    mensajeJuego.textContent = texto;
    mensajeJuego.className = "form-mensaje " + (tipo === "error" ? "form-mensaje-error" : "form-mensaje-ok");
}

// Marca el botón de filtro que está activo.
function actualizarFiltrosActivos() {
    const botones = filtrosJuegos.querySelectorAll(".filtro-juego");
    botones.forEach(function (boton) {
        boton.classList.toggle("activo", boton.dataset.filtro === filtroJuegoActual);
    });
}

// Crea la tarjeta de una reseña usando textContent para evitar inyecciones.
function crearTarjetaJuego(resena) {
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
        eliminarResenaJuego(resena.id);
    });

    articulo.append(cabecera, autor, comentario, borrar);
    return articulo;
}

// Dibuja las reseñas, aplicando el filtro del juego seleccionado.
function renderizarResenasJuegos() {
    const resenas = cargarResenasJuegos();
    const visibles = filtroJuegoActual === "todos"
        ? resenas
        : resenas.filter(function (resena) {
            return resena.juego === filtroJuegoActual;
        });

    listaJuegos.textContent = "";
    sinResenasJuegos.hidden = visibles.length > 0;

    if (visibles.length === 0) {
        sinResenasJuegos.textContent = filtroJuegoActual === "todos"
            ? "Todavía no hay reseñas. ¡Sé el primero en dejar la tuya!"
            : "Todavía no hay reseñas de " + filtroJuegoActual + ". ¡Sé el primero!";
    }

    visibles.forEach(function (resena) {
        listaJuegos.appendChild(crearTarjetaJuego(resena));
    });
}

function eliminarResenaJuego(id) {
    const resenas = cargarResenasJuegos().filter(function (resena) {
        return resena.id !== id;
    });

    guardarResenasJuegos(resenas);
    renderizarResenasJuegos();
    mostrarMensajeJuego("Reseña eliminada.", "ok");
}

// Filtros: Todas / Atrapa el Pixel / Serpiente Neón / Memoria Pixel
filtrosJuegos.addEventListener("click", function (evento) {
    const boton = evento.target.closest(".filtro-juego");
    if (!boton) {
        return;
    }

    filtroJuegoActual = boton.dataset.filtro;
    actualizarFiltrosActivos();
    renderizarResenasJuegos();
});

// Envío del formulario: valida, guarda y vuelve a dibujar la lista.
formJuego.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const nombre = document.getElementById("nombre-juego").value.trim();
    const juego = document.getElementById("juego-resena").value;
    const puntuacion = document.getElementById("puntuacion-juego").value;
    const comentario = document.getElementById("comentario-juego").value.trim();

    if (!nombre || !juego || !puntuacion || !comentario) {
        mostrarMensajeJuego("Completa todos los campos para publicar tu reseña.", "error");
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

    const resenas = cargarResenasJuegos();
    resenas.unshift(nuevaResena);
    guardarResenasJuegos(resenas);

    // Al publicar, mostramos todas las reseñas para que se vea la nueva.
    filtroJuegoActual = "todos";
    actualizarFiltrosActivos();
    renderizarResenasJuegos();

    formJuego.reset();
    mostrarMensajeJuego("¡Gracias! Tu reseña se publicó correctamente.", "ok");
});

// Muestra las reseñas al cargar la página.
renderizarResenasJuegos();
