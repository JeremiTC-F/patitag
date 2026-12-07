const app = document.getElementById("app");
const codigo = (parametro("c") || "").toUpperCase().trim();

const ICONO_HUELLA = '<svg width="34" height="34" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true"><ellipse cx="6" cy="9" rx="2" ry="2.6"/><ellipse cx="10" cy="5.5" rx="2" ry="2.6"/><ellipse cx="14" cy="5.5" rx="2" ry="2.6"/><ellipse cx="18" cy="9" rx="2" ry="2.6"/><path d="M12 11c-3 0-6 4-6 6.5 0 1.8 1.4 2.5 3 2.5 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.6 0 3-.7 3-2.5C18 15 15 11 12 11z"/></svg>';
const ICONO_WSP = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21z"/><path d="M9 9.5c.3 1.8 2.2 4 4.5 4.8l1.2-1.2 1.8.9c-.3 1.2-1.3 1.8-2.4 1.6-3-.5-5.6-3.1-6.1-6.1-.2-1.1.4-2.1 1.6-2.4l.9 1.8L9 9.5z"/></svg>';
const ICONO_TEL = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const ICONO_UBICACION = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';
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

function pantallaActivar(sesion, avisoInicial) {
  app.innerHTML = cabeceraSimple() +
    '<section class="tarjeta sube">' +
    '<div class="fila-placa"><span class="etiqueta-peq">PLACA N.º</span><span class="chip">' + escapar(codigo) + '</span></div>' +
    '<div class="centro"><div class="icono-circulo">' + ICONO_HUELLA + '</div>' +
    '<h1 class="titulo">Activa tu placa</h1>' +
    '<p class="texto-suave" style="margin-bottom:18px">Esta placa aún no tiene dueño. Regístrate y llena los datos de tu perrito para que, si se pierde, puedan contactarte.</p></div>' +
    '<div id="aviso" hidden></div>' +
    '<form id="formActivar" novalidate>' +
    '<div class="campo"><label for="activacion">Código de activación</label>' +
    '<input id="activacion" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="Ej. 482915" style="letter-spacing:0.2em">' +
    '<small>Lo encuentras en la tarjeta que vino con tu placa.</small></div>' +
    '<button class="boton" type="submit" id="btnActivar">Activar mi placa</button></form>' +
    (sesion ? '<p class="texto-suave centro" style="margin-top:14px">Sesión iniciada como ' + escapar(sesion.user.email) + '</p>'
            : '<p class="texto-suave centro" style="margin-top:14px">Después te pediremos crear tu cuenta o iniciar sesión.</p>') +
    '</section>' +
    '<section class="pasos"><h2 class="subtitulo">¿Cómo funciona?</h2>' +
    '<div class="paso"><span>1</span><span>Ingresa tu código y crea tu cuenta</span></div>' +
    '<div class="paso"><span>2</span><span>Llena los datos de tu perrito</span></div>' +
    '<div class="paso"><span>3</span><span>¡Listo! Su placa ya habla por él</span></div></section>';

  const aviso = document.getElementById("aviso");
  if (avisoInicial) mostrarAviso(aviso, avisoInicial);

  document.getElementById("formActivar").addEventListener("submit", async function (e) {
    e.preventDefault();
    const activacion = document.getElementById("activacion").value.trim();
    if (!/^\d{6}$/.test(activacion)) {
      mostrarAviso(aviso, "El código de activación tiene 6 números");
      return;
    }
    const s = await sesionValida();
    if (!s) {
      guardarPendiente(codigo, activacion);
      location.href = "cuenta.html";
      return;
    }
    const boton = document.getElementById("btnActivar");
    boton.disabled = true;
    boton.textContent = "Activando...";
    try {
      const r = await activarPlaca(codigo, activacion);
      if (r.ok) {
        location.href = "mascota.html?placa=" + encodeURIComponent(codigo);
        return;
      }
      mostrarAviso(aviso, r.mensaje);
    } catch (err) {
      mostrarAviso(aviso, err.message);
    }
    boton.disabled = false;
    boton.textContent = "Activar mi placa";
  });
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

  let vacunas = "";
  if (m.vacunas && m.vacunas.length) {
    m.vacunas.forEach(function (v) {
      vacunas += '<div class="vacuna"><div><strong>' + escapar(v.nombre) + '</strong>' +
        (v.fecha ? 'Aplicada: ' + formatoFecha(v.fecha) : '') + '</div>' +
        (v.proxima ? '<div style="text-align:right">Próxima<br><strong>' + formatoFecha(v.proxima) + '</strong></div>' : '') + '</div>';
    });
  } else {
    vacunas = '<p class="vacio">Sin vacunas registradas</p>';
  }

  const salud = fila("Alergias", m.alergias) + fila("Enfermedades", m.enfermedades) + fila("Medicamentos", m.medicamentos) +
    fila("Cuidados especiales", m.cuidados) + fila("Alimentación", m.alimentacion);

  app.innerHTML =
    (m.perdido ? '<div class="banda-perdido"><strong>¡ME PERDÍ!</strong>Ayúdame a volver a casa</div>' : '') +
    '<header class="perfil-cabecera">' +
    '<img src="img/logo.jpg" alt="PatiTag" style="width:56px;height:56px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 12px">' +
    foto + '<h1 class="nombre">' + escapar(m.nombre) + '</h1>' +
    '<p class="lema">"Si se pierde, su placa habla por él"</p></header>' +

    '<section class="tarjeta"><h2 class="subtitulo">¿Encontraste a ' + escapar(m.nombre) + '?</h2>' +
    '<p class="texto-suave" style="margin-bottom:14px">Comunícate con su dueño con uno de estos botones:</p>' +
    '<div class="botones">' +
    (wsp ? '<a class="boton verde" href="https://wa.me/' + wsp + '?text=' + mensaje + '" target="_blank" rel="noopener">' + ICONO_WSP + 'Escribir por WhatsApp</a>' +
           '<a class="boton" href="tel:+' + wsp + '">' + ICONO_TEL + 'Llamar al dueño</a>' +
           '<button class="boton naranja" type="button" id="btnUbicacion">' + ICONO_UBICACION + 'Enviar mi ubicación al dueño</button>' : '<p class="vacio">El dueño no dejó un número de contacto.</p>') +
    '</div><div id="avisoUbicacion" hidden style="margin-top:12px"></div></section>' +

    '<section class="tarjeta"><div class="cabeza-seccion">' + ICONO_LISTA + '<h2 class="subtitulo">Mis datos</h2></div><ul class="datos">' +
    fila("Edad", calcularEdad(m.fecha_nacimiento)) + fila("Raza", m.raza) + fila("Sexo", m.sexo) + fila("Color", m.color) +
    fila("Nacimiento", formatoFecha(m.fecha_nacimiento)) + '</ul></section>' +

    (salud ? '<section class="tarjeta"><div class="cabeza-seccion">' + ICONO_LISTA + '<h2 class="subtitulo">Información importante</h2></div><ul class="datos">' + salud + '</ul></section>' : '') +

    '<section class="tarjeta"><div class="cabeza-seccion">' + ICONO_VACUNA + '<h2 class="subtitulo">Vacunas</h2></div>' + vacunas + '</section>' +

    '<section class="tarjeta"><div class="cabeza-seccion">' + ICONO_PERSONA + '<h2 class="subtitulo">Mi dueño</h2></div><ul class="datos">' +
    fila("Nombre", m.dueno_nombre) + fila("Teléfono", m.dueno_telefono) + fila("Vive en", m.distrito) + '</ul></section>' +

    '<section class="gracias"><p>¡Gracias por ayudarme a regresar a casa!</p><img src="img/logo.jpg" alt="PatiTag"></section>';

  const btnUbicacion = document.getElementById("btnUbicacion");
  if (!btnUbicacion) return;
  btnUbicacion.addEventListener("click", function () {
    const aviso = document.getElementById("avisoUbicacion");
    if (!navigator.geolocation) {
      mostrarAviso(aviso, "Tu celular no permite compartir la ubicación");
      return;
    }
    mostrarAviso(aviso, "Buscando tu ubicación...", "info");
    navigator.geolocation.getCurrentPosition(function (pos) {
      const mapa = "https://maps.google.com/?q=" + pos.coords.latitude + "," + pos.coords.longitude;
      const texto = encodeURIComponent("Hola, encontré a " + m.nombre + ". Estoy aquí: " + mapa);
      mostrarAviso(aviso, "¡Listo! Se abrirá WhatsApp con tu ubicación.", "ok");
      location.href = "https://wa.me/" + wsp + "?text=" + texto;
    }, function () {
      mostrarAviso(aviso, "No pudimos obtener tu ubicación. Revisa que el GPS esté activado y da permiso.");
    }, { enableHighAccuracy: true, timeout: 15000 });
  });
}

