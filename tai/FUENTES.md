# Banco TAI para el Grupo B de Asturias

Selección del 16 de diciembre de 2026. El criterio de encaje es el Anexo II del BOPA. Para cada pregunta se asigna un tema principal. Algunos detalles de producto sirven para profundizar en el epígrafe correspondiente. La edición de los PDF incorpora un apartado de estudio por materia. Al maquetar, el generador registra la página del párrafo que explica el concepto de cada una de las 1.648 preguntas. [Programa oficial](https://www.asturias.es/bopa/2026/12/11/2026-10112.pdf#page=14)

## Cómo usarlo

En **Tests** se abre por defecto la teoría con plantilla definitiva. También puedes combinar turnos, elegir un examen, limitar el tamaño y practicar solo preguntas sin contestar. Las reservas puntúan durante la práctica. El simulacro mantiene su propia distribución asturiana y excluye las preguntas ligadas a supuestos.

Hay 1.648 preguntas distintas en la selección completa. De ellas, 1.276 proceden de ejercicios con clave definitiva, incluidas 84 adaptaciones antiguas. Entre esas 1.276 hay 855 de teoría y 421 de supuestos. La casilla de archivo añade 284 con plantilla provisional, 24 adaptaciones con clave histórica y 64 adaptaciones de ForjaTIC con resolución propia. Los resultados incluyen el enlace correspondiente. Las versiones y normas se interpretan a fecha del ejercicio. Para estudiar una norma prevalece el texto vigente en la fecha de corte que establece la convocatoria de Asturias.

## Procedencia y límites de la revisión

- Se revisaron las fichas del [INAP](https://www.inap.es/es/seleccion/procesos-selectivos-de-cuerposescalas-generales/cuerpo-de-tecnicos-auxiliares-de-informatica-de-la-administracion-del-estado), los cuadernillos y los catálogos de [Baquedano](https://www.baquedano.es/grupo_C.html), [MAD](https://mad.es/blog/examenes-oficiales-tai-estado/), [TemarioTAI](https://temariotai.com/examenes-tai/), [OpoTAI](https://opotai.es/examenes/tai/), [Oposición TAI](https://oposiciontai.es/tests/), [HacerTest](https://www.hacertest.com/oposiciones-tecnicos-auxiliares-informatica-estado/) y [ForjaTIC](https://forjatic.es/mapa-del-sitio/). Los catálogos repiten muchos ejercicios. No se presupone que recojan todas las convocatorias.
- La fuente estructurada fue [OpoTAI de Eric Valls Gramunt](https://github.com/AcidClawX41/OpoTAI-Entrenador-Oposicion-TAI/tree/7967ff57dacfd5564f7b5157a9891b9e20c78bb4/data/banks/oficiales). Se procesaron 2.125 registros de 17 bancos. El filtrado combina los temas, las etiquetas, los indicadores de revisión, las reservas y una revisión selectiva del texto. Se excluyeron anulaciones, datos marcados como desactualizados, respuestas sin plantilla del segundo ejercicio de 2018, dudas de transcripción y materias ajenas al programa. La revisión no incluye una segunda resolución independiente de cada pregunta.
- Se cotejaron las huellas SHA-256 de los PDF con las indicadas por el recopilador. Para los ejercicios de 2026 se comprobaron también las letras de las definitivas. En el [modelo A de acceso libre](https://sede.inap.gob.es/sites/sede/files/public/2026-10/PlantillarespuestasDefTAI-L-A_G4WN8WY1M8_154AB89SD658.pdf) se retiraron la 20 de teoría y la reserva 2 del supuesto I. En promoción interna se excluyó la primera reserva del supuesto I. La web distingue el llamamiento extraordinario.
- Las preguntas de 2006 a 2008 y las adaptaciones de ForjaTIC tienen enunciados, opciones y explicaciones nuevos. En ForjaTIC se enlaza la posición en el test web, que puede diferir del cuadernillo. No se le atribuye la corrección al tribunal. La [Biblioteca del INAP](https://bci.inap.es/node/24876) conserva también el material de 2010.
- Se agruparon 174 coincidencias entre ejercicios por enunciado, opciones y respuesta. La misma pregunta puede encontrarse por varios turnos. Las 55 adaptaciones TAI anteriores siguen disponibles para interpretar el historial y se sustituyen en los tests nuevos cuando se carga la pregunta de referencia.
- El TAI no cubre por sí solo el bloque autonómico. G-2, G-3, G-5, G-6 y G-7 conservan su propio banco. La selección de I-4 es escasa. El número de preguntas localizadas no indica el peso de cada tema en Asturias.

## Datos y conservación

La ampliación de los apuntes desarrolla las reglas, mecanismos y ejemplos necesarios para las preguntas seleccionadas, incluidas las reservas y las adaptaciones. Los datos particulares de cada supuesto se leen en su enunciado al hacer el test. Los PDF reúnen la teoría por materias, con ejemplos autocontenidos y matices de versión. Las preguntas y las plantillas están en la web. En G-2, G-3, G-5, G-6 y G-7 se han añadido ejemplos de razonamiento sobre la normativa asturiana sin asociarlos al TAI.

Las notas de estudio procedentes de OpoTAI se han adaptado, clasificado y corregido en `edicion/refuerzo-tai.json`. Las explicaciones de elaboración propia y los ejemplos complementarios se identifican en el material editable. Véanse la licencia y la versión de origen. [Licencia GPL v3](COPYING.txt) · [OpoTAI © 2026 Eric Valls Gramunt](https://github.com/AcidClawX41/OpoTAI-Entrenador-Oposicion-TAI/tree/7967ff57dacfd5564f7b5157a9891b9e20c78bb4)

Las transcripciones, figuras y notas didácticas de OpoTAI © 2026 Eric Valls Gramunt se utilizan conforme a la [GPL v3](COPYING.txt) del proyecto de origen. Se han seleccionado y reclasificado para Asturias, actualizado referencias y anulaciones, agrupado coincidencias y adaptado el formato. Las explicaciones son didácticas y pueden contener errores. El INAP publica las plantillas. El proyecto es independiente de la Administración.

Algunos cuadernillos antiguos incluyen restricciones de reproducción. El repositorio conserva el índice de las 978 entradas de OpoTAI de 2016 a 2021, sin sus enunciados, opciones, notas ni figuras. La copia de estudio puede leerlos desde un archivo local excluido de Git. En una instalación nueva, la primera carga solicita la versión indicada de OpoTAI, valida sus huellas y guarda la selección en IndexedDB. El historial de respuestas permanece en el navegador. Si se borra esa caché y falta conexión, la aplicación sigue ofreciendo las 670 preguntas y adaptaciones incluidas directamente. Antes de redistribuir materiales de terceros conviene comprobar sus condiciones específicas.

## Por examen

Las cifras de esta tabla cuentan apariciones. La columna de reservas está incluida en el total de la fila. El año de realización puede diferir del de la oferta.

| Examen | Teoría | Supuestos | Reservas | Clave | Documentos |
|---|---:|---:|---:|---|---|
| OEP 2016 · promoción interna · ForjaTIC | 18 | 0 | 0 | práctica | [Ejercicio 1](https://forjatic.es/testic-2/tai-promocion-interna-oep-2016-primer-ejercicio/) |
| OEP 2014 · promoción interna · ForjaTIC | 16 | 0 | 0 | práctica | [Ejercicio 1](https://forjatic.es/testic-2/tai-promocion-interna-oep-2014-primer-ejercicio/) |
| OEP 2010 · promoción interna · ForjaTIC | 15 | 0 | 0 | práctica | [Ejercicio 1](https://forjatic.es/testic-2/tai-promocion-interna-oep-2010-primer-ejercicio/) |
| OEP 2009 · promoción interna · ForjaTIC | 15 | 0 | 0 | práctica | [Ejercicio 1](https://forjatic.es/testic-2/tai-promocion-interna-oep-2009-primer-ejercicio/) |
| 2026 · convocatoria 2025 · promoción interna · modelo A | 45 | 27 | 7 | definitiva | [Ejercicio 1](https://sede.inap.gob.es/sites/sede/files/public/2026-05/Cuestionario%20TAI-P-ModeloA.pdf) [clave](https://sede.inap.gob.es/sites/sede/files/public/2026-09/Plantilla%20respuestas%20Def%20TAI-P-A.pdf) |
| 2026 · convocatoria 2025 · libre · modelo A | 63 | 43 | 9 | definitiva | [Ejercicio 1](https://sede.inap.gob.es/sites/sede/files/public/2026-05/Cuestionario%20TAI-L-ModeloA.pdf) [clave](https://sede.inap.gob.es/sites/sede/files/public/2026-10/PlantillarespuestasDefTAI-L-A_G4WN8WY1M8_154AB89SD658.pdf) |
| 2026 · convocatoria 2025 · libre extraordinario | 64 | 42 | 10 | definitiva | [Ejercicio 1](https://sede.inap.gob.es/sites/sede/files/public/2026-07/cuestionario_TAI-L_ext_9QVS9NM8ER_154AB89SD658.pdf) [clave](https://sede.inap.gob.es/sites/sede/files/public/2026-10/PlantillarespuestasDefTAI-L-EXTRAORDINARIO_1E0IFRJ3RK_154AB89SD658.pdf) |
| 2024 · promoción interna · modelo A | 44 | 26 | 7 | definitiva | [Ejercicio 1](https://www.inap.es/documents/59312/2364118/Cuestionario_TAI_PI_2024_A_3GZ5F829JV_154AB89SD658.pdf/1b2e81f9-779b-c97a-580e-0dd1da24ad18) [clave](https://www.inap.es/documents/59312/2364118/Plantilla+Cuestionario_TAI_PI_2024_A_definitiva.pdf/31d14516-c3c6-9852-7d7c-94345641fb3e) |
| 2024 · libre · modelo A | 63 | 43 | 14 | definitiva | [Ejercicio 1](https://www.inap.es/documents/59312/2364268/Cuestionario_TAI_LI_2024_A_M8L91VL1CL_154AB89SD658.pdf/43a5d8c6-3f74-dbca-8452-c00408125ff8) [clave](https://www.inap.es/documents/59312/2364268/Plantilla+Cuestionario_TAI_LI_2024_A_definitiva.pdf/927bb295-6199-2a83-20e1-8cf970aa177e) |
| 2023 · OEP 2020–2022 · promoción interna | 44 | 23 | 9 | definitiva | [Ejercicio 1](https://www.inap.es/documents/59312/2194876/Cuestionario+TAI-PI_2023.pdf/5de03cad-c8b3-7231-1aff-96afaa23d3f2) [clave](https://www.inap.es/documents/59312/2194876/Plantilla+respuestas+DEFINITIVA+TAI-P_oep2022.pdf/3dd0da87-b08b-00e2-5cc1-35d8579b4136) |
| 2023 · OEP 2020–2022 · libre | 58 | 41 | 13 | definitiva | [Ejercicio 1](https://www.inap.es/documents/59312/2194858/Cuestionario+TAI-L_2023.pdf/505d8c94-69a3-2971-b013-76c83e442ba1) [clave](https://www.inap.es/documents/59312/2194858/PlantillaRespuestas+DEFINITIVA+TAI-L_oep2022.pdf/54977d89-8c20-cb49-d715-23cb72681c35) |
| 2021 · OEP 2019 · promoción interna | 42 | 28 | 8 | definitiva | [Ejercicio 1](https://www.inap.es/documents/59312/1925806/cues_1er_ejer_TAI-P_oep19_154AB89SD658.pdf/69f68075-790a-96eb-fe71-68758f73f4de) [clave](https://www.inap.es/documents/59312/1925806/Plantilla_definitivaTAI-PEjercicionico2019_154AB89SD658.pdf/7d5f23e1-b935-d873-bd2a-61cd84b65602) |
| 2021 · OEP 2019 · libre | 63 | 45 | 12 | definitiva | [Ejercicio 1](https://www.inap.es/documents/59312/1925774/cues_1er_ejer_TAI-L_oep19_154AB89SD658.pdf/ac7ec9d6-3ac6-4457-6687-6ecf53aa158e) [clave](https://www.inap.es/documents/59312/1925774/Plantilla_definitivaTAI-LEjercicionico2019_154AB89SD658.pdf/3a177074-d70b-2fda-e9ec-38cc0942944d) |
| 2019 · OEP 2018 · promoción interna | 44 | 23 | 9 | definitiva | [Ejercicio 1](https://www.inap.es/documents/59312/1777270/08TAIPI_154AB89SD658.pdf/5b93e5e5-86bc-a169-8128-d3f8f073d9f2) [clave](https://www.inap.es/documents/59312/1777270/Plantilla_defTAI-Pejerunico_154AB89SD658.pdf/0120eadc-9877-2a4c-51dd-02b625d9ef79) |
| 2019 · OEP 2018 · libre | 78 | 60 | 10 | definitiva | [Ejercicio 1](https://www.inap.es/documents/59312/1790179/07TAIL_154AB89SD658.pdf/4c0b46eb-c8ff-1c9c-0749-06aab6f0a9e1) [clave](https://www.inap.es/documents/59312/1790179/Plantilla_defTAI-L1ejer_154AB89SD658.pdf/a546831b-fe61-6dd4-230b-5171c13b27df) · [Ejercicio 2](https://www.inap.es/documents/59312/1790179/CUESTIONARIO__SEGUNDO_EJERCICIO_TAILI_%2520OEP_2018_154AB89SD658.pdf/a1909d6d-18d0-9b4b-d2ad-ebb02bd7ed8c) [clave](https://www.inap.es/documents/59312/1790179/2jer_Plantilla_definitiva%2520TAILI_OEP2018__154AB89SD658.pdf/005c1328-6fb4-3a56-81db-acaa79c356d3) |
| 2018 · OEP 2017 · promoción interna | 39 | 25 | 6 | definitiva | [Ejercicio 1](https://www.baquedano.es/TAI_ejer_1_promo_AGE_2018.pdf) [clave](https://www.baquedano.es/TAI_sol_1_promo_AGE_2018.pdf) |
| 2018 · OEP 2017 · libre | 78 | 0 | 2 | definitiva | [Ejercicio 1](https://www.baquedano.es/TAI_ejer_1_libre_AGE_2018.pdf) [clave](https://www.baquedano.es/TAI_sol_1_libre_AGE_2018.pdf) |
| 2017 · OEP 2016 · libre | 132 | 77 | 12 | definitiva | [Ejercicio 1](https://www.baquedano.es/TAI_ejer_1_libre_AGE_2017.pdf) [clave](https://www.baquedano.es/TAI_sol_1_libre_AGE_2017.pdf) · [Ejercicio 2](https://www.baquedano.es/TAI_ejer_2_libre_AGE_2017.pdf) [clave](https://www.baquedano.es/TAI_sol_2_libre_AGE_2017.pdf) |
| 2016 · OEP 2015 · promoción interna | 66 | 23 | 10 | provisional | [Ejercicio 1](https://www.baquedano.es/TAI_ejer_1_promo_AGE_2016.pdf) [clave](https://www.baquedano.es/TAI_sol_provi_1_promo_AGE_2016.pdf) |
| 2016 · OEP 2015 · libre | 126 | 75 | 11 | provisional | [Ejercicio 1](https://www.baquedano.es/TAI_ejer_1_libre_AGE_2016.pdf) [clave](https://www.baquedano.es/TAI_sol_provi_1_libre_AGE_2016.pdf) · [Ejercicio 2](https://www.baquedano.es/TAI_ejer_2_libre_AGE_2016.pdf) [clave](https://www.baquedano.es/TAI_sol_provi_2_libre_AGE_2016.pdf) |
| 2008 · promoción interna | 21 | 0 | 1 | definitiva | [Ejercicio 1](https://www.zonacondeduque.com/TAI_ejer_1_promo_AGE_2008.pdf) [clave](https://www.zonacondeduque.com/TAI_sol_1_promo_AGE_2008.pdf) |
| 2008 · libre | 42 | 0 | 0 | definitiva | [Ejercicio 1](https://www.zonacondeduque.com/TAI_ejer_libre_AGE_2008.pdf) [clave](https://www.zonacondeduque.com/TAI_sol_libre_AGE_2008.pdf) |
| 2007 · libre | 21 | 0 | 0 | definitiva | [Ejercicio 1](https://www.zonacondeduque.com/tai_ejer_plan_1_2_libre_AGE_2007.pdf) [clave](https://www.zonacondeduque.com/tai_ejer_plan_1_2_libre_AGE_2007.pdf) |
| 2006 · libre | 24 | 0 | 0 | histórica | [Ejercicio 1](https://www.baquedano.es/TAI_ejer_sol_libre_AGE_2006.pdf) [clave](https://www.baquedano.es/TAI_ejer_sol_libre_AGE_2006.pdf) |

## Por tema de Asturias

En esta tabla cada pregunta cuenta una vez.

| Tema | Teoría con definitiva | Supuestos con definitiva | Archivo y práctica | Total |
|---|---:|---:|---:|---:|
| G-1 | 15 | 0 | 4 | 19 |
| G-4 | 3 | 0 | 0 | 3 |
| G-8 | 17 | 0 | 0 | 17 |
| G-9 | 27 | 2 | 0 | 29 |
| G-10 | 14 | 0 | 1 | 15 |
| I-1 | 58 | 0 | 17 | 75 |
| I-2 | 40 | 3 | 22 | 65 |
| I-3 | 60 | 14 | 24 | 98 |
| I-4 | 1 | 0 | 0 | 1 |
| II-1 | 46 | 9 | 29 | 84 |
| II-2 | 51 | 32 | 29 | 112 |
| II-3 | 32 | 20 | 26 | 78 |
| II-4 | 53 | 37 | 19 | 109 |
| II-5 | 42 | 17 | 14 | 73 |
| II-6 | 54 | 70 | 26 | 150 |
| II-7 | 29 | 14 | 10 | 53 |
| III-1 | 29 | 31 | 16 | 76 |
| III-2 | 44 | 39 | 16 | 99 |
| III-3 | 102 | 47 | 47 | 196 |
| III-4 | 61 | 49 | 35 | 145 |
| III-5 | 9 | 13 | 6 | 28 |
| III-6 | 14 | 7 | 11 | 32 |
| III-7 | 54 | 17 | 20 | 91 |
