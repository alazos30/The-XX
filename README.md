# The XX — experiencia audiovisual

Micrositio interactivo inspirado en The xx. Presenta una bienvenida y una navegación por los universos visuales de Olliver, Romie y Jamie. Cada integrante tiene un sketch propio hecho en p5.js que reacciona al micrófono o a un archivo de audio local.

## Ejecutar

Abre `index.html` en un navegador. Para habilitar el micrófono, sirve la carpeta desde `localhost` o HTTPS; los navegadores bloquean el acceso al micrófono en páginas servidas por HTTP sin cifrar. También puedes elegir un archivo de audio desde cada perfil. El archivo se procesa en el navegador y no se sube.

## Estructura

- `index.html`: contenido, navegación y puntos de montaje de los sketches.
- `css/style.css`: sistema visual, perfiles y adaptación móvil.
- `js/cosa.js`: audio compartido, controles y dibujos p5.js en modo instancia.

Los sketches usan el mismo `AudioContext` y `AnalyserNode`; al entrar en pantalla se activa el dibujo correspondiente y los que quedan fuera se pausan. Olliver responde con contraste y cuadrados, Romie con anillos radiales repetitivos, y Jamie con líneas de movimiento rápido.

La página carga p5.js y las fuentes desde CDN, por lo que necesita conexión a internet para cargar esas dependencias.
