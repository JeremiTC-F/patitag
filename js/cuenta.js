const tabRegistro = document.getElementById("tabRegistro");
const tabIngreso = document.getElementById("tabIngreso");
const formRegistro = document.getElementById("formRegistro");
const formIngreso = document.getElementById("formIngreso");
const aviso = document.getElementById("aviso");
const pendiente = leerPendiente();

if (pendiente) {
  mostrarAviso(document.getElementById("avisoPlaca"), "Vas a activar la placa " + pendiente.codigo + ". Crea tu cuenta o inicia sesión para continuar.", "info");
}

function cambiarPestana(registro) {
  tabRegistro.classList.toggle("activa", registro);
  tabIngreso.classList.toggle("activa", !registro);
  tabRegistro.setAttribute("aria-selected", registro);
  tabIngreso.setAttribute("aria-selected", !registro);
  formRegistro.hidden = !registro;
  formIngreso.hidden = registro;
  mostrarAviso(aviso, "");
}

tabRegistro.addEventListener("click", function () { cambiarPestana(true); });
tabIngreso.addEventListener("click", function () { cambiarPestana(false); });

if (parametro("modo") === "ingreso") cambiarPestana(false);

async function continuar() {
  const p = leerPendiente();
  if (!p) {
    location.href = "panel.html";
    return;
  }
  try {
    const r = await activarPlaca(p.codigo, p.activacion);
    borrarPendiente();
    if (r.ok) {
      location.href = "mascota.html?placa=" + encodeURIComponent(p.codigo);
    } else {
      location.href = "p.html?c=" + encodeURIComponent(p.codigo) + "&error=" + encodeURIComponent(r.mensaje);
    }
  } catch (err) {
    mostrarAviso(aviso, err.message);
  }
}

function bloquear(form, si) {
  const b = form.querySelector("button[type=submit]");
  b.disabled = si;
  b.dataset.texto = b.dataset.texto || b.textContent;
  b.textContent = si ? "Espera..." : b.dataset.texto;
}

formRegistro.addEventListener("submit", async function (e) {
  e.preventDefault();
  const nombre = document.getElementById("rNombre").value.trim();
  const telefono = document.getElementById("rTelefono").value.trim();
  const correo = document.getElementById("rCorreo").value.trim();
  const clave = document.getElementById("rClave").value;
  if (!nombre || !telefono || !correo || !clave) {
    mostrarAviso(aviso, "Completa todos los campos");
    return;
  }
  if (telefono.replace(/\D/g, "").length < 9) {
    mostrarAviso(aviso, "Escribe un teléfono válido (9 dígitos)");
    return;
  }
  if (clave.length < 6) {
    mostrarAviso(aviso, "La contraseña debe tener al menos 6 caracteres");
    return;
  }
  bloquear(formRegistro, true);
  try {
    let conSesion = await registrar(nombre, telefono, correo, clave);
    if (!conSesion) {
      try {
        await iniciarSesion(correo, clave);
        conSesion = true;
      } catch (err) {
        conSesion = false;
      }
    }
    if (conSesion) {
      await continuar();
    } else {
      cambiarPestana(false);
      document.getElementById("iCorreo").value = correo;
      mostrarAviso(aviso, "Te enviamos un correo para confirmar tu cuenta. Confírmalo y luego inicia sesión aquí.", "ok");
    }
  } catch (err) {
    mostrarAviso(aviso, err.message);
  }
  bloquear(formRegistro, false);
});

formIngreso.addEventListener("submit", async function (e) {
  e.preventDefault();
  const correo = document.getElementById("iCorreo").value.trim();
  const clave = document.getElementById("iClave").value;
  if (!correo || !clave) {
    mostrarAviso(aviso, "Escribe tu correo y contraseña");
    return;
  }
  bloquear(formIngreso, true);
  try {
    await iniciarSesion(correo, clave);
    await continuar();
  } catch (err) {
    mostrarAviso(aviso, err.message);
  }
  bloquear(formIngreso, false);
});

sesionValida().then(function (s) {
  if (s && !pendiente) location.href = "panel.html";
  if (s && pendiente) continuar();
});
