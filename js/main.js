const CORREO = 'diego.arturo.lopez98@gmail.com';
const WHATSAPP = '50361044860';

const formulario = document.getElementById('formulario');

// Devuelve los datos del formulario, o null si falta algo.
function leerFormulario() {
    if (!formulario.reportValidity()) return null;
    return {
        nombre: formulario.elements.nombre.value.trim(),
        mensaje: formulario.elements.mensaje.value.replace(/\r?\n/g, '\r\n')
    };
}

formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const datos = leerFormulario();
    if (!datos) return;
    const asunto = encodeURIComponent(`Mensaje de ${datos.nombre} desde el portafolio`);
    const cuerpo = encodeURIComponent(datos.mensaje);
    window.location.href = `mailto:${CORREO}?subject=${asunto}&body=${cuerpo}`;
});

document.getElementById('por-whatsapp').addEventListener('click', () => {
    const datos = leerFormulario();
    if (!datos) return;
    const texto = encodeURIComponent(`Hola Diego, soy ${datos.nombre}. ${datos.mensaje}`);
    window.open(`https://wa.me/${WHATSAPP}?text=${texto}`, '_blank', 'noopener');
});

// Respaldo para navegadores sin navigator.clipboard o sin permiso.
function copiarConSeleccion(texto) {
    const campo = document.createElement('textarea');
    campo.value = texto;
    campo.setAttribute('readonly', '');
    campo.style.position = 'fixed';
    campo.style.opacity = '0';
    document.body.appendChild(campo);
    campo.select();
    const copiado = document.execCommand('copy');
    campo.remove();
    return copiado;
}

const botonCopiar = document.getElementById('copiar');
const aviso = document.getElementById('copiado');

botonCopiar.addEventListener('click', async () => {
    aviso.textContent = '';
    let copiado;
    try {
        await navigator.clipboard.writeText(CORREO);
        copiado = true;
    } catch {
        copiado = copiarConSeleccion(CORREO);
        botonCopiar.focus();
    }
    aviso.textContent = copiado ? 'Copiado' : 'No se pudo copiar';
});

const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

// Menú en pantallas pequeñas
const botonMenu = document.getElementById('menu-boton');
const menu = document.getElementById('menu');

function abrirMenu(abrir) {
    menu.classList.toggle('abierta', abrir);
    botonMenu.setAttribute('aria-expanded', String(abrir));
    botonMenu.firstElementChild.className = abrir ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
}

botonMenu.addEventListener('click', () => abrirMenu(botonMenu.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) abrirMenu(false);
});
document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && menu.classList.contains('abierta')) {
        abrirMenu(false);
        botonMenu.focus();
    }
});

// Pestañas de la ventana de código
const pestanas = Array.from(document.querySelectorAll('[role="tab"]'));

function elegirPestana(elegida) {
    pestanas.forEach((pestana) => {
        const activa = pestana === elegida;
        pestana.setAttribute('aria-selected', String(activa));
        pestana.tabIndex = activa ? 0 : -1;
        document.getElementById(pestana.getAttribute('aria-controls')).hidden = !activa;
    });
}

pestanas.forEach((pestana, i) => {
    pestana.addEventListener('click', () => elegirPestana(pestana));
    pestana.addEventListener('keydown', (evento) => {
        const destino = {
            ArrowRight: (i + 1) % pestanas.length,
            ArrowLeft: (i - 1 + pestanas.length) % pestanas.length,
            Home: 0,
            End: pestanas.length - 1
        }[evento.key];
        if (destino === undefined) return;
        evento.preventDefault();
        elegirPestana(pestanas[destino]);
        pestanas[destino].focus();
    });
});

// Muestra de facturación: enciende los pasos uno a uno
const pasos = Array.from(document.querySelectorAll('#pasos li'));
const botonProcesar = document.getElementById('procesar');
const resultado = document.getElementById('resultado');
let procesando = false;

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

botonProcesar.addEventListener('click', async () => {
    // aria-disabled en vez de disabled, para no perder el foco
    if (procesando) return;
    procesando = true;
    botonProcesar.setAttribute('aria-disabled', 'true');
    pasos.forEach((paso) => paso.classList.remove('hecho'));
    resultado.textContent = '';
    for (const paso of pasos) {
        if (!sinMovimiento.matches) await esperar(600);
        paso.classList.add('hecho');
    }
    resultado.textContent = 'Documento listo (simulado)';
    botonProcesar.textContent = 'Repetir';
    botonProcesar.removeAttribute('aria-disabled');
    procesando = false;
});

// Muestra del restaurante: del menú a la cocina
const comandas = document.getElementById('comandas');
const sinPedidos = document.getElementById('sin-pedidos');

document.querySelectorAll('.mas').forEach((boton) => {
    boton.addEventListener('click', () => {
        const comanda = document.createElement('li');
        const plato = document.createElement('span');
        const estado = document.createElement('span');
        plato.textContent = boton.dataset.plato;
        estado.textContent = 'En cola';
        comanda.append(plato, estado);
        comandas.append(comanda);
        while (comandas.children.length > 4) comandas.firstElementChild.remove();
        sinPedidos.hidden = true;
        setTimeout(() => {
            estado.textContent = 'Listo';
            comanda.classList.add('listo');
        }, 2500);
    });
});

// Los bloques aparecen una vez al llegar a ellos
const bloques = document.querySelectorAll('.revelar');

if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (!entrada.isIntersecting) return;
            entrada.target.classList.add('visible');
            observador.unobserve(entrada.target);
        });
    });
    bloques.forEach((bloque) => observador.observe(bloque));
} else {
    bloques.forEach((bloque) => bloque.classList.add('visible'));
}

// Las muestras arrancan solas la primera vez que se ven, salvo que ya las hayan usado
function arrancarAlVer(elemento, accion) {
    if (!('IntersectionObserver' in window) || sinMovimiento.matches) return;
    let usada = false;
    elemento.addEventListener('click', () => { usada = true; });
    const vigia = new IntersectionObserver((entradas) => {
        if (!entradas.some((entrada) => entrada.isIntersecting)) return;
        vigia.disconnect();
        if (!usada) accion();
    }, { threshold: 0.6 });
    vigia.observe(elemento);
}

arrancarAlVer(document.getElementById('pasos'), () => botonProcesar.click());
arrancarAlVer(document.querySelector('.cocina'), () => {
    const platos = document.querySelectorAll('.mas');
    platos[0].click();
    setTimeout(() => platos[2].click(), 900);
});

// Año del pie
document.getElementById('anio').textContent = new Date().getFullYear();
