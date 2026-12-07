# PatiTag

Placas QR para mascotas: "Si se pierde, su placa habla por él".

Web hecha con HTML, CSS y JavaScript, con Supabase como base de datos.

## Páginas

- `index.html`: inicio
- `p.html?c=CODIGO`: la página que abre el QR (perfil del perrito, o "activa tu placa" si es nueva)
- `editar.html?c=CODIGO`: el dueño pone su PIN y llena o edita los datos
- `admin.html`: crear placas e imprimir sus QR con su PIN (solo administrador)

## Base de datos (Supabase)

Tablas: `placas` (código y PIN) y `mascotas` (datos del perrito y del dueño).
Funciones: `ver_placa`, `abrir_para_editar`, `guardar_mascota`, `crear_placas`, `es_admin`.
Fotos en el bucket `fotos`.
