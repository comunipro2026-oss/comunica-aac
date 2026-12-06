/* ══════════════════════════════════════════════════════════════════
   ComuniCAP — Service Worker (App Shell offline)
   ──────────────────────────────────────────────────────────────────
   BLOQUEANTE 6 — CAUSA RAÍZ REAL:
   app.html nunca tenía un sw.js real desplegado (el propio código lo
   admitía en un comentario: "Para activar SW offline completo, crear
   archivo sw.js separado en el repo" — nunca se hizo), y además tenía
   meta tags Cache-Control/Pragma/Expires en "no-cache, no-store" que
   le prohibían al navegador guardar cualquier copia de la página.
   Resultado: sin internet, la app ni siquiera podía CARGAR — no es que
   perdiera datos, es que no arrancaba. Para un dispositivo de
   comunicación de una persona no verbal, eso es el peor escenario
   posible.

   IMPORTANTE — ESTO REQUIERE UN PASO DE DESPLIEGUE:
   Este archivo debe subirse a la MISMA carpeta/origen donde vive
   app.html (ComuniCAP ya lo busca automáticamente en esa ruta — ver
   el bloque "Service Worker: modo offline para CAA" al final de
   app.html). Un archivo HTML solo no puede registrarse a sí mismo
   como Service Worker; necesita este archivo separado, servido por
   HTTPS, en el mismo path. Si se sube tal cual con el nombre "sw.js"
   junto a app.html, el registro ya existente en app.html lo detecta
   solo (hace un HEAD request a sw.js antes de registrar).
   ══════════════════════════════════════════════════════════════════ */

