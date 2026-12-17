# OpoAsturias

Web personal para el turno libre del Cuerpo Técnico de Informática de Asturias.

Abre index.html en un navegador o sirve la carpeta con un servidor HTTP estático. No hay dependencias ni instalación. Para conservar el historial, utiliza siempre la misma dirección y el mismo navegador. El almacenamiento es local.

## Estudio personal

En **Progreso → Sincronizar o gestionar copias** puedes activar la sincronización e importar o exportar el progreso en JSON. La primera sincronización incorpora el historial del navegador actual. Los identificadores de los tests se usan para evitar duplicados. Conviene conservar una copia JSON en una ubicación independiente.

La API de Vercel usa `DATABASE_URL` (o `POSTGRES_URL`) desde la integración Neon y la variable sensible `OPO_ACCESS_KEY`, que debe contener una clave aleatoria de al menos 32 caracteres. Usa un gestor de contraseñas para generarla y guardarla. Introdúcela en la web para iniciar sesión. La sesión dura 30 días. Cambiar la clave invalida las sesiones existentes tras redesplegar. La API crea su tabla en el primer acceso autorizado. Usa una base de datos distinta para los despliegues de prueba.

Si prefieres usar la web local, el mismo diálogo permite hacer copias JSON. Para pasar datos de una dirección a otra, exporta en la dirección anterior, restaura en la nueva y espera a que se indique «Sincronizado con Neon».

En cada ficha del **Temario** puedes marcar si has estudiado el tema y valorar tus conocimientos del 1 al 5. Ambos datos se guardan por separado en el navegador. El historial incluye los tests individuales y mixtos, con puntuación y corrección de las preguntas de ese tema. Excluye las reservas del simulacro.

**Progreso** muestra el porcentaje de temas marcados como estudiados, el avance de cada bloque y las respuestas por tema. Puedes editar tus valoraciones desde esta vista y filtrar por bloque, estudio, nivel bajo o falta de práctica. **Estadísticas** mantiene el historial de tests completos.

En **Inicio** puedes empezar con 20 preguntas aleatorias de teoría o cambiar la cantidad y el temario. El lápiz de «Mi semana» cambia la meta inicial de 100 respuestas semanales. La racha cuenta días consecutivos con al menos una respuesta computable en un test entregado. El temporizador de estudio es independiente del límite de un test.

En **Tests y simulacros** pulsa «Quitar todos», despliega uno o varios bloques y selecciona los temas. «Guardar grupo de temas» permite reutilizar esa combinación también desde Inicio. Escribe una cantidad en «Otra» o selecciona «Todas». Si pides más de las disponibles, el contador muestra cuántas vas a recibir. El reparto por igual sortea una pregunta de cada tema en cada ronda hasta completar el test. Puedes desactivarlo para sortear sobre el conjunto. Si activas el límite de tiempo, el test se entrega al vencer el plazo aunque hayas salido de la pantalla. El simulacro conserva su formato fijo.

**Repaso de fallos** distingue los últimos fallos, las dudas marcadas, los conceptos fallados en dos o más tests y el repaso espaciado. Las dudas se retiran al responder de nuevo sin marcarlas. En el repaso espaciado se vuelve a preguntar tras 1, 3, 7, 14 y 30 días según los aciertos en días distintos. Un fallo reinicia el intervalo. Las preguntas en blanco y las reservas del simulacro quedan fuera. Los intervalos son orientativos.

En **Métodos de estudio** encontrarás ejemplos del temario, enlaces a las revisiones científicas y rutinas para sesiones de 15, 30 o 60 minutos. El historial, los grupos y las preferencias siguen guardados localmente en el mismo navegador.

Para comprobar la selección y el calendario con datos de prueba, ejecuta `node verificar-entrenamiento.cjs`.

## Entrenamiento TAI

En **Tests y simulacros → Exámenes TAI** puedes filtrar por temas de Asturias, examen, turno, teoría, supuestos, reservas y preguntas pendientes. El modo predeterminado usa teoría de ejercicios con plantilla definitiva. Para ampliar la selección, activa el archivo y las adaptaciones de ForjaTIC. El [inventario de fuentes y cobertura](tai/FUENTES.md) detalla las cifras por tema y examen.

La selección completa contiene 1.648 preguntas y adaptaciones. Una instalación nueva incluye 670 directamente y necesita conexión en la primera apertura para obtener las 978 entradas históricas de OpoTAI. Se verifican mediante SHA-256 y se guardan en IndexedDB. Para que el navegador permita esa verificación, usa el archivo local, localhost o HTTPS. El archivo de estudio personal y los adjuntos quedan fuera de Git.

