function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem("patitag_sesion"));
  } catch (e) {
    return null;
  }
}

function guardarSesion(d) {
  const sesion = {
    access_token: d.access_token,
    refresh_token: d.refresh_token,
    expires_at: d.expires_at || Math.floor(Date.now() / 1000) + d.expires_in,
    user: { id: d.user.id, email: d.user.email }
  };
  localStorage.setItem("patitag_sesion", JSON.stringify(sesion));
}

function borrarSesion() {
  localStorage.removeItem("patitag_sesion");
}

function traducirError(datos) {
  if (!datos) return "Ocurrió un error, inténtalo otra vez";
  const m = datos.msg || datos.message || datos.error_description || datos.error || String(datos);
  if (m.includes("Invalid login")) return "Correo o contraseña incorrectos";
  if (m.includes("already registered") || m.includes("already been registered")) return "Ese correo ya tiene una cuenta, inicia sesión";
  if (m.includes("at least 6")) return "La contraseña debe tener al menos 6 caracteres";
  if (m.includes("not confirmed")) return "Primero confirma tu correo (revisa tu bandeja de entrada)";
  if (m.includes("valid email") || m.includes("invalid format")) return "Escribe un correo válido";
  if (m.includes("rate limit")) return "Demasiados intentos, espera unos minutos";
  return m;
}

async function pedir(ruta, opciones) {
  let r;
  try {
    r = await fetch(SUPABASE_URL + ruta, opciones);
  } catch (e) {
    throw new Error("Sin conexión, revisa tu internet");
  }
  const texto = await r.text();
  let datos = null;
  try {
    datos = texto ? JSON.parse(texto) : null;
  } catch (e) {
    datos = texto;
  }
  if (!r.ok) throw new Error(traducirError(datos));
  return datos;
}

async function sesionValida() {
  const s = leerSesion();
  if (!s) return null;
  if (s.expires_at - 60 > Date.now() / 1000) return s;
  try {
    const d = await pedir("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    });
    guardarSesion(d);
    return leerSesion();
  } catch (e) {
    borrarSesion();
    return null;
  }
}

async function cabeceras(extra) {
  const h = { apikey: SUPABASE_KEY, "Content-Type": "application/json" };
  const s = await sesionValida();
  if (s) h.Authorization = "Bearer " + s.access_token;
  return Object.assign(h, extra || {});
}

async function registrar(nombre, telefono, correo, clave) {
  const d = await pedir("/auth/v1/signup", {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email: correo, password: clave, data: { nombre: nombre, telefono: telefono } })
  });
  if (d && d.access_token) {
    guardarSesion(d);
    return true;
  }
  return false;
}

async function iniciarSesion(correo, clave) {
  const d = await pedir("/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email: correo, password: clave })
  });
  guardarSesion(d);
}

async function cerrarSesion() {
  const s = leerSesion();
  if (s) {
    try {
      await fetch(SUPABASE_URL + "/auth/v1/logout", {
        method: "POST",
        headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + s.access_token }
      });
    } catch (e) {}
  }
  borrarSesion();
}

async function rpc(nombre, datos) {
  return pedir("/rest/v1/rpc/" + nombre, {
    method: "POST",
    headers: await cabeceras(),
    body: JSON.stringify(datos || {})
  });
}

async function leer(tabla, consulta) {
  return pedir("/rest/v1/" + tabla + "?" + consulta, { headers: await cabeceras() });
}

async function crear(tabla, datos) {
  return pedir("/rest/v1/" + tabla, {
    method: "POST",
    headers: await cabeceras({ Prefer: "return=representation" }),
    body: JSON.stringify(datos)
  });
}

async function actualizar(tabla, filtro, datos) {
  return pedir("/rest/v1/" + tabla + "?" + filtro, {
    method: "PATCH",
    headers: await cabeceras({ Prefer: "return=representation" }),
    body: JSON.stringify(datos)
  });
}

async function borrar(tabla, filtro) {
  return pedir("/rest/v1/" + tabla + "?" + filtro, {
    method: "DELETE",
    headers: await cabeceras()
  });
}

function achicarImagen(archivo) {
  return new Promise(function (ok, mal) {
    const img = new Image();
    const enlace = URL.createObjectURL(archivo);
    img.onload = function () {
      const max = 900;
      let w = img.width;
      let h = img.height;
      if (w > h && w > max) {
        h = Math.round(h * max / w);
        w = max;
      } else if (h > max) {
        w = Math.round(w * max / h);
        h = max;
      }
      const lienzo = document.createElement("canvas");
      lienzo.width = w;
      lienzo.height = h;
      lienzo.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(enlace);
      lienzo.toBlob(function (b) { ok(b); }, "image/jpeg", 0.85);
    };
    img.onerror = function () {
      mal(new Error("No se pudo leer la imagen"));
    };
    img.src = enlace;
  });
}

async function subirFoto(archivo) {
  const s = await sesionValida();
  if (!s) throw new Error("Tu sesión terminó, vuelve a iniciar sesión");
  const imagen = await achicarImagen(archivo);
  const ruta = s.user.id + "/" + Date.now() + ".jpg";
  await pedir("/storage/v1/object/fotos/" + ruta, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + s.access_token, "Content-Type": "image/jpeg" },
    body: imagen
  });
  return SUPABASE_URL + "/storage/v1/object/public/fotos/" + ruta;
}

function escapar(texto) {
  return String(texto == null ? "" : texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parametro(nombre) {
  return new URLSearchParams(location.search).get(nombre);
}

function numeroWhatsapp(telefono) {
  let n = String(telefono || "").replace(/\D/g, "");
  if (n.length === 9) n = "51" + n;
  return n;
}

function calcularEdad(fecha) {
  if (!fecha) return "";
  const nac = new Date(fecha + "T00:00:00");
  const hoy = new Date();
  let meses = (hoy.getFullYear() - nac.getFullYear()) * 12 + hoy.getMonth() - nac.getMonth();
  if (hoy.getDate() < nac.getDate()) meses--;
  if (meses < 0) return "";
  if (meses < 1) return "Menos de 1 mes";
  if (meses < 12) return meses + (meses === 1 ? " mes" : " meses");
  const anios = Math.floor(meses / 12);
  return anios + (anios === 1 ? " año" : " años");
}

function formatoFecha(fecha) {
  if (!fecha) return "";
  const p = fecha.split("-");
  return p[2] + "/" + p[1] + "/" + p[0];
}

function guardarPendiente(codigo, activacion) {
  localStorage.setItem("patitag_pendiente", JSON.stringify({ codigo: codigo, activacion: activacion }));
}

function leerPendiente() {
  try {
    return JSON.parse(localStorage.getItem("patitag_pendiente"));
  } catch (e) {
    return null;
  }
}

function borrarPendiente() {
  localStorage.removeItem("patitag_pendiente");
}

const MENSAJES_ACTIVACION = {
  no_existe: "Ese código de placa no existe",
  ya_activada: "Esta placa ya fue activada por otra persona",
  codigo_incorrecto: "El código de activación no es correcto",
  bloqueada: "Esta placa se bloqueó por muchos intentos. Escríbenos para ayudarte",
  sin_sesion: "Primero inicia sesión"
};

async function activarPlaca(codigo, activacion) {
  const r = await rpc("activar_placa", { p_codigo: codigo, p_activacion: activacion });
  if (r === "ok" || r === "ya_es_tuya") return { ok: true };
  return { ok: false, mensaje: MENSAJES_ACTIVACION[r] || "No se pudo activar la placa" };
}

function mostrarAviso(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = "aviso " + (tipo || "error");
  elemento.hidden = !texto;
}
