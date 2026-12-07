const CAMPOS = ["nombre", "raza", "sexo", "color", "fecha_nacimiento", "alergias", "enfermedades", "medicamentos", "cuidados", "alimentacion", "vacunas", "dueno_nombre", "dueno_telefono", "distrito"];
const codigo = (parametro("c") || "").toUpperCase().trim();
const aviso = document.getElementById("aviso");
const avisoPin = document.getElementById("avisoPin");
let pin = "";
let fotoUrl = "";
let fotoNueva = null;

document.getElementById("chipPlaca").textContent = codigo;

function llenarFormulario(m) {
  if (m) {
    CAMPOS.forEach(function (c) {
      document.getElementById(c).value = m[c] || "";
    });
    document.getElementById("perdido").checked = m.perdido;
    fotoUrl = m.foto_url || "";
    if (fotoUrl) document.getElementById("vistaFoto").src = fotoUrl;
    document.getElementById("tituloForm").textContent = "Editar a " + m.nombre;
  }
  document.getElementById("zonaPin").hidden = true;
  document.getElementById("formMascota").hidden = false;
}

document.getElementById("formPin").addEventListener("submit", async function (e) {
  e.preventDefault();
  const valor = document.getElementById("pin").value.trim();
  if (!/^\d{4}$/.test(valor)) {
    mostrarAviso(avisoPin, "El PIN tiene 4 números");
    return;
  }
  const boton = e.target.querySelector("button");
  boton.disabled = true;
  try {
    const r = await rpc("abrir_para_editar", { p_codigo: codigo, p_pin: valor });
    if (r.resultado === "ok") {
      pin = valor;
      llenarFormulario(r.mascota);
    } else {
      mostrarAviso(avisoPin, MENSAJES_PIN[r.resultado] || "No se pudo abrir");
    }
  } catch (err) {
    mostrarAviso(avisoPin, err.message);
  }
  boton.disabled = false;
});

document.getElementById("foto").addEventListener("change", function (e) {
  const archivo = e.target.files[0];
  if (!archivo || !archivo.type.startsWith("image/")) return;
  fotoNueva = archivo;
  document.getElementById("vistaFoto").src = URL.createObjectURL(archivo);
});

document.getElementById("formMascota").addEventListener("submit", async function (e) {
  e.preventDefault();
  const datos = {};
  CAMPOS.forEach(function (c) {
    datos[c] = document.getElementById(c).value.trim();
  });
  datos.perdido = document.getElementById("perdido").checked;
  if (!datos.nombre) {
    mostrarAviso(aviso, "El nombre de tu perrito es obligatorio");
    document.getElementById("nombre").focus();
    return;
  }
  const boton = document.getElementById("btnGuardar");
  boton.disabled = true;
  boton.textContent = "Guardando...";
  try {
    if (fotoNueva) {
      fotoUrl = await subirFoto(fotoNueva, codigo);
      fotoNueva = null;
    }
    datos.foto_url = fotoUrl;
    const r = await rpc("guardar_mascota", { p_codigo: codigo, p_pin: pin, p_datos: datos });
    if (r === "ok") {
      mostrarAviso(aviso, "¡Datos guardados!", "ok");
      location.href = "p.html?c=" + encodeURIComponent(codigo);
      return;
    }
    mostrarAviso(aviso, MENSAJES_PIN[r] || "No se pudo guardar");
  } catch (err) {
    mostrarAviso(aviso, err.message);
  }
  boton.disabled = false;
  boton.textContent = "Guardar datos";
});

if (!/^[A-Z0-9]{4,12}$/.test(codigo)) location.href = "index.html";
