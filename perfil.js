// Perfil de usuario - PixelRealm
// El perfil se guarda en el navegador (localStorage). La contraseña no se almacena.

const CLAVE_PERFIL = "pixelrealm-perfil";
const CLAVE_SESION_PERFIL = "pixelrealm-sesion-perfil";

const panelRegistro = document.getElementById("perfil-registro");
const panelVista = document.getElementById("perfil-vista");
const bloqueCuenta = document.getElementById("perfil-cuenta-guardada");
const formWrapper = document.getElementById("perfil-form-wrapper");
const formPerfil = document.getElementById("form-perfil");
const mensajePerfil = document.getElementById("perfil-mensaje");
const tituloFormPerfil = document.getElementById("perfil-form-titulo");

let editandoPerfil = false;

// Lee el perfil guardado. Si no existe o hay un error, devuelve null.
function cargarPerfil() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_PERFIL));
        return datos && datos.correo ? datos : null;
    } catch (error) {
        return null;
    }
}

// Guarda el perfil en el navegador.
function guardarPerfil(perfil) {
    try {
        localStorage.setItem(CLAVE_PERFIL, JSON.stringify(perfil));
        return true;
    } catch (error) {
        return false;
    }
}

function mostrarMensajePerfil(texto, tipo) {
    mensajePerfil.textContent = texto;
    mensajePerfil.className = "form-mensaje " + (tipo === "error" ? "form-mensaje-error" : "form-mensaje-ok");
}

// Muestra la tarjeta con los datos del perfil.
function mostrarVistaPerfil(perfil) {
    panelRegistro.hidden = true;
    panelVista.hidden = false;

    document.getElementById("perfil-avatar").textContent =
        perfil.nombre.trim().charAt(0).toUpperCase() || "?";
    document.getElementById("perfil-nombre-vista").textContent = perfil.nombre;
    document.getElementById("perfil-correo-vista").textContent = perfil.correo;
    document.getElementById("perfil-fecha-vista").textContent = "Miembro desde el " + perfil.fecha;
}

// Muestra el formulario vacío para crear o editar una cuenta.
function mostrarFormularioPerfil(titulo) {
    panelVista.hidden = true;
    panelRegistro.hidden = false;
    bloqueCuenta.hidden = true;
    formWrapper.hidden = false;
    tituloFormPerfil.textContent = titulo || "Crea tu cuenta";
    mensajePerfil.textContent = "";
}

// Muestra el formulario o el aviso de cuenta guardada, según corresponda.
function mostrarRegistroPerfil() {
    panelVista.hidden = true;
    panelRegistro.hidden = false;

    const perfil = cargarPerfil();

    if (perfil) {
        bloqueCuenta.hidden = false;
        formWrapper.hidden = true;
        document.getElementById("perfil-guardado-nombre").textContent = perfil.nombre;
        document.getElementById("perfil-guardado-correo").textContent = perfil.correo;
    } else {
        bloqueCuenta.hidden = true;
        formWrapper.hidden = false;
        tituloFormPerfil.textContent = "Crea tu cuenta";
    }
}

// Estado inicial: si hay sesión activa mostramos el perfil; si no, el registro.
const perfilInicial = cargarPerfil();
if (perfilInicial && sessionStorage.getItem(CLAVE_SESION_PERFIL) === "activa") {
    mostrarVistaPerfil(perfilInicial);
} else {
    mostrarRegistroPerfil();
}

// Entrar con la cuenta ya guardada en este navegador.
document.getElementById("perfil-entrar").addEventListener("click", function () {
    const perfil = cargarPerfil();
    if (perfil) {
        sessionStorage.setItem(CLAVE_SESION_PERFIL, "activa");
        mostrarVistaPerfil(perfil);
    }
});

// Crear otra cuenta desde el aviso de cuenta guardada.
document.getElementById("perfil-nueva-cuenta").addEventListener("click", function () {
    editandoPerfil = false;
    mostrarFormularioPerfil("Crea tu cuenta");
    formPerfil.reset();
    document.getElementById("perfil-nombre").focus();
});

// Registro o edición del perfil.
formPerfil.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const nombre = document.getElementById("perfil-nombre").value.trim();
    const correo = document.getElementById("perfil-correo").value.trim();
    const password = document.getElementById("perfil-password").value;
    const password2 = document.getElementById("perfil-password2").value;

    if (!nombre) {
        mostrarMensajePerfil("Escribe tu nombre para crear el perfil.", "error");
        return;
    }

    // Acepta Gmail, Outlook o cualquier otro dominio con formato válido.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        mostrarMensajePerfil("Escribe un correo válido, por ejemplo tucorreo@gmail.com.", "error");
        return;
    }

    if (password.length < 6) {
        mostrarMensajePerfil("La contraseña debe tener al menos 6 caracteres.", "error");
        return;
    }

    if (password !== password2) {
        mostrarMensajePerfil("Las contraseñas no coinciden.", "error");
        return;
    }

    const perfilAnterior = cargarPerfil();
    const perfil = {
        nombre: nombre,
        correo: correo,
        fecha: editandoPerfil && perfilAnterior
            ? perfilAnterior.fecha
            : new Date().toLocaleDateString("es-MX", {
                day: "numeric",
                month: "long",
                year: "numeric"
            })
    };

    if (!guardarPerfil(perfil)) {
        mostrarMensajePerfil("No se pudo guardar el perfil en este navegador.", "error");
        return;
    }

    sessionStorage.setItem(CLAVE_SESION_PERFIL, "activa");
    editandoPerfil = false;
    formPerfil.reset();
    mostrarVistaPerfil(perfil);
});

