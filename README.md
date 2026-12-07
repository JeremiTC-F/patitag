# PatiTag

Placas QR para mascotas: "Si se pierde, su placa habla por él".

Web hecha con HTML, CSS y JavaScript, con Supabase como base de datos.

## Páginas

- `index.html`: inicio
- `p.html?c=CODIGO`: la página que abre el QR de la placa (activar placa o perfil del perrito)
- `cuenta.html`: crear cuenta / iniciar sesión
- `panel.html`: mis mascotas, marcar como perdido, activar otra placa
- `mascota.html`: llenar o editar datos del perrito y sus vacunas
- `admin.html`: crear lotes de placas e imprimir sus QR (solo administrador)

## Base de datos (Supabase)

Tablas: `placas`, `perfiles`, `mascotas`, `vacunas`, `admins`.
Funciones: `estado_placa`, `perfil_publico`, `activar_placa`, `crear_placas`, `es_admin`.
Fotos en el bucket `fotos`.
