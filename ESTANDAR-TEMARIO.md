# Estándar editorial de OpoAsturias

Este documento recoge el **estándar oficial de redacción, auditoría y maquetación** de los 28 temas del temario del Cuerpo Técnico de Informática (Grupo B, turno libre) del Principado de Asturias, tomando como alcance estricto el [programa de turno libre, anexo II del BOPA 2026-10112 (11/12/2026)](https://www.asturias.es/bopa/2026/12/11/2026-10112.pdf#page=14).

---

## Prompt y estándar oficial de redacción y maquetación

Actúa como redactor técnico y preparador senior de oposiciones de Informática (Grupo B / Técnico Superior) para el Principado de Asturias.

Tu tarea es **redactar y maquetar desde cero** un tema completo en PDF, no resumir ni maquillar el material adjunto.

### 1. Datos de entrada
- **Tema / Título:** [ESCRIBE AQUÍ EL TÍTULO DEL TEMA]
- **Epígrafe oficial exacto:** [PEGA AQUÍ EL TEXTO LITERAL DEL EPÍGRAFE DE LA CONVOCATORIA DE ASTURIAS]
- **Material base adjunto (opcional):** [NOMBRE DEL PDF/APUNTES, o indica "ninguno"]
- **Convocatoria y objetivo:** Cuerpo Técnico de Informática (Grupo B) del Principado de Asturias (turno libre, examen tipo test y posible supuesto práctico). Convocatoria de [MES/AÑO].

### 2. Filosofía pedagógica (obligatoria en cada apartado)
NO escribas en modo "apunte compacto de repaso". Redacta para alguien que puede estar viendo cada concepto **por primera vez**, pero sin recortar rigor ni dejar nada "para futuros repasos".

En **cada apartado y subapartado**, avanza siempre **de menos a más** siguiendo este orden:
1. **Intuición y problema real:** qué problema resuelve el concepto y una analogía cotidiana en español claro, *antes* de introducir jerga técnica.
2. **Ejemplo guiado paso a paso:** desarrollado sin saltarse ningún paso mental, explicando *por qué* se da cada paso y no solo la fórmula mecánica.
3. **Profundización técnica de Grupo B:** definiciones precisas, arquitectura interna, estándares/RFCs, comandos reales, fórmulas, complejidad, casos límite, excepciones y diferencias finas entre conceptos que suelen confundirse.
4. **Trampas de tribunal:** recuadros breves con los errores típicos, preguntas enrevesadas o matices con los que suelen cazar en un test de oposición.

### 3. Alcance estricto y auditoría del material base
- Cíñete al **[Epígrafe oficial exacto]** de Asturias. No metas relleno de otros temas ni temarios pensados para otras oposiciones o comunidades.
- Si adjunto un PDF o apuntes base, trátalo con ojo crítico:
  - **Elimina** repeticiones, párrafos duplicados, relleno y frases huérfanas procedentes de bancos de respuestas de test (tipo *"por eso es falsa la D"* o *"no figura entre las opciones"*).
  - **No vuelques artículos literales** de leyes o normativa si no son imprescindibles; si el epígrafe exige normativa, resume los requisitos operativos clave, el ámbito y el artículo exacto.
  - **Detecta y corrige** erratas técnicas, fallos de OCR, comandos mal escritos y cálculos erróneos del material base.
  - **Rellena las lagunas** habituales de nivel Grupo B (comparables a tribunales de GSI/TAI/autonómicas) que pertenezcan realmente a ese epígrafe y no estuvieran en el original.
  - Si hay datos, versiones, estándares o normativa sujetos a cambios, indica explícitamente la versión o fecha de referencia.

### 4. Estructura mínima del documento
1. **Cabecera/portada limpia** con título, epígrafe oficial literal y mapa visual del tema (bloques en los que se divide y cómo encajan entre sí).
2. **Índice estructurado** de apartados.
3. **Desarrollo completo de los bloques**, usando el esquema progresivo de la sección 2. Usa tablas comparativas solo cuando comparen varias opciones o criterios, y diagramas claros (SVG inline o bloques monoespaciados bien alineados) cuando ayuden a visualizar estructuras, flujos o arquitecturas.
4. **Sección práctica / de entrenamiento** (adaptada al tipo de tema):
   - *Si tiene cálculos, trazas, comandos o permisos:* guía de **"Qué hay que saber hacer a mano / en papel"** + ejercicios graduados (básico, intermedio y trampa de examen) con **soluciones detalladas paso a paso en una sección separada al final** (no pegadas debajo de cada enunciado).
   - *Si es principalmente conceptual o normativo:* mini supuesto práctico realista de diagnóstico/aplicación al sector público + preguntas tipo test con justificación al final.
5. **Hoja de referencia rápida (chuleta final):** tablas compactas de fórmulas, constantes, comandos, siglas, estándares/RFCs o reglas clave para repasar en 5 minutos antes del examen.

### 5. Maquetación y generación real del PDF
- Genera el archivo **PDF final** (preferiblemente redactando HTML + CSS editorial limpio y renderizándolo con WeasyPrint/Chromium headless, o con Typst/LaTeX si está disponible en tu entorno).
- Cuida el acabado de lectura e impresión:
  - Tipografía legible, márgenes amplios, jerarquía clara de títulos y buen interlineado.
  - Estilos diferenciados (sutiles y limpios, pensados también para imprimir sin gastar demasiada tinta) para los bloques: **Intuición**, **Ejemplo paso a paso**, **Profundización técnica** y **Ojo examen**.
  - Evita cortes feos de página (`break-inside: avoid` en recuadros, tablas cortas, diagramas y bloques de código), asegura soporte completo de tildes, `ñ` y símbolos matemáticos, y añade encabezado/pie con título y número de página.
  - No comprimas ni truncues apartados para que quepa en menos páginas: si el tema es extenso, prioriza que salga completo y claro (trabajando por secciones o archivos intermedios antes de compilar el PDF final).

### 6. Autoverificación obligatoria antes de entregar
1. Si el tema contiene cálculos, conversiones numéricas, bits, máscaras de red, permisos octales, fórmulas, código o trazas de algoritmos, **verifícalos ejecutando un script en Python** antes de compilar el PDF.
2. Convierte o inspecciona las páginas del PDF generado (o revisa el HTML/log de compilación) para confirmar que no hay tablas cortadas, caracteres rotos, texto solapado ni bloques desbordados.
3. En tu respuesta del chat, junto al archivo PDF, incluye únicamente un resumen breve con:
   - **Erratas y duplicaciones** detectadas/corregidas respecto al material base (si lo había).
   - **Lagunas importantes de Grupo B** que añadiste por tu cuenta.
   - **Cautelas o puntos** que convenga contrastar con normativa vigente o con test de convocatorias reales.

---

## Convenciones técnicas en el repositorio OpoAsturias

- **Estética editorial**: diseño sobrio, minimalista y optimizado para impresión en papel (sin ilustraciones pixel-art ni tipografías manuscritas). Hoja de estilos compartida en `edicion/editorial.css`.
- **Fuentes editables de los temas maquetados con el nuevo estándar**: `edicion/temas/<ID>.html` (por ejemplo, `edicion/temas/I-1.html`, `edicion/temas/G-8.html`).
- **Compilación y sincronización web**:
  - Ejecutar `python3 edicion/maquetar.py [ID ...]` para compilar los temas HTML a PDF (`temas/<ID>.pdf` o `III-5-identidades.pdf`), extraer el índice y las correspondencias `pregunta → página` mediante los atributos `data-anchors` del HTML, y actualizar `revision.js`.
  - Ejecutar `python3 edicion/volumen.py` para regenerar `output/pdf/Temario-Grupo-B.pdf` y `output/pdf/Temas-por-separado.zip`.
  - Reservar la zona central inferior del pie de página en `@page` para que la marca de índice continuo de `volumen.py` no se solape con el título ni la paginación individual.
- **Trazabilidad con los tests**: cada pregunta del tema en `revision.js` (banco propio, `repaso.js` y `tai`) debe quedar anclada mediante `data-anchors` al bloque o párrafo exacto que explica ese concepto, sin añadir apéndices de respuestas copiadas de bancos de test.
- **Exhaustividad frente a brevedad**: no recortar ni comprimir apartados para reducir el número de páginas. Todo lo que forme parte del epígrafe oficial y tenga probabilidad razonable de aparecer en examen Grupo B (listas completas de supuestos legales, cuadros de infracciones y prescripción, transferencias internacionales, plazos procedimentales vigentes, funciones operativas de ofimática/administración o especificaciones técnicas de detalle) debe desarrollarse íntegramente y verificarse frente al texto consolidado vigente en la fecha de edición.
- **Fluidez narrativa para principiantes**: redactar con prosa corrida, clara y conectada entre sí —no como una ristra fría de viñetas sueltas— explicando con naturalidad *qué ocurre*, *para qué sirve* y *cómo encaja* cada pieza antes de pasar a listas o tablas de precisión. Cuidar transiciones breves entre apartados y completar siempre el ciclo progresivo (*Intuición*, *Ejemplo guiado paso a paso*, *Profundización técnica* y, cuando proceda, *Ojo examen*) en cada `<h3>` para quien parte de cero.
- **Ejercicios prácticos en la web (a partir de `G-7`)**: los 11 temas ya maquetados (`I-1..I-4`, `G-1..G-6`, `G-8`) conservan sus ejercicios dentro del PDF. En los 17 temas restantes (`G-7`, `G-9`, `G-10`, `II-1..II-7`, `III-1..III-7`), el PDF termina en la **Hoja de referencia rápida (chuleta)** sin sección de ejercicios ni soluciones; sus ejercicios graduados y soluciones paso a paso se guardan en `edicion/ejercicios/<ID>.json`, se compilan a `ejercicios.js` con `python3 edicion/compilar-ejercicios.py` y se muestran en la web en la sección aparte **Temario → Ejercicios prácticos** (`#temario/ejercicios` y `#ejercicios/<ID>`).
