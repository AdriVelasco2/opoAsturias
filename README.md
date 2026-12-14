# OpoAsturias

Web personal para el turno libre del Cuerpo Técnico de Informática de Asturias.

Abre index.html en un navegador o sirve la carpeta con un servidor HTTP estático. No hay dependencias ni instalación. Para conservar el historial, utiliza siempre la misma dirección y el mismo navegador. El almacenamiento es local.

- programa.js contiene el índice del Anexo II. El campo pdf se completa cuando el tema correspondiente tenga un documento aprobado.
- preguntas.js contiene las preguntas, su concepto de repaso, cuatro opciones y las explicaciones. Mantén estables los ID de las preguntas publicadas. El banco identifica las adaptaciones de examen mediante source y admite reference para adaptaciones de bancos externos.
- practicos.js contiene los supuestos y sus respuestas orientativas. Los ejercicios para entregar generan una plantilla Markdown con los apartados que debe completar la persona.
- El simulacro aplica una penalización de un tercio, con diez preguntas de reserva corregidas aparte. Muestra aciertos netos sin estimar la calificación transformada del tribunal.

## Criterio editorial

Primero se verifica el encaje con el BOPA. Se priorizan preguntas de exámenes reales y su plantilla definitiva, seguidas de referencias pertinentes de libros o bancos. Si el concepto carece de una referencia adecuada, la pregunta se redacta como «Elaboración propia». Las adaptaciones de esta versión reformulan el original y conservan la referencia. Antes de publicar contenido de terceros, revisa las condiciones de reutilización de cada fuente.

Fuentes de esta versión. [BOPA 2026-10112](https://www.asturias.es/bopa/2026/12/11/2026-10112.pdf), [cuestionario TAI 2024](https://opotai.es/examenes/tai/2024-libre/) y [plantilla definitiva del INAP](https://sede.inap.gob.es/notas-inap/ficheros/Plantilla%20Cuestionario_TAI_LI_2024_A_definitiva.pdf).

## Referencias para los futuros PDF

Consulta fuentes.js por código del Anexo II antes de desarrollar cada tema. Son referencias parciales. Contrasta cada epígrafe con el BOPA, amplía las lagunas y comprueba la redacción normativa vigente en la fecha de publicación de la resolución que señale el comienzo de las pruebas. Distingue la documentación específica de un producto de las reglas generales del estándar. Mantén en espera los PDF hasta acordar el primer modelo.

ampliacion.js incorpora preguntas propias y adaptaciones de la [convocatoria TAI 2025](https://opotai.es/examenes/tai/2025-libre/) identificadas por número según la transcripción de OpoTAI. Para ampliar el banco, revisa también el [archivo de exámenes del IAAP](https://iaap.asturias.es/seleccion/consulta-de-modelo-de-examenes). Las fuentes de estudio de una ficha orientan la preparación y no atribuyen la autoría de sus preguntas.