async function iniciar() {
  if (!/^[A-Z0-9]{4,12}$/.test(codigo)) {
    pantallaMensaje("Placa no encontrada", "El enlace no es válido. Vuelve a escanear el código QR de la placa.");
    return;
  }
  try {
    const estado = await rpc("estado_placa", { p_codigo: codigo });
    if (estado === "no_existe") {
      pantallaMensaje("Placa no encontrada", "Esta placa no existe. Vuelve a escanear el código QR.");
      return;
    }
    if (estado === "sin_activar") {
      pantallaActivar(await sesionValida(), parametro("error"));
      return;
    }
    const perfil = await rpc("perfil_publico", { p_codigo: codigo });
    if (!perfil) {
      pantallaMensaje("Placa activada", "Su dueño todavía está completando los datos del perrito. Vuelve a escanear en unos minutos.");
      const s = await sesionValida();
      if (s) {
        app.querySelector(".tarjeta").insertAdjacentHTML("beforeend", '<p style="margin:10px 0 0"><a class="boton" href="mascota.html?placa=' + encodeURIComponent(codigo) + '">Completar datos (si es tu placa)</a></p>');
      }
      return;
    }
    pantallaPerfil(perfil);
  } catch (err) {
    pantallaMensaje("Algo salió mal", err.message);
  }
}

iniciar();
