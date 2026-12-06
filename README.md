# Plataformas saya

Tienda web estática de combos y plataformas de streaming con carrito interactivo y envío directo de pedidos por WhatsApp (`315 894 8875`).

## Estructura del proyecto

- `index.html`: Estructura semántica, secciones del catálogo, carrito lateral y metadatos Open Graph.
- `styles.css`: Diseño responsivo completo (escritorio, tablet y móvil desde `320px`).
- `app.js`: Catálogo de 32 combos y 18 plataformas individuales, filtros, buscadores, persistencia en `localStorage` y generador de mensaje de pedido para WhatsApp.
- `assets/fonts/`: Fuentes locales `Baloo 2`, `Nunito` y `Pacifico` en formato `.woff2`.
- `vercel.json`: Configuración de despliegue estático para Vercel (URLs limpias y caché inmutable de fuentes).

## Despliegue en Vercel

Este proyecto es 100% estático (sin paso de compilación requerido):

1. Importa este repositorio en Vercel.
2. Deja **Framework Preset** en `Other` y **Output Directory** en `.` (raíz).
3. Despliega directamente.