Para comprobar la selección y sus referencias, ejecuta `node tai/verificar.cjs`. Los datos editables están en `tai/datos.js`. Las claves conservan las letras del cuadernillo en las transcripciones. El adaptador de `tai.js` convierte la clave al formato de puntuación de la web. Las adaptaciones anteriores se conservan para consultar sesiones históricas.

La teoría ampliada es editable en `edicion/refuerzo-tai.json` y `edicion/refuerzo-propio.json`. Cada nota de cobertura indica qué preguntas desarrolla. Al regenerar los cuadernos, se actualizan automáticamente sus enlaces de repaso en la web. El [inventario del TAI](tai/FUENTES.md) documenta la atribución y las versiones utilizadas.

## Estructura del proyecto

- programa.js enlaza los 28 temas del Anexo II con sus PDF. III-5 conserva su ruta original y los demás están en la carpeta temas, identificados por su código.
- preguntas.js contiene las preguntas, su concepto de repaso, cuatro opciones y las explicaciones. Mantén estables los ID de las preguntas publicadas. El banco identifica las adaptaciones de examen mediante source y admite reference para adaptaciones de bancos externos.
- practicos.js contiene los supuestos y sus respuestas orientativas. Los ejercicios para entregar generan una plantilla Markdown con los apartados que debe completar la persona.
- El simulacro aplica una penalización de un tercio, con diez preguntas de reserva corregidas aparte. Muestra aciertos netos sin estimar la calificación transformada del tribunal.

## Criterio editorial

Primero se verifica el encaje con el BOPA. Se priorizan preguntas de exámenes reales y su plantilla definitiva, seguidas de referencias pertinentes de libros o bancos. Si el concepto carece de una referencia adecuada, la pregunta se redacta como «Elaboración propia». Las adaptaciones de esta versión reformulan el original y conservan la referencia. Antes de publicar contenido de terceros, revisa las condiciones de reutilización de cada fuente.

Fuentes de esta versión. [BOPA 2026-10112](https://www.asturias.es/bopa/2026/12/11/2026-10112.pdf), [cuestionario TAI 2024](https://opotai.es/examenes/tai/2024-libre/) y [plantilla definitiva del INAP](https://sede.inap.gob.es/notas-inap/ficheros/Plantilla%20Cuestionario_TAI_LI_2024_A_definitiva.pdf).

## Material de estudio

En Temario se puede abrir el volumen completo o descargar los 28 cuadernos por separado. El volumen agrupa primero la explicación y los ejemplos de todos los bloques y después el articulado seleccionado. El índice inicial enlaza ambas partes. La cifra central del pie es la página del volumen y la de la derecha corresponde al PDF individual que utilizan las correcciones de los tests.

La carpeta edicion conserva el texto editable, las tablas y los ejemplos de cada tema en JSON. Los archivos TXT amplían los apartados mediante cabeceras con el código de tema y el número de sección original. Los símbolos +, |, >, %, ! y = introducen respectivamente subtítulos, tablas, secuencias, esquemas explicados, código y ejemplos. El fichero enlaces.json relaciona las preguntas con apartados de estudio. Si se reordenan los párrafos de un tema se deben revisar estas correspondencias.

Para regenerar todo, ejecuta desde la raíz `python edicion/generar.py` y después `python edicion/volumen.py` en Windows con ReportLab, pypdf y las familias Calibri, Constantia y Consolas. La primera orden actualiza los PDF individuales y los índices de revision.js. La segunda crea el volumen y el ZIP en output/pdf. El buscador y los tests funcionan sin Python.

Cada ficha permite descargar el tema para imprimir, consultar sus fuentes y practicar los tests en la web. Las referencias se mantienen en fuentes.js por código del Anexo II. Para actualizar el temario, contrasta cada epígrafe con el BOPA y comprueba la redacción normativa vigente en la fecha de publicación de la resolución que señale el comienzo de las pruebas. Distingue la documentación específica de un producto de las reglas generales del estándar.

ampliacion.js incorpora preguntas propias y adaptaciones de la [convocatoria TAI 2025](https://opotai.es/examenes/tai/2025-libre/) identificadas por número según la transcripción de OpoTAI. Para ampliar el banco, revisa también el [archivo de exámenes del IAAP](https://iaap.asturias.es/seleccion/consulta-de-modelo-de-examenes). Las fuentes de estudio de una ficha orientan la preparación y no atribuyen la autoría de sus preguntas.
