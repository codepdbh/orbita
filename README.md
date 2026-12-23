# Órbita

[Ver el contador en GitHub Pages](https://codepdbh.github.io/orbita/)

Una colección interactiva de 25 fechas internacionales y festividades populares. Cada cuenta termina a medianoche según la hora local del dispositivo. El saludo se mantiene durante todo el día. Al día siguiente, el contador elige la próxima fecha.

- Arrastra la esfera para girar la escena en 3D o tócala para agitarla.
- Acaricia al gato con un toque o con la tecla Intro cuando tenga el foco. Al celebrar se pone una corona, salta y saluda con la patita.
- En Navidad, Santa sobrevuela la aldea y tres renos caminan sobre la nieve. Al cambiar de fecha también aparecen otros visitantes, como abejas, peces y murciélagos.
- Cambia de fecha con las flechas, el teclado o **Calendario**.
- Prueba los fuegos artificiales desde **Calendario → Probar la celebración**.
- Activa la música con el altavoz. El sonido se genera en el navegador y comienza silenciado.

## Desarrollo

Usa Node.js 22.12 o posterior y ejecuta `npm ci`, seguido de `npm run dev`. Para probar la lógica del calendario usa `npm test`. Con `npm run build` se genera la carpeta estática `dist`, cuyo contenido se publica en la raíz de la rama `gh-pages`.

La aplicación utiliza HTML, CSS, JavaScript, Three.js y Web Audio. Sin WebGL 2 muestra vistas prerenderizadas de las mismas esculturas. Respeta la preferencia del sistema para reducir el movimiento.

Las fechas fijas y sus mensajes se editan en [src/dates.js](src/dates.js). La selección combina festividades populares y fechas del [calendario de las Naciones Unidas](https://www.un.org/observances/list-days-weeks). Los nombres están abreviados para la pantalla.

Los personajes de [src/winter.js](src/winter.js) y [src/visitors.js](src/visitors.js) usan las trayectorias de [src/paths.js](src/paths.js). En dispositivos sin WebGL se muestran secuencias de fotogramas en WebP con los mismos recorridos.

El gato está modelado y articulado en [src/cat-model.js](src/cat-model.js). Se conserva al cambiar de fecha. El archivo `public/cat.webp` contiene cuatro secuencias de diez fotogramas de ese modelo para navegadores sin WebGL.

## Recursos

Los paisajes fueron creados con ImageGen. Las figuras se construyen en [src/models.js](src/models.js). La Tierra utiliza datos de [Natural Earth distribuidos por World Atlas](https://github.com/topojson/world-atlas). Las fuentes son DM Serif Display y Plus Jakarta Sans. Los avisos de licencia se incluyen en [public/licenses](public/licenses).

[Desarrollado por CODEPDBH](https://github.com/codepdbh)