// Editar el perfil actual.
document.getElementById("perfil-editar").addEventListener("click", function () {
    const perfil = cargarPerfil();

    if (!perfil) {
        mostrarRegistroPerfil();
        return;
    }

    editandoPerfil = true;
    mostrarFormularioPerfil("Edita tu perfil");
    document.getElementById("perfil-nombre").value = perfil.nombre;
    document.getElementById("perfil-correo").value = perfil.correo;
    document.getElementById("perfil-password").value = "";
    document.getElementById("perfil-password2").value = "";
    document.getElementById("perfil-nombre").focus();
});

// Cerrar sesión: se oculta el perfil, pero la cuenta sigue guardada.
document.getElementById("perfil-cerrar-sesion").addEventListener("click", function () {
    sessionStorage.removeItem(CLAVE_SESION_PERFIL);
    mostrarRegistroPerfil();
});

// Eliminar la cuenta de este navegador.
document.getElementById("perfil-eliminar").addEventListener("click", function () {
    const confirmar = window.confirm("¿Seguro que quieres eliminar tu cuenta de este navegador?");
    if (!confirmar) {
        return;
    }

    localStorage.removeItem(CLAVE_PERFIL);
    sessionStorage.removeItem(CLAVE_SESION_PERFIL);
    editandoPerfil = false;
    formPerfil.reset();
    mostrarRegistroPerfil();
    mostrarMensajePerfil("Tu cuenta se eliminó correctamente.", "ok");
});

/* ------------------------------------------------------------------
   Ventana modal del Perfil
   ------------------------------------------------------------------ */

const modalPerfil = document.getElementById("perfil");
const cajaPerfil = modalPerfil.querySelector(".perfil-modal-caja");
const botonCerrarPerfil = document.getElementById("perfil-cerrar");
let elementoAnterior = null;

// Elementos que se pueden enfocar dentro de la ventana.
function obtenerEnfocables() {
    return Array.from(cajaPerfil.querySelectorAll("button, a[href], input, select, textarea"))
        .filter(function (elemento) {
            return !elemento.disabled && elemento.offsetParent !== null;
        });
}

// Abre la ventana del perfil.
function abrirPerfil() {
    if (!modalPerfil.hidden) {
        return;
    }

    elementoAnterior = document.activeElement;
    modalPerfil.hidden = false;
    document.body.classList.add("perfil-abierto");

    const enfocables = obtenerEnfocables();
    const destino = enfocables.find(function (elemento) {
        return elemento !== botonCerrarPerfil;
    }) || botonCerrarPerfil;

    if (destino) {
        destino.focus();
    }
}

// Cierra la ventana del perfil.
function cerrarPerfil() {
    if (modalPerfil.hidden) {
        return;
    }

    modalPerfil.hidden = true;
    document.body.classList.remove("perfil-abierto");

    if (location.hash === "#perfil") {
        try {
            history.replaceState(null, "", location.pathname + location.search);
        } catch (error) {
            // Si el navegador no lo permite (por ejemplo al abrir el archivo directamente), no pasa nada.
        }
    }

    if (elementoAnterior && typeof elementoAnterior.focus === "function") {
        elementoAnterior.focus();
    }
}

// El enlace "Perfil" del menú abre la ventana en lugar de saltar a una sección.
document.querySelectorAll('a[href="#perfil"]').forEach(function (enlace) {
    enlace.addEventListener("click", function (evento) {
        evento.preventDefault();
        abrirPerfil();
    });
});

// Botón de la X y clic en el fondo oscuro.
botonCerrarPerfil.addEventListener("click", cerrarPerfil);
modalPerfil.querySelector(".perfil-modal-fondo").addEventListener("click", cerrarPerfil);

// Tecla Escape para cerrar y Tab para mantener el foco dentro de la ventana.
document.addEventListener("keydown", function (evento) {
    if (modalPerfil.hidden) {
        return;
    }

    if (evento.key === "Escape") {
        cerrarPerfil();
        return;
    }

    if (evento.key !== "Tab") {
        return;
    }

    const enfocables = obtenerEnfocables();

    if (!enfocables.length) {
        return;
    }

    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];

    if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault();
        ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primero.focus();
    }
});

// Si se llega desde otra página con el enlace "Perfil", se abre la ventana.
if (location.hash === "#perfil") {
    abrirPerfil();
}

window.addEventListener("hashchange", function () {
    if (location.hash === "#perfil") {
        abrirPerfil();
    }
});
