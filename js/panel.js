const lista = document.getElementById("lista");
const aviso = document.getElementById("aviso");
let sesion = null;

async function cargarMascotas() {
  const mascotas = await leer("mascotas", "select=id,nombre,raza,foto_url,placa_codigo,perdido&order=creado.asc");
  const placas = await leer("placas", "select=codigo&dueno_id=eq." + sesion.user.id + "&order=activada_en.asc");
  const usadas = mascotas.map(function (m) { return m.placa_codigo; });
  const libres = placas.filter(function (p) { return usadas.indexOf(p.codigo) === -1; });

  let html = "";
  libres.forEach(function (p) {
    html += '<section class="tarjeta"><div class="aviso info" style="margin:0 0 12px">Tu placa <strong>' + escapar(p.codigo) + '</strong> está activada pero falta llenar los datos de tu perrito.</div>' +
      '<a class="boton naranja" href="mascota.html?placa=' + encodeURIComponent(p.codigo) + '">Llenar datos</a></section>';
  });

  mascotas.forEach(function (m) {
    const foto = m.foto_url ? '<img src="' + escapar(m.foto_url) + '" alt="">' : '<div class="sin-foto"></div>';
    html += '<section class="tarjeta">' +
      '<div class="mascota-item">' + foto + '<div class="info"><h3>' + escapar(m.nombre) + '</h3>' +
      '<span class="texto-suave">' + escapar(m.raza || "") + (m.placa_codigo ? ' · Placa ' + escapar(m.placa_codigo) : '') + '</span><br>' +
      '<span class="estado ' + (m.perdido ? 'perdido' : 'normal') + '">' + (m.perdido ? 'Perdido' : 'En casa') + '</span></div></div>' +
      '<label class="interruptor"><span>Marcar como perdido</span><input type="checkbox" data-id="' + m.id + '"' + (m.perdido ? ' checked' : '') + '></label>' +
      '<div class="botones-fila" style="margin-top:12px">' +
      '<a class="boton claro peq" href="mascota.html?id=' + m.id + '">Editar datos</a>' +
      (m.placa_codigo ? '<a class="boton peq" href="p.html?c=' + encodeURIComponent(m.placa_codigo) + '">Ver perfil</a>' : '') +
      '</div></section>';
  });

  if (!html) {
    html = '<section class="tarjeta centro"><p class="texto-suave">Todavía no tienes perritos registrados. Activa tu placa abajo para empezar.</p></section>';
  }
  lista.innerHTML = html;

  lista.querySelectorAll(".interruptor input").forEach(function (casilla) {
    casilla.addEventListener("change", async function () {
      casilla.disabled = true;
      try {
        await actualizar("mascotas", "id=eq." + casilla.dataset.id, { perdido: casilla.checked });
        const estado = casilla.closest(".tarjeta").querySelector(".estado");
        estado.className = "estado " + (casilla.checked ? "perdido" : "normal");
        estado.textContent = casilla.checked ? "Perdido" : "En casa";
        mostrarAviso(aviso, casilla.checked ? "Listo. Su perfil ahora muestra el aviso de ¡ME PERDÍ!" : "Qué bueno que volvió a casa", casilla.checked ? "info" : "ok");
      } catch (err) {
        casilla.checked = !casilla.checked;
        mostrarAviso(aviso, err.message);
      }
      casilla.disabled = false;
    });
  });
}

async function cargarPerfil() {
  const datos = await leer("perfiles", "select=nombre,telefono&id=eq." + sesion.user.id);
  if (datos.length) {
    document.getElementById("pNombre").value = datos[0].nombre;
    document.getElementById("pTelefono").value = datos[0].telefono;
    if (datos[0].nombre) document.getElementById("saludo").textContent = "Hola, " + datos[0].nombre.split(" ")[0];
  }
}

document.getElementById("formPerfil").addEventListener("submit", async function (e) {
  e.preventDefault();
  const avisoPerfil = document.getElementById("avisoPerfil");
  const nombre = document.getElementById("pNombre").value.trim();
  const telefono = document.getElementById("pTelefono").value.trim();
  if (!nombre || telefono.replace(/\D/g, "").length < 9) {
    mostrarAviso(avisoPerfil, "Escribe tu nombre y un teléfono válido");
    return;
  }
  try {
    await actualizar("perfiles", "id=eq." + sesion.user.id, { nombre: nombre, telefono: telefono });
    mostrarAviso(avisoPerfil, "Datos guardados", "ok");
  } catch (err) {
    mostrarAviso(avisoPerfil, err.message);
  }
});

document.getElementById("formActivar").addEventListener("submit", async function (e) {
  e.preventDefault();
  const avisoActivar = document.getElementById("avisoActivar");
  const codigo = document.getElementById("codPlaca").value.trim().toUpperCase();
  const activacion = document.getElementById("codActivacion").value.trim();
  if (!codigo || !/^\d{6}$/.test(activacion)) {
    mostrarAviso(avisoActivar, "Escribe el código de la placa y el código de activación de 6 números");
    return;
  }
  try {
    const r = await activarPlaca(codigo, activacion);
    if (r.ok) {
      location.href = "mascota.html?placa=" + encodeURIComponent(codigo);
    } else {
      mostrarAviso(avisoActivar, r.mensaje);
    }
  } catch (err) {
    mostrarAviso(avisoActivar, err.message);
  }
});

document.getElementById("btnSalir").addEventListener("click", async function () {
  await cerrarSesion();
  location.href = "index.html";
});

async function iniciar() {
  sesion = await sesionValida();
  if (!sesion) {
    location.href = "cuenta.html?modo=ingreso";
    return;
  }
  try {
    await Promise.all([cargarMascotas(), cargarPerfil()]);
    const admin = await rpc("es_admin");
    document.getElementById("enlaceAdmin").hidden = !admin;
  } catch (err) {
    lista.innerHTML = "";
    mostrarAviso(aviso, err.message);
  }
}

iniciar();
