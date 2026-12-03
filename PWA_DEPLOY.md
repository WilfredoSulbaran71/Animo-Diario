# Documentación PWA y Despliegue Estático — Ánimo Diario

## Archivos clave para instalación y funcionamiento offline

- **`vite.config.ts`**: Configura `vite-plugin-pwa` (`registerType: 'autoUpdate'`), genera el manifiesto y el Service Worker con Workbox, y copia los recursos de `src/assets/images/` en `dist/src/assets/images/` antes de indexar el precaché.
- **`index.html`**: Incluye las etiquetas `<meta name="theme-color">`, `apple-mobile-web-app-capable`, `apple-touch-icon` y enlaces de favicon.
- **`public/pwa-192x192.png`**: Icono de aplicación de `192 × 192` px (`purpose: "any"`).
- **`public/pwa-512x512.png`**: Icono de aplicación de `512 × 512` px (`purpose: "any"`).
- **`public/pwa-maskable-512x512.png`**: Icono adaptable de `512 × 512` px con margen de seguridad para recortes en Android (`purpose: "maskable"`).
- **`public/apple-touch-icon.png`**: Icono PNG de `180 × 180` px para iOS Safari.
- **`public/favicon.ico`** y **`public/icon.svg`**: Iconos de pestaña para navegadores de escritorio y móviles.
- **`src/main.tsx`**: Registra el Service Worker al iniciar (`registerSW({ immediate: true })`).
- **`src/hooks/usePWAInstall.ts`** y **`src/components/PWAInstallButton.tsx`**: Gestionan la instalación nativa (`beforeinstallprompt`) y la guía para iOS Safari, ocultándose automáticamente en modo `standalone`.
- **`src/hooks/useOnlineStatus.ts`** y **`src/components/OfflineIndicator.tsx`**: Indican al usuario cuando la app funciona sin conexión.

## Archivos generados al compilar (`npm run build`)

Al ejecutar `npm run build`, la carpeta `dist/` contiene todo lo necesario para servir como sitio estático con HTTPS:

- `dist/index.html`
- `dist/manifest.webmanifest` (Web App Manifest con `display: "standalone"`, `orientation: "portrait-primary"`, `theme_color: "#f7f7f4"`, `background_color: "#f7f7f4"`).
- `dist/sw.js` y `dist/workbox-*.js` (Service Worker con precaché de HTML, JS, CSS, iconos y las 6 imágenes 3D optimizadas).
- `dist/assets/` (JavaScript y CSS compilados con el catálogo `quotes.json` empaquetado).
- `dist/src/assets/images/` (ilustraciones 3D optimizadas para carga rápida y uso offline).

## Publicación en alojamiento estático con HTTPS

1. Ejecuta `npm run build`.
2. Publica el contenido completo de la carpeta `dist/` en cualquier hosting estático compatible con HTTPS (por ejemplo: Cloudflare Pages, Vercel, Netlify, GitHub Pages o Firebase Hosting).
3. Asegúrate de servir todas las rutas en HTTPS y redirigir rutas SPA hacia `/index.html` si es necesario.
