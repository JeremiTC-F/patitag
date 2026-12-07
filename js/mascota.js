const CAMPOS = ["nombre", "raza", "sexo", "color", "fecha_nacimiento", "distrito", "alergias", "enfermedades", "medicamentos", "cuidados", "alimentacion"];
const aviso = document.getElementById("aviso");
const listaVacunas = document.getElementById("listaVacunas");
let idMascota = parametro("id");
let placa = (parametro("placa") || "").toUpperCase();
let fotoUrl = "";
let fotoNueva = null;
let vacunas = [];

function dibujarVacunas() {
  if (!vacunas.length) {
    listaVacunas.innerHTML = '<p class="vacio">Aún no agregaste vacunas</p>';
    return;
  }
  listaVacunas.innerHTML = vacunas.map(function (v, i) {
    return '<div class="vacuna"><div><strong>' + escapar(v.nombre) + '</strong>' +
      (v.fecha ? 'Aplicada: ' + formatoFecha(v.fecha) : '') +
      (v.proxima ? '<br>Próxima: ' + formatoFecha(v.proxima) : '') + '</div>' +
      '<button class="boton rojo peq" type="button" data-i="' + i + '" aria-label="Quitar ' + escapar(v.nombre) + '">Quitar</button></div>';
  }).join("");
  listaVacunas.querySelectorAll("button").forEach(function (b) {
    b.addEventListener("click", function () {
      vacunas.splice(Number(b.dataset.i), 1);
      dibujarVacunas();
    });
  });
}

document.getElementById("btnVacuna").addEventListener("click", function () {
  const nombre = document.getElementById("vNombre").value.trim();
  if (!nombre) {
    mostrarAviso(aviso, "Escribe el nombre de la vacuna");
    document.getElementById("vNombre").focus();
    return;
  }
  vacunas.push({
    nombre: nombre,
    fecha: document.getElementById("vFecha").value || null,
    proxima: document.getElementById("vProxima").value || null
  });
  document.getElementById("vNombre").value = "";
  document.getElementById("vFecha").value = "";
  document.getElementById("vProxima").value = "";
  mostrarAviso(aviso, "");
  dibujarVacunas();
});

document.getElementById("foto").addEventListener("change", function (e) {
  const archivo = e.target.files[0];
  if (!archivo) return;
  if (!archivo.type.startsWith("image/")) {
    mostrarAviso(aviso, "Elige una imagen");
    return;
  }
  fotoNueva = archivo;
  document.getElementById("vistaFoto").src = URL.createObjectURL(archivo);
});

document.getElementById("formMascota").addEventListener("submit", async function (e) {
  e.preventDefault();
  const datos = {};
  CAMPOS.forEach(function (c) {
    datos[c] = document.getElementById(c).value.trim();
  });
  if (!datos.nombre) {
    mostrarAviso(aviso, "El nombre de tu perrito es obligatorio");
    document.getElementById("nombre").focus();
    return;
  }
  datos.fecha_nacimiento = datos.fecha_nacimiento || null;
  const boton = document.getElementById("btnGuardar");
  boton.disabled = true;
  boton.textContent = "Guardando...";
  try {
    if (fotoNueva) {
      fotoUrl = await subirFoto(fotoNueva);
      fotoNueva = null;
    }
    datos.foto_url = fotoUrl;
    if (idMascota) {
      await actualizar("mascotas", "id=eq." + idMascota, datos);
    } else {
      datos.placa_codigo = placa;
      const creada = await crear("mascotas", datos);
      idMascota = creada[0].id;
    }
    await borrar("vacunas", "mascota_id=eq." + idMascota);
    if (vacunas.length) {
      await crear("vacunas", vacunas.map(function (v) {
        return { mascota_id: idMascota, nombre: v.nombre, fecha: v.fecha, proxima: v.proxima };
      }));
    }
    mostrarAviso(aviso, "¡Datos guardados! Te llevamos a su perfil...", "ok");
    setTimeout(function () {
      location.href = placa ? "p.html?c=" + encodeURIComponent(placa) : "panel.html";
    }, 900);
  } catch (err) {
    mostrarAviso(aviso, err.message);
    boton.disabled = false;
    boton.textContent = "Guardar datos";
  }
});

async function iniciar() {
  const s = await sesionValida();
  if (!s) {
    location.href = "cuenta.html?modo=ingreso";
    return;
  }
  dibujarVacunas();
  try {
    if (!idMascota && placa) {
      const existente = await leer("mascotas", "select=id&placa_codigo=eq." + encodeURIComponent(placa));
      if (existente.length) idMascota = existente[0].id;
    }
    if (idMascota) {
      const r = await leer("mascotas", "select=*,vacunas(nombre,fecha,proxima)&id=eq." + idMascota);
      if (!r.length) {
        mostrarAviso(aviso, "No encontramos a este perrito en tu cuenta");
        return;
      }
      const m = r[0];
      CAMPOS.forEach(function (c) {
        document.getElementById(c).value = m[c] || "";
      });
      placa = m.placa_codigo || "";
      fotoUrl = m.foto_url || "";
      if (fotoUrl) document.getElementById("vistaFoto").src = fotoUrl;
      vacunas = m.vacunas || [];
      dibujarVacunas();
      document.getElementById("tituloForm").textContent = "Editar a " + m.nombre;
    } else if (!placa) {
      location.href = "panel.html";
      return;
    }
    if (placa) document.getElementById("textoPlaca").textContent = "Placa " + placa + ". Esto es lo que verá quien escanee su placa.";
  } catch (err) {
    mostrarAviso(aviso, err.message);
  }
}

iniciar();
