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

## Historial de cambios pedidos (prompts posteriores)

1. **Ajustes iniciales**
   - Cambiar "Olliver" por "Oliver" en todo el proyecto.
   - Mostrar un aviso al abrir la página para activar la música de la carpeta `sound`.
   - Quitar la × suelta del inicio y dejar un espacio circular para la foto de la banda.
   - En la sección 2, cambiar los gráficos por fotos de cada integrante.
   - En cada artista, poner el visual audioreactivo de fondo y una foto donde antes estaba el visual.
2. **Más espacio y álbumes**
   - Dar más espacio a cada artista.
   - Poner la lista de canciones de cada álbum: *Hideous Bastard* (Oliver), *Mid Air* (Romy) e *In Waves* (Jamie).
   - Cambiar el visual de Jamie por ondas que van de derecha a izquierda, como en su portada, y que reaccionen al sonido.
3. **Nombres, canciones y sección de la banda**
   - Hacer menos bruscas las ondas de Jamie.
   - Cambiar los nombres a "Jamie XX" y "Romy".
   - Poder poner una canción en la sección de cada artista.
   - Agregar después del inicio una sección sobre la banda: amigos que se conocieron en Londres, su sonido minimalista y que cada uno hizo su álbum, con el mismo lenguaje de sentimientos.
   - Dejar espacio para las portadas de los tres álbumes de The XX (*xx*, *Coexist*, *I See You*) con sus listas de canciones.
4. **Detalles del inicio y el cierre**
   - Que los círculos del inicio se muevan con la música.
   - Centrar los visuales de Oliver y Romy en el nombre, porque la foto los tapaba.
   - Que la × del final no quede cruzada por "Siéntelos como si fuera la primera vez".
5. **Sección final con la playlist**
   - Agregar la playlist de Spotify.
   - Crear una sección final sobre su regreso como banda y lo que se puede esperar de los tres juntos después de crecer como solistas.
6. **"Se ve todo mal" después del commit**
   - Era el navegador usando el CSS y el JS viejos. Se arregló con números de versión en las rutas (`?v=…`).
7. **Micrófono y visual del regreso**
   - Pausar la música al activar el micrófono.
   - Crear un visual en "Tres caminos" donde se unan los tres estilos.
8. **Cuadrados de ondas**
   - Cambiar ese visual por cuadrados hechos de ondas con los colores de Romy, centrados en el texto.
9. **Blanco y negro**
   - Cambiar esos cuadrados a blanco y negro.
10. **Menos brillo**
    - Bajar el brillo de ese visual para que el texto se lea bien.
11. **Inicio en celular**
    - Poner la foto de la banda debajo de "The XX" y centrar todo.
12. **Canción de Jamie y etiquetas "Retrato"**
    - En Jamie, cambiar "Escucha / Life" por *Baddy On The Floor* y resaltar su número (04) en la lista.
    - Quitar la etiqueta "Retrato" de las fotos de los tres artistas.
13. **Puntos de Oliver**
    - Hacer que brillen más los puntitos que flotan, sin cambiar nada más.
14. **Menú de tres rayas**
    - En celular, pasar el menú de arriba a un botón de tres rayas que despliegue todas las opciones.
15. **Botón fijo**
    - Que las tres rayas se queden visibles durante todo el recorrido.
16. **Hover del menú**
    - Agregar un efecto al pasar el mouse, en el menú de tres rayas y en el menú normal de pantalla grande.
17. **Easter egg**
    - Al picar la foto de la banda del inicio, se abre una zona secreta con un visual audioreactivo que combina los tres universos de manera fluida, como magia.
18. **Canciones en la zona secreta**
    - Poder cambiar entre las 4 canciones (Intro, Oliver, Romy y Jamie XX) dentro de la zona secreta.
19. **Ajustes de la zona secreta**
    - Quitar el texto "Zona secreta".
    - Agregar sliders para controlar la intensidad, la cantidad y el movimiento de los visuales.
    - Agregar la opción "Escoge tu audio" para usar cualquier canción propia.
20. **"Elige un audio" solo en el visualizer**
    - Quitar la opción "o elige un audio" de las secciones de los artistas; ahora solo existe dentro de la zona secreta.
21. **Audio desde YouTube, SoundCloud o Spotify**
    - En la zona secreta, poder escoger una canción pegando un link de YouTube, SoundCloud o Spotify en lugar de un archivo de la computadora.
22. **Quitar "Escoge tu audio"**
    - Quitar la opción de elegir un archivo de la computadora en la zona secreta; quedan las 4 canciones y el link.
23. **Visual global con scroll (descartado)**
    - Un solo visual fijo detrás de la página principal que se queda mientras haces scroll y se va transformando en el visual de cada sección: Oliver (cuadrados beige y puntos), Romy (anillos y rayos neón), Jamie XX (ondas) y El regreso (cuadrados de ondas en blanco y negro).
    - Después se pidió regresarlo a como estaba: cada sección vuelve a tener su propio visual.
24. **Favicon**
    - Agregar un ícono de pestaña: una × blanca sobre negro (también como ícono de iPhone).
25. **Partículas que esquivan el cursor**
    - Los puntos de Oliver se apartan del cursor; en celular, cada toque los empuja como una onda.
26. **Lo mismo en el easter egg**
    - Las chispas de la zona secreta también esquivan el cursor y salen disparadas con un clic o toque, y luego regresan a su órbita.
27. **Sección oculta "About me"**
    - Un ✦ escondido en el menú abre una sección sobre Alec ("Mezclador de realidades. Experimentador de sueños.") con una echeveria de picos que nace desde el centro y gira al ritmo de la música.
28. **About me minimalista**
    - Solo se insinúan las puntas de los picos (verde oscuro → rojo/rosa), el centro de la planta queda en negro, el texto va centrado y hay un espacio para una foto entre el título y el resto.
29. **Ajustes del About me**
    - Que el verde de las puntas brille un poco más, que el menú diga "About me", que en móvil siempre se vea y esté centrado, y poner la foto de Alec.
30. **Waited All Night**
    - Al abrir el About me suena "Waited All Night" (sound/waited.mp3), y en el easter egg hay un botón extra para esa canción.
31. **Echeveria en el easter egg**
    - El visual de la zona secreta ahora tiene un cuarto universo: se transforma de Oliver → Romy → Jamie XX → Alec (la echeveria del About me, con hojas negras y puntas verdes y rosas) y vuelve a empezar.
32. **Navegación con el tabulador**
    - Poder recorrer y leer toda la página solo con Tab: cada bloque de texto es una parada, se centra en pantalla y se marca con un contorno; enlace "Saltar al contenido"; el Tab se queda dentro del aviso, el menú de móvil y el About me. La zona secreta (easter egg) se queda fuera.
33. **Lectura con teclado solo si se pide**
    - El modo de lectura con Tab solo se activa si el usuario lo pide (botón "Activar lectura con teclado" que aparece con el primer Tab) y solo se detiene en las partes importantes: títulos, descripciones y álbumes.
34. **Ajustes en móvil y Oliver**
    - Quitar lo del tabulador en celular, y que las partículas de Oliver no se vayan a las esquinas.
35. **Órbitas de Oliver y sin "Saltar al contenido"**
    - Las partículas de Oliver rodean el cuadro principal en órbitas que llegan a toda su sección; se quitó el botón "Saltar al contenido".
36. **Más partículas en Oliver**
    - Más puntos brillantes visibles alrededor del cuadro de Oliver.
37. **Pausa que continúa y loop**
    - Al pausar y volver a dar play en cualquier botón de reproducir, la canción continúa donde se quedó, y todas las canciones se repiten en loop.