// Subir este número cada vez que se publique una nueva versión de
// index.html — fuerza a los dispositivos ya instalados a bajar la nueva
// versión en vez de quedarse pegados en una copia vieja en caché.
const CACHE_VERSION = 'comunicap-licencias-v20261206';
const APP_SHELL = [
  './',
  './index.html',
  './license-status.js?v=20261206',
  './felt-pictograms.js',
  './felt-pictograms.js?v=20261205',
  './fieltro/abrazo.jpg',
  './fieltro/aburrido.jpg',
  './fieltro/aca.jpg',
  './fieltro/agua.jpg',
  './fieltro/alla.jpg',
  './fieltro/arroz.jpg',
  './fieltro/ayuda.jpg',
  './fieltro/banarse.jpg',
  './fieltro/bano.jpg',
  './fieltro/barbaro.jpg',
  './fieltro/basta.jpg',
  './fieltro/beber.jpg',
  './fieltro/bo.jpg',
  './fieltro/buenasnoches.jpg',
  './fieltro/buendia.jpg',
  './fieltro/calor.jpg',
  './fieltro/cansado.jpg',
  './fieltro/carne.jpg',
  './fieltro/cepillarse_dientes.jpg',
  './fieltro/chau.jpg',
  './fieltro/che.jpg',
  './fieltro/chiquilin.jpg',
  './fieltro/comer.jpg',
  './fieltro/contento.jpg',
  './fieltro/cuando.jpg',
  './fieltro/dale.jpg',
  './fieltro/dame.jpg',
  './fieltro/denada.jpg',
  './fieltro/desayunar.jpg',
  './fieltro/descansar.jpg',
  './fieltro/deuna.jpg',
  './fieltro/donde.jpg',
  './fieltro/dormir.jpg',
  './fieltro/elegir.jpg',
  './fieltro/enfermo.jpg',
  './fieltro/enojado.jpg',
  './fieltro/escuchar.jpg',
  './fieltro/escuela.jpg',
  './fieltro/espera.jpg',
  './fieltro/frio.jpg',
  './fieltro/fruta.jpg',
  './fieltro/galletitas.jpg',
  './fieltro/gracias.jpg',
  './fieltro/guri.jpg',
  './fieltro/hablar.jpg',
  './fieltro/hambre.jpg',
  './fieltro/hola.jpg',
  './fieltro/huevo.jpg',
  './fieltro/ir.jpg',
  './fieltro/joya.jpg',
  './fieltro/jugar.jpg',
  './fieltro/lavarse_manos.jpg',
  './fieltro/leche.jpg',
  './fieltro/mas.jpg',
  './fieltro/mate.jpg',
  './fieltro/meduele.jpg',
  './fieltro/megusta.jpg',
  './fieltro/miedo.jpg',
  './fieltro/mirar.jpg',
  './fieltro/mochila.jpg',
  './fieltro/necesito.jpg',
  './fieltro/no.jpg',
  './fieltro/nomegusta.jpg',
  './fieltro/noquiero.jpg',
  './fieltro/nosvemos.jpg',
  './fieltro/ordenar.jpg',
  './fieltro/otravez.jpg',
  './fieltro/pan.jpg',
  './fieltro/peinarse.jpg',
  './fieltro/perdon.jpg',
  './fieltro/pijama.jpg',
  './fieltro/porfavor.jpg',
  './fieltro/pucha.jpg',
  './fieltro/que.jpg',
  './fieltro/quien.jpg',
  './fieltro/quiero.jpg',
  './fieltro/salir.jpg',
  './fieltro/sed.jpg',
  './fieltro/si.jpg',
  './fieltro/sorprendido.jpg',
  './fieltro/tabien.jpg',
  './fieltro/tarea.jpg',
  './fieltro/tele.jpg',
  './fieltro/terminar.jpg',
  './fieltro/tranquilo.jpg',
  './fieltro/triste.jpg',
  './fieltro/venir.jpg',
  './fieltro/vestirse.jpg',
  './fieltro/vos.jpg',
  './fieltro/ya.jpg',
  './fieltro/yo.jpg',
  './fieltro/yogur.jpg',
  './manifest.json',
  './icon-192.png',
  './tablero-comunicap-adriana.jpg',
  './pictograms/alto.png',
  './pictograms/ayuda.png',
  './pictograms/descanso.png',
  './pictograms/espera.png',
  './pictograms/informacion.png',
  './pictograms/no-quiero.png',
  './pictograms/quiero.png',
  './pictograms/seguridad.png',
  './pictograms/terminar.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      // No falla la instalación entera si alguna de las rutas no existe
      // (por ejemplo si el archivo real no se llama index.html) —
      // cachea las que sí resuelven.
      return Promise.all(
        APP_SHELL.map((url) =>
          cache.add(url).catch(() => {})
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k.startsWith('comunicap-') && k !== CACHE_VERSION).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Solo cachear GET — nunca interceptar POST/PATCH (login, guardado en
  // Supabase, etc.) para no interferir con la sincronización real.
  if (req.method !== 'GET') return;

  // Llamadas a Supabase / APIs externas: siempre red, nunca caché —
  // los datos clínicos y de licencia deben ser lo más frescos posible
  // cuando hay conexión, y si no hay conexión el código de la app ya
  // maneja el error de red de forma segura (ver verificarSesionActiva).
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // HTML y lógica: actualizar primero desde la red, conservando la copia offline.
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.js')) {
    event.respondWith(caches.open(CACHE_VERSION).then(async cache => {
      try { const res=await fetch(req); if(res.ok) await cache.put(req,res.clone()); return res; }
      catch(e) { return (await cache.match(req)) || new Response('Sin conexión',{status:503}); }
    }));
    return;
  }
  // App shell (HTML/CSS/JS/imágenes propias): cache-first con
  // actualización en segundo plano (stale-while-revalidate). Así la
  // app abre INSTANTÁNEAMENTE incluso sin red, y se actualiza sola en
  // cuanto vuelve la conexión.
  event.respondWith(
    caches.open(CACHE_VERSION).then((cache) =>
      cache.match(req).then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && res.status === 200) cache.put(req, res.clone());
            return res;
          })
          .catch(() => cached); // sin red y sin caché: no hay nada más que ofrecer
        return cached || networkFetch;
      })
    )
  );
});
