Genera una experiencia interactiva, el proyecto trata sobre la banda TheXX.
El proyecto inicia con una pantalla de bienvenida, tiene de contenido:
Título: The XX
Tagline: Sonido electrónico limpio
Descripción: Siéntelos como si fuera la primera vez
CTA: Conoce a la banda

Nav: De inicio pon una pantalla dividida en 3, el nombre será un link que te lleve a un apartado, donde podrá verse detalle de cada integrante.
Construye un apartado para cada personaje considerando las siguientes características individuales.
Oliver
Canción: Hideous (Trata sobre VIH)
Sensación:  Shock, alto impacto emocional, solidaridad.
Gótico
Formas:
Cuadradas
Beige
Negro
Blanco

Romy
Canción: Strong
Sensación: Alivio, Fuerza, Energía
Repetitiva
Radial
Verde Neón
Azul Neón
Rosa Neón

Jamie
Canción: Life
Sensación: Alegría, energía, ganas de bailar
Rápido
Líneas
Blanco
Negro
De cada uno de las secciones de integrantes genera un sketch en p5.js, que sea audioreactivo con formas de las que define cada integrante.

---

## Resumen de cambios pedidos (por categoría)

1. **Contenido y textos**
   - Nombres corregidos: Oliver, Romy y Jamie XX.
   - Sección "La banda": amigos que se conocieron en Londres, su sonido minimalista y los tres álbumes (*xx*, *Coexist*, *I See You*) con portada y canciones.
   - Cada artista con su álbum (*Hideous Bastard*, *Mid Air*, *In Waves*) y su canción resaltada: Hideous, Strong y Baddy On The Floor.
   - Sección final "El regreso" sobre la banda unida otra vez, con la playlist de Spotify.

2. **Fotos e imágenes**
   - Foto circular de la banda en el inicio (debajo de "The XX" en celular), fotos de los integrantes y retratos de cada artista sin la etiqueta "Retrato".
   - Favicon: una × blanca sobre negro.

3. **Música y audio**
   - Aviso al entrar para activar la música, con botón fijo para pausarla.
   - Botón para reproducir la canción de cada artista; el micrófono pausa la música.
   - Todas las canciones van en loop y, al pausar y volver a dar play, continúan donde se quedaron.

4. **Visuales audioreactivos**
   - Los círculos del inicio y el fondo de cada artista reaccionan al sonido, centrados en su nombre.
   - Oliver: cuadros beige con puntos brillantes que lo rodean por toda la sección y esquivan el cursor o los toques.
   - Romy: anillos y rayos neón. Jamie XX: ondas suaves de derecha a izquierda.
   - El regreso: cuadrados hechos de ondas, en blanco y negro y con poco brillo para leer el texto.
   - Se probó un visual único que cambiaba con el scroll, pero se descartó.

5. **Menú y celular**
   - Barra de menú siempre visible arriba; "THE XX" regresa al inicio.
   - Menú de tres rayas en celular, fijo durante todo el recorrido, con hover en ambos menús.
   - En celular todo queda centrado y no aparece nada del modo teclado.

6. **Easter egg (clic en la foto de la banda)**
   - Zona secreta con un visual que se transforma de Oliver → Romy → Jamie XX → Alec, como magia.
   - Botones para 5 canciones (Intro, Hideous, Strong, Baddy On The Floor, Waited All Night), sliders de intensidad, cantidad y movimiento, y un link de YouTube, SoundCloud o Spotify.
   - Las chispas esquivan el cursor y salen disparadas con un clic.

7. **Sección oculta "About me"**
   - Un ✦ en el menú (siempre visible en celular) abre la sección de Alec: "Mezclador de realidades. Experimentador de sueños."
   - Visual minimalista de una echeveria con centro negro y solo las puntas en verde y rosa, que gira con la música.
   - Texto centrado con foto, y suena "Waited All Night" al abrirla.

8. **Accesibilidad y detalles técnicos**
   - Modo opcional "Activar lectura con teclado" (solo en computadora): el Tab recorre las partes importantes y las centra en pantalla.
   - Números de versión en los archivos (`?v=…`) para que el navegador no muestre versiones viejas.
