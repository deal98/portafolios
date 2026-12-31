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
