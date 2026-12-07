const aviso = document.getElementById("aviso");
const tabla = document.getElementById("tabla");

async function leerPlacas() {
  const s = await sesionValida();
  return pedir("/rest/v1/placas?select=codigo,pin&order=creado.desc", {
    headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + s.access_token }
  });
}

function dibujar(placas) {
  document.getElementById("resumen").textContent = placas.length + " placas";
  if (!placas.length) {
    tabla.innerHTML = '<p class="vacio">Todavía no hay placas</p>';
    return;
  }
  tabla.innerHTML = placas.map(function (p) {
    return '<div class="placa-admin"><div class="qr" id="qr-' + p.codigo + '"></div>' +
      '<strong>' + escapar(p.codigo) + '</strong>' +
      '<div>PIN: <b>' + escapar(p.pin) + '</b></div>' +
      '<div class="no-imprimir" style="margin-top:8px"><button class="enlace" type="button" data-codigo="' + p.codigo + '">Descargar QR</button></div></div>';
  }).join("");

  placas.forEach(function (p) {
    new QRCode(document.getElementById("qr-" + p.codigo), {
      text: SITIO_URL + "p.html?c=" + p.codigo,
      width: 240,
      height: 240,
      correctLevel: QRCode.CorrectLevel.M
    });
  });

  tabla.querySelectorAll("button[data-codigo]").forEach(function (b) {
    b.addEventListener("click", function () {
      const lienzo = document.querySelector("#qr-" + b.dataset.codigo + " canvas");
      const a = document.createElement("a");
      a.href = lienzo.toDataURL("image/png");
      a.download = "PatiTag-" + b.dataset.codigo + ".png";
      a.click();
    });
  });
}

async function mostrarPanel() {
  const admin = await rpc("es_admin");
  if (!admin) {
    mostrarAviso(aviso, "Esta cuenta no es administradora");
    return;
  }
  if (typeof QRCode === "undefined") {
    mostrarAviso(aviso, "No se pudo cargar el generador de QR, revisa tu internet");
    return;
  }
  document.getElementById("zonaLogin").hidden = true;
  document.getElementById("zonaCrear").hidden = false;
  document.getElementById("zonaLista").hidden = false;
  document.getElementById("btnSalir").hidden = false;
  dibujar(await leerPlacas());
}

document.getElementById("formLogin").addEventListener("submit", async function (e) {
  e.preventDefault();
  try {
    await iniciarSesion(document.getElementById("correo").value.trim(), document.getElementById("clave").value);
    mostrarAviso(aviso, "");
    await mostrarPanel();
  } catch (err) {
    mostrarAviso(aviso, err.message);
  }
});

document.getElementById("formLote").addEventListener("submit", async function (e) {
  e.preventDefault();
  const cantidad = Number(document.getElementById("cantidad").value);
  if (!cantidad || cantidad < 1 || cantidad > 200) {
    mostrarAviso(aviso, "La cantidad debe ser entre 1 y 200");
    return;
  }
  const boton = e.target.querySelector("button");
  boton.disabled = true;
  try {
    await rpc("crear_placas", { p_cantidad: cantidad });
    mostrarAviso(aviso, "Se crearon " + cantidad + " placas nuevas", "ok");
    dibujar(await leerPlacas());
  } catch (err) {
    mostrarAviso(aviso, err.message);
  }
  boton.disabled = false;
});

document.getElementById("btnImprimir").addEventListener("click", function () {
  window.print();
});

document.getElementById("btnSalir").addEventListener("click", function () {
  borrarSesion();
  location.reload();
});

sesionValida().then(function (s) {
  if (s) {
    mostrarPanel().catch(function (err) { mostrarAviso(aviso, err.message); });
  } else {
    document.getElementById("zonaLogin").hidden = false;
  }
});
