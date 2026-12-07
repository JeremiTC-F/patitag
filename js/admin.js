const aviso = document.getElementById("aviso");
const tabla = document.getElementById("tabla");
let placas = [];
let filtro = "todas";

function enlacePlaca(codigo) {
  return SITIO_URL + "p.html?c=" + codigo;
}

function dibujar() {
  const visibles = placas.filter(function (p) {
    return filtro === "todas" || p.estado === filtro;
  });
  const activas = placas.filter(function (p) { return p.estado === "activa"; }).length;
  document.getElementById("resumen").textContent = placas.length + " placas · " + activas + " activadas · " + (placas.length - activas) + " sin activar";

  if (!visibles.length) {
    tabla.innerHTML = '<p class="vacio">No hay placas aquí</p>';
    return;
  }
  tabla.innerHTML = visibles.map(function (p) {
    return '<div class="placa-admin"><div class="qr" id="qr-' + p.codigo + '"></div>' +
      '<strong>' + escapar(p.codigo) + '</strong>' +
      '<div>Activación: <b>' + escapar(p.codigo_activacion) + '</b></div>' +
      '<div class="estado ' + (p.estado === "activa" ? "normal" : "perdido") + '">' + (p.estado === "activa" ? "Activada" : "Sin activar") + '</div>' +
      '<div class="no-imprimir" style="margin-top:8px"><button class="enlace" type="button" data-codigo="' + p.codigo + '">Descargar QR</button></div></div>';
  }).join("");

  visibles.forEach(function (p) {
    new QRCode(document.getElementById("qr-" + p.codigo), {
      text: enlacePlaca(p.codigo),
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

async function cargar() {
  placas = await leer("placas", "select=codigo,codigo_activacion,estado,activada_en,creado&order=creado.desc");
  dibujar();
}

document.querySelectorAll("[data-filtro]").forEach(function (b) {
  b.addEventListener("click", function () {
    filtro = b.dataset.filtro;
    document.querySelectorAll("[data-filtro]").forEach(function (x) {
      x.classList.toggle("activa", x === b);
    });
    dibujar();
  });
});

document.getElementById("btnImprimir").addEventListener("click", function () {
  window.print();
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
    await cargar();
  } catch (err) {
    mostrarAviso(aviso, err.message);
  }
  boton.disabled = false;
});

async function iniciar() {
  const s = await sesionValida();
  if (!s) {
    location.href = "cuenta.html?modo=ingreso";
    return;
  }
  try {
    const admin = await rpc("es_admin");
    if (!admin) {
      mostrarAviso(aviso, "Esta página es solo para el administrador de PatiTag");
      return;
    }
    if (typeof QRCode === "undefined") {
      mostrarAviso(aviso, "No se pudo cargar el generador de QR, revisa tu internet");
      return;
    }
    document.getElementById("zonaCrear").hidden = false;
    document.getElementById("zonaLista").hidden = false;
    await cargar();
  } catch (err) {
    mostrarAviso(aviso, err.message);
  }
}

iniciar();
