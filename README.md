# Outfy

App para crear outfits con tu propia ropa. Fotografía cada prenda (cámara del móvil o galería), Outfy detecta su color, la dibuja y te propone combinaciones según el estilo que pidas, el tiempo que hace, la temporada y lo que es tendencia.

Este repositorio es el **frontend en Angular 22** (standalone components, signals, zoneless, control flow `@if/@for`). La API está en [`outfy-back`](https://github.com/CristianCervera/outfy-back) (NestJS + PostgreSQL).

## Pantallas

**Usuario**
- **Hoy · ¿Qué me pongo hoy?**: tiempo actual de tu ubicación (o temperatura manual), outfit recomendado con sus motivos, consejos (lluvia, cambios de temperatura), alternativas y tendencias de la temporada. «Me lo pongo» lo guarda en tu historial.
- **Armario**: tus prendas como dibujo o como foto, con filtros por tipo, búsqueda y favoritas.
- **Nueva prenda**: «Hacer foto» abre la cámara trasera del móvil y «Elegir de la galería» el selector de imágenes. La foto se reduce en el navegador antes de subirla, el servidor detecta los colores y puedes corregirlos con el cuentagotas tocando la foto. El dibujo de la prenda se actualiza en directo con el color, el tipo y el estampado.
- **Generar**: eliges estilo (casual, elegante, formal, trabajo, deportivo, urbano, fiesta, boho, minimalista), tiempo y, si quieres, prendas que deben aparecer.
- **Outfits**: los guardados, con favoritos, veces usados y editor manual con valoración en directo.
- **Perfil**: ciudad (buscador) o ubicación actual, estilos favoritos y contraseña.

**Administrador** (además de lo anterior)
- **Panel**: totales de usuarios, activos, altas por día y actividad reciente.
- **Usuarios**: buscar, filtrar, crear, editar (nombre, email, rol, contraseña), activar/desactivar y eliminar.
- **Actividad**: registro completo filtrable por acción o usuario.
- **Tendencias**: colores, estilos y prendas que están de moda, usados por el recomendador.

## Desarrollo

Requisitos: Node 22+ y la API en marcha en `http://localhost:3000` (ver `outfy-back`).

```bash
npm install
npm start          # http://localhost:4200 (proxy de /api a localhost:3000, ver proxy.conf.json)
npm test           # tests unitarios (Vitest)
npm run build      # producción en dist/outfy/browser
```

> La cámara y la geolocalización del navegador solo funcionan en `localhost` o con HTTPS. Para probar desde el móvil en la red local, sirve la app con HTTPS (`ng serve --ssl --host 0.0.0.0`).

## Despliegue

- **Render** (recomendado): el `render.yaml` de `outfy-back` despliega esta web como *static site* junto con la API (base de datos en Neon). Los pasos están en el README de `outfy-back`.
- **Docker**: `Dockerfile` construye la app y la sirve con nginx, que reenvía `/api` al servicio `api`. El `docker-compose.yml` de `outfy-back` levanta base de datos, API y web juntos.

## Estructura

```
src/app/
  core/       modelos, servicios HTTP, auth (signals + interceptor + guards), utilidades de color e imagen
  shared/     dibujo SVG de prendas, tablero de outfit, iconos, toasts
  layout/     shell con barra lateral (escritorio) y pestañas inferiores (móvil)
  pages/      auth, today, wardrobe, outfits, profile, admin
```
