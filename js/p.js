const app = document.getElementById("app");
const codigo = (parametro("c") || "").toUpperCase().trim();

const ICONO_HUELLA = '<svg width="34" height="34" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true"><ellipse cx="6" cy="9" rx="2" ry="2.6"/><ellipse cx="10" cy="5.5" rx="2" ry="2.6"/><ellipse cx="14" cy="5.5" rx="2" ry="2.6"/><ellipse cx="18" cy="9" rx="2" ry="2.6"/><path d="M12 11c-3 0-6 4-6 6.5 0 1.8 1.4 2.5 3 2.5 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.6 0 3-.7 3-2.5C18 15 15 11 12 11z"/></svg>';
const ICONO_WSP = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21z"/><path d="M9 9.5c.3 1.8 2.2 4 4.5 4.8l1.2-1.2 1.8.9c-.3 1.2-1.3 1.8-2.4 1.6-3-.5-5.6-3.1-6.1-6.1-.2-1.1.4-2.1 1.6-2.4l.9 1.8L9 9.5z"/></svg>';
const ICONO_TEL = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const ICONO_LISTA = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#2B2622" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>';
const ICONO_VACUNA = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#2B2622" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2l4 4M17 7l3-3M19 9l-8.7 8.7a2 2 0 0 1-2.8 0l-1.2-1.2a2 2 0 0 1 0-2.8L15 5M9 11l4 4M5 19l-3 3M14 4l6 6"/></svg>';
const ICONO_PERSONA = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#2B2622" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>';

function cabeceraSimple() {
  return '<header class="cabecera"><img class="logo" src="img/logo.jpg" alt="PatiTag"><p class="lema">"Si se pierde, su placa habla por él"</p></header>';
}

function pantallaMensaje(titulo, texto) {
  app.innerHTML = cabeceraSimple() +
    '<section class="tarjeta sube centro"><div class="icono-circulo">' + ICONO_HUELLA + '</div>' +
    '<h1 class="titulo">' + escapar(titulo) + '</h1><p class="texto-suave">' + escapar(texto) + '</p>' +
    '<p style="margin:18px 0 0"><a class="boton claro" href="index.html">Ir al inicio</a></p></section>';
}

function pantallaNueva() {
  app.innerHTML = cabeceraSimple() +
    '<section class="tarjeta sube">' +
    '<div class="fila-placa"><span class="etiqueta-peq">PLACA N.º</span><span class="chip">' + escapar(codigo) + '</span></div>' +
    '<div class="centro"><div class="icono-circulo">' + ICONO_HUELLA + '</div>' +
    '<h1 class="titulo">Activa tu placa</h1>' +
    '<p class="texto-suave" style="margin-bottom:18px">Esta placa es nueva. Pon el PIN que vino en su tarjeta y llena los datos de tu perrito.</p></div>' +
    '<a class="boton" href="editar.html?c=' + encodeURIComponent(codigo) + '">Registrar a mi perrito</a>' +
    '</section>' +
    '<section class="pasos"><h2 class="subtitulo">¿Cómo funciona?</h2>' +
    '<div class="paso"><span>1</span><span>Pon el PIN de 4 números de tu tarjeta</span></div>' +
    '<div class="paso"><span>2</span><span>Llena los datos de tu perrito</span></div>' +
    '<div class="paso"><span>3</span><span>¡Listo! Su placa ya habla por él</span></div></section>';
}

function fila(etiqueta, valor) {
  if (!valor) return "";
  return '<li><span>' + etiqueta + '</span><span>' + escapar(valor) + '</span></li>';
}

function pantallaPerfil(m) {
  document.title = m.nombre + " | PatiTag";
  const wsp = numeroWhatsapp(m.dueno_telefono);
  const mensaje = encodeURIComponent("Hola, encontré a " + m.nombre + " gracias a su placa PatiTag.");
  const foto = m.foto_url ? '<img class="foto-perfil" src="' + escapar(m.foto_url) + '" alt="Foto de ' + escapar(m.nombre) + '">' : '<div class="foto-perfil"></div>';
  const salud = fila("Alergias", m.alergias) + fila("Enfermedades", m.enfermedades) + fila("Medicamentos", m.medicamentos) +
    fila("Cuidados especiales", m.cuidados) + fila("Alimentación", m.alimentacion) + fila("Vacunas", m.vacunas);

  app.innerHTML =
    (m.perdido ? '<div class="banda-perdido"><strong>¡ME PERDÍ!</strong>Ayúdame a volver a casa</div>' : '') +
    '<header class="perfil-cabecera">' +
    '<img src="img/logo.jpg" alt="PatiTag" style="width:56px;height:56px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 12px">' +
    foto + '<h1 class="nombre">' + escapar(m.nombre) + '</h1>' +
    '<p class="lema">"Si se pierde, su placa habla por él"</p></header>' +

    '<section class="tarjeta"><h2 class="subtitulo">¿Encontraste a ' + escapar(m.nombre) + '?</h2>' +
    '<p class="texto-suave" style="margin-bottom:14px">Comunícate con su dueño:</p>' +
    '<div class="botones">' +
    (wsp ? '<a class="boton verde" href="https://wa.me/' + wsp + '?text=' + mensaje + '" target="_blank" rel="noopener">' + ICONO_WSP + 'Escribir por WhatsApp</a>' +
           '<a class="boton" href="tel:+' + wsp + '">' + ICONO_TEL + 'Llamar al dueño</a>' : '<p class="vacio">El dueño no dejó un número de contacto.</p>') +
    '</div></section>' +

    '<section class="tarjeta"><div class="cabeza-seccion">' + ICONO_LISTA + '<h2 class="subtitulo">Mis datos</h2></div><ul class="datos">' +
    fila("Edad", calcularEdad(m.fecha_nacimiento)) + fila("Raza", m.raza) + fila("Sexo", m.sexo) + fila("Color", m.color) +
    fila("Nacimiento", formatoFecha(m.fecha_nacimiento)) + '</ul></section>' +

    (salud ? '<section class="tarjeta"><div class="cabeza-seccion">' + ICONO_VACUNA + '<h2 class="subtitulo">Información importante</h2></div><ul class="datos">' + salud + '</ul></section>' : '') +

    '<section class="tarjeta"><div class="cabeza-seccion">' + ICONO_PERSONA + '<h2 class="subtitulo">Mi dueño</h2></div><ul class="datos">' +
    fila("Nombre", m.dueno_nombre) + fila("Teléfono", m.dueno_telefono) + fila("Vive en", m.distrito) + '</ul></section>' +

    '<section class="gracias"><p>¡Gracias por ayudarme a regresar a casa!</p><img src="img/logo.jpg" alt="PatiTag"></section>' +
    '<p class="centro" style="margin-top:24px"><a class="enlace" href="editar.html?c=' + encodeURIComponent(codigo) + '">¿Eres el dueño? Editar datos</a></p>';
}

async function iniciar() {
  if (!/^[A-Z0-9]{4,12}$/.test(codigo)) {
    pantallaMensaje("Placa no encontrada", "El enlace no es válido. Vuelve a escanear el código QR de la placa.");
    return;
  }
  try {
    const r = await rpc("ver_placa", { p_codigo: codigo });
    if (r.estado === "no_existe") {
      pantallaMensaje("Placa no encontrada", "Esta placa no existe. Vuelve a escanear el código QR.");
    } else if (r.estado === "nueva") {
      pantallaNueva();
    } else {
      pantallaPerfil(r.mascota);
    }
  } catch (err) {
    pantallaMensaje("Algo salió mal", err.message);
  }
}

iniciar();
