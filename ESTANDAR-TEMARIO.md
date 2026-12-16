# Cómo redactar y revisar los 28 temas de OpoAsturias

El objetivo es que quien estudie desde cero pueda definir un concepto, distinguirlo de sus alternativas y justificar una decisión cuando cambien los datos del enunciado. El PDF debe contener el razonamiento necesario para hacerlo sin consultar la web. La web aporta las fuentes, los tests y el seguimiento de errores.

El alcance lo fija el [programa de turno libre, anexo II del BOPA](https://www.asturias.es/bopa/2026/12/11/2026-10112.pdf#page=14). El Tema 1 aportado el 16 de diciembre de 2026 sirve de referencia para la precisión de las definiciones, la organización y las comparaciones. Las cifras, obligaciones y versiones se contrastan con sus fuentes oficiales.

## Comparación del tema I-1

La referencia dedica ocho páginas al tema. La versión de la web dedica catorce, de las que tres reproducen medidas del ENS y una resuelve un supuesto. El mayor margen de mejora está en las primeras diez. Varios conceptos se presentan primero como parejas de frases casi equivalentes y después reaparecen en apartados alejados.

| Materia | Qué aporta la referencia | Qué hacer con la versión de la web |
|---|---|---|
| Procesador y buses | Págs. 1–2. Modelos de memoria, buses, registros, etapas de ejecución, paralelismo y ley de Amdahl. | Unificar las págs. 1, 6 y 10. Añadir Von Neumann y Harvard, separar datos, direcciones y control y explicar qué guarda cada registro. Asociar la fórmula al ejemplo del escáner. |
| Memoria y componentes | Pág. 2. La tabla relaciona tecnología, volatilidad y función. | Explicar SRAM, DRAM, refresco, ECC y localidad. Desarrollar placa, zócalo, ranuras y compatibilidad, que también quedan breves en la referencia. Relacionar el arranque con I-3. |
| Almacenamiento | Págs. 3–4. Latencia de giro, organización de la memoria flash, desgaste, TRIM y niveles RAID. | Reunir las págs. 3, 7 y 10. Conservar la comprobación de compatibilidad M.2. Añadir una comparación de formato, interfaz y protocolo, y un cálculo de latencia. Reservar la administración de volúmenes y la recuperación para I-3 y III-2. |
| Impresión | Pág. 4. Tecnologías, fases de impresión láser, métricas, cola, protocolos y lenguajes. | Sustituir la definición genérica de impresora de la pág. 2 por una comparación de mecanismos y consumibles. Conservar las pruebas local, del sistema y de aplicación de la pág. 7 e indicar qué acredita cada una. |
| Pantallas y digitalización | Págs. 4–5. Tipos de panel, sensores, resolución óptica e interpolada, formatos y adquisición. | Añadir las diferencias entre paneles y entre CCD y CIS. Relacionar la elección con documentos encuadernados y lotes de hojas. Mantener los cálculos de tamaño y la comprobación del OCR de las págs. 2 y 7. |
| Videoconferencia | Pág. 5. Distingue señalización, transporte, códecs, tratamiento de audio y calidad de red. | Integrar el recorrido de una llamada con el diagnóstico de eco y cortes de la pág. 7. Explicar qué hace cada elemento antes de enumerar siglas. |
| Conectividad y controladores | Pág. 6. Versiones, velocidades, alimentación, sondeo, interrupciones y acceso directo a memoria. | Mantener el ejemplo de la base USB-C. Separar forma, prestaciones y negociación. Añadir qué diferencia al controlador físico, al software del sistema y al firmware. Conservar el historial de inventario de la pág. 9. |
| Microsoft 365 | Pág. 7. Síntesis por aplicación y por ubicación de los documentos. | Integrar las págs. 4 y 8. Mantener los ejemplos de Excel, el cambio de responsable y la recuperación de ediciones pendientes. Separar los estados de OneDrive de las acciones del usuario. |
| ENS y caso de oficina | Págs. 7–8. Acta de aceptación y tabla de medidas. | Resumir las págs. 11–13 por código, ámbito, condición y refuerzo, con las salvedades legales. Mantener el caso de la pág. 14 con sus 25 hojas, 50 caras y comprobación desde otra estación. |

### Dos precisiones sobre la referencia

- En la pág. 7, «Liberar espacio» es una acción. Los tres estados que interesa comparar son solo en línea, disponible localmente y siempre disponible. Conviene explicar qué ocurre al abrir, fijar, liberar espacio o eliminar un archivo. Véase [Microsoft, Archivos a petición](https://support.microsoft.com/es-es/onedrive/save-disk-space-with-onedrive-files-on-demand-for-windows).
- En la pág. 8, la tabla abrevia demasiado el refuerzo R1 de la medida mp.eq.1. El [anexo II del RD 311/2022, apartado 5.3.1](https://www.boe.es/buscar/act.php?id=BOE-A-2022-7191#anii) contempla almacenar el material en lugar cerrado tras su uso siempre que sea factible. Presentarlo como una exigencia incondicional de guardarlo bajo llave altera el alcance.

## Modelo de explicación

### Rendimiento de un proceso con una fase secuencial

Una oficina tarda 100 segundos en digitalizar y tratar un lote. El escáner ocupa 20 segundos y el tratamiento de imágenes, 80. Las dos fases se ejecutan una después de otra. Mejorar el procesamiento de imágenes deja intacto el tiempo mecánico de captura.

La **aceleración global** mide cuántas veces más rápido termina el trabajo completo. Se calcula dividiendo el tiempo inicial entre el nuevo. La **ley de Amdahl** permite anticipar ese resultado si conocemos la fracción del tiempo que mejora, (p), y el factor por el que se acelera esa parte, (k).

**Aceleración global = 1 / [(1 − p) + p/k]**. La fracción que conserva su duración es 1 − p. La parte acelerada necesita ahora p/k del tiempo original. Se supone la misma carga y se ignoran costes adicionales de coordinación.

| Situación | Captura | Tratamiento | Tiempo total | Aceleración global |
|---|---:|---:|---:|---:|
| Puesto inicial | 20 s | 80 s | 100 s | 1× |
| Tratamiento cuatro veces más rápido | 20 s | 20 s | 40 s | 2,5× |
| Límite teórico al acelerar solo el tratamiento | 20 s | 0 s | 20 s | 5× |

Con p = 0,8 y k = 4, el cálculo da 1 / (0,2 + 0,8/4) = 2,5. El lote termina en 40 segundos y el tiempo disminuye un 60 %. El factor 4 describe una sola fase. Para bajar de 20 segundos habría que intervenir también en la captura. Si la oficina procesa varios lotes a la vez, se debe distinguir el tiempo que tarda un lote del número de lotes terminados por hora.

## Criterios de redacción

1. Abrir con el epígrafe oficial y ordenar los apartados según sus contenidos. Cada expresión del programa debe poder localizarse en un apartado concreto. Distinguir las ampliaciones útiles de lo expresamente citado en la convocatoria.
2. Introducir cada concepto clave con su nombre, significado, función y mecanismo. Desarrollar las siglas al primer uso. Evitar definiciones circulares y dos frases que solo cambian un sinónimo.
3. Comparar alternativas por el mismo criterio. Una tabla tiene sentido cuando permite elegir o descartar una opción. Incluir condiciones, unidades, límites y consecuencias prácticas. Evitar listas de cifras sin contexto de versión.
4. Pasar de la regla a un ejemplo y explicar qué cambiaría si variase un dato. En cálculos, definir variables, justificar la fórmula, sustituir valores, calcular e interpretar. En código, mostrar entrada, ejecución, salida y un caso límite.
5. En legislación, identificar norma y artículo, sujetos, órgano competente, supuesto, regla, excepción y efecto. Para cada plazo, indicar inicio, unidad, cómputo y consecuencia. Conservar los matices que podrían cambiar una respuesta. Aplicar la fecha de vigencia que corresponda a la convocatoria.
6. Usar apartados numerados, negrita selectiva y tablas legibles en papel. Repetir las cabeceras si cambian de página y evitar separar una única fila. Reservar los recuadros para una confusión que merezca destacarse. Ajustar la extensión al contenido sin fijar una cuota de páginas.
7. Integrar los ejemplos resueltos junto a la teoría y cerrar con una aplicación cuando conecte varias partes del tema. Reservar los cuestionarios, autoevaluaciones, bibliografía y enlaces para la web. Conservar en el cuerpo las referencias a artículos o normas necesarias para estudiar.
8. Revisar la correspondencia con los tests al paginar. Cada respuesta debe poder justificarse con el apartado enlazado y cada alternativa incorrecta debe poder descartarse. Una pregunta invertida sobre la misma pareja de términos repasa la misma idea. Para ampliar cobertura, variar el supuesto, las condiciones o el cálculo. Registrar la procedencia real o la elaboración propia.

## Aplicación a los 28 temas

Estas son muestras del nivel de desarrollo esperado. Cada fila ilustra una parte del tema y se completa con el resto de su epígrafe oficial.

| Tema | Ejemplo de lo que debe poder explicar el estudiante |
|---|---|
| G-1 | Relacionar cada grupo de derechos con sus garantías y vías de tutela, situándolo en el título y capítulo correspondientes. |
| G-2 | Distinguir competencias exclusivas, desarrollo legislativo y ejecución mediante ejemplos de materias del Estatuto. |
| G-3 | Seguir una decisión desde la propuesta hasta su adopción e identificar qué corresponde a Presidencia, al Consejo de Gobierno y a la consejería. |
| G-4 | Reconstruir un expediente con subsanación, resolución y recurso, justificando el cómputo de cada plazo. |
| G-5 | Aplicar la particularidad asturiana a un acto concreto e identificar órgano, vía de impugnación y relación con la norma común. |
| G-6 | Clasificar la vinculación de un empleado y razonar qué deberes y régimen disciplinario le corresponden. |
| G-7 | Distinguir las modalidades de discriminación y vincular cada ejemplo con una medida y un ámbito de actuación de la ley asturiana. |
| G-8 | Repartir funciones entre responsable, encargado y delegado ante una brecha y justificar qué comunicaciones proceden según el riesgo. |
| G-9 | Seguir un trámite desde el punto de acceso hasta su firma y distinguir qué acredita cada paso. |
| G-10 | Situar en un calendario la puesta a disposición, el aviso, el acceso y el eventual rechazo de una notificación. |
| I-1 | Justificar la elección de escáner, interfaz, memoria y repositorio de documentos, y comprobar el resultado con un lote conocido. |
| I-2 | Seguir una búsqueda sobre un vector y explicar qué cambia si los datos están desordenados o contienen duplicados. |
| I-3 | Explicar por qué dos usuarios pueden obtener resultados distintos al abrir el mismo archivo en Windows y Linux. |
| I-4 | Detectar una respuesta generada sin respaldo y un indicador engañoso por elección incorrecta del denominador. |
| II-1 | Transformar un modelo con una relación de muchos a muchos y justificar claves, dependencias y normalización con filas de ejemplo. |
| II-2 | Predecir el resultado de una consulta con filas sin correspondencia y valores nulos al cambiar un filtro de ON a WHERE. |
| II-3 | Seguir variables y llamadas al procesar un fichero con una fila inválida y justificar cómo se recupera el proceso. |
| II-4 | Traducir un diagrama de clases a Java y mostrar qué método se ejecuta en una llamada polimórfica. |
| II-5 | Seguir una petición entre capas y explicar cómo cambian la respuesta y la recuperación ante datos inválidos o indisponibilidad. |
| II-6 | Seguir un formulario desde el HTML hasta el servidor y distinguir el documento recibido del árbol que modifica el navegador. |
| II-7 | Corregir un formulario para uso con teclado y explicar cómo asociar etiquetas, instrucciones y errores a sus campos. |
| III-1 | Aislar una incidencia tras una actualización, registrar evidencias y justificar la resolución o el escalado. |
| III-2 | Calcular capacidad útil y tolerancia a fallos, y justificar cómo verificar una restauración ante un borrado accidental. |
| III-3 | Calcular una subred, identificar la puerta de enlace y seguir un paquete entre dos redes virtuales. |
| III-4 | Interpretar una incidencia en la que funciona el acceso por dirección IP y falla por nombre, considerando las comprobaciones y sus límites. |
| III-5 | Distinguir identidad, sesión y permiso efectivo en un cambio de destino y justificar cómo verificar la retirada del acceso anterior. |
| III-6 | Calcular disponibilidad en una ventana definida e interpretar latencia y errores cuando el promedio oculta periodos de degradación. |
| III-7 | Relacionar categoría, dimensión, medida y refuerzo del ENS con un caso de continuidad y con la evidencia de recuperación. |
