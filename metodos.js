const techniques = [
  {
    title:'Recuperación activa', strength:'Respaldo alto',
    aim:'Comprueba qué puedes recordar sin mirar.',
    steps:[
      'Lee un epígrafe breve y cierra el PDF. Escribe dos ideas clave y una excepción de memoria.',
      'Haz un test corto. Antes de leer las opciones, intenta formular tu respuesta. Usa «Marcar como duda» cuando respondas por descarte. Las dudas vuelven a salir en Repaso de fallos hasta que respondas sin marcarlas.',
      'Al entregar, contrasta cada duda con la explicación y la página enlazada. Vuelve a explicar la regla con el PDF cerrado.'
    ],
    example:'En III-5, explica la diferencia entre autenticación y autorización. Si alguien entra en la aplicación y no puede abrir un expediente, ¿qué permiso comprobarías y por qué?',
    evidence:'Los estudios de aula muestran que hacer pruebas mejora el aprendizaje en promedio. El tipo de pregunta, la repetición y la corrección influyen en el resultado.',
    study:'Yang et al. (2021) · Metaanálisis sobre pruebas en el aula',url:'https://pubmed.ncbi.nlm.nih.gov/33683913/',
    link:'tests/III-5',action:'Practicar III-5'
  },{
    title:'Repaso espaciado', strength:'Respaldo alto',
    aim:'Deja tiempo entre intentos para comprobar qué conservas.',
    steps:[
      'Empieza la sesión con «Repaso de hoy». Incluye preguntas que ya vencieron en días anteriores.',
      'Si fallas, identifica el motivo y vuelve al día siguiente. Si aciertas en días distintos, la web amplía el intervalo a 1, 3, 7, 14 y 30 días.',
      'Reserva tiempo para preguntas nuevas del mismo tema. Si reconoces las opciones, explica la regla sin verlas.'
    ],
    example:'Si aciertas el lunes, la pregunta vuelve el martes. Si vuelves a acertar el martes, se programa para el viernes. Un fallo reinicia el intervalo. Las respuestas en blanco y las reservas del simulacro quedan fuera del cálculo.',
    evidence:'Separar los intentos ayuda a retener. Los intervalos de esta web son una pauta orientativa. La investigación no ha demostrado que aumentar los intervalos sea siempre mejor que mantenerlos iguales.',
    study:'Latimier, Peyre y Ramus (2021) · Metaanálisis sobre repasos espaciados',url:'https://doi.org/10.1007/s10648-020-09572-8',
    link:'tests/hoy',action:'Preparar el repaso'
  },{
    title:'Autoexplicación', strength:'Respaldo moderado',
    aim:'Explica el motivo de cada paso de una solución.',
    steps:[
      'Abre un supuesto resuelto y lee solo el enunciado. Escribe qué decidirías, qué dato lo justifica y qué comprobarías después.',
      'Despliega una respuesta cada vez. Compara los razonamientos y localiza el paso que te falta.',
      'Cambia un dato del enunciado y explica qué parte de la solución cambiaría.'
    ],
    example:'En II-2, compara WHERE y HAVING. Explica cuál usarías para excluir pedidos cancelados antes de agrupar y cuál para mostrar solo clientes con más de cinco pedidos.',
    evidence:'Las indicaciones para generar explicaciones propias ayudan en tareas diversas. Verifica los razonamientos con una solución fiable para detectar errores.',
    study:'Bisra et al. (2018) · Metaanálisis sobre autoexplicación',url:'https://doi.org/10.1007/s10648-018-9434-x',
    link:'practico',action:'Ver supuestos resueltos'
  },{
    title:'Práctica intercalada', strength:'Depende de la tarea',
    aim:'Mezcla problemas parecidos para aprender a distinguirlos.',
    steps:[
      'Trabaja primero un ejemplo de cada tipo. Elige dos o tres temas que suelas confundir.',
      'Guarda el grupo y activa el reparto por igual. En cada pregunta, identifica qué pista te permite elegir el procedimiento.',
      'Al corregir, apunta una diferencia entre los casos y crea un ejemplo nuevo de cada uno.'
    ],
    example:'Combina III-3 y III-4. Distingue un problema de direccionamiento de otro de resolución de nombres a partir de los datos del enunciado.',
    evidence:'La utilidad cambia con el material. Hay resultados favorables al distinguir categorías similares y resultados poco claros al alternar textos expositivos. Mezclar leyes al azar puede aportar poco.',
    study:'Brunmair y Richter (2019) · Metaanálisis sobre práctica intercalada',url:'https://pubmed.ncbi.nlm.nih.gov/31556629/',
    link:'tests',action:'Mezclar III-3 y III-4'
  },{
    title:'Relectura y subrayado', strength:'Apoyo puntual',
    aim:'Localiza una laguna y conviértela en una pregunta.',
    steps:[
      'Vuelve a leer solo el párrafo que explica el fallo. Marca la condición, la excepción o la palabra que cambió tu respuesta.',
      'Escribe al margen una pregunta que te obligue a recordar esa distinción. Tapa el párrafo y contéstala mañana.'
    ],
    example:'En G-4, convierte un plazo en tres preguntas. ¿Qué lo inicia? ¿En qué unidad se cuenta? ¿Existe una excepción?',
    evidence:'Como estrategias únicas dan resultados menos consistentes. La familiaridad con la página puede confundirse con saber recuperar su contenido.',
    study:'Dunlosky et al. (2013) · Revisión de diez técnicas de aprendizaje',url:'https://doi.org/10.1177/1529100612453266',
    link:'repaso',action:'Consultar mis fallos'
  }
];
const routines = {
  15:[[3,'Recuerda sin apuntes lo que estudiaste ayer.'],[7,'Contesta cinco preguntas de repaso.'],[5,'Corrige y escribe una regla que quieras recuperar mañana.']],
  30:[[5,'Recupera dos ideas de la sesión anterior sin consultar el PDF.'],[10,'Estudia un epígrafe y explícalo con un ejemplo propio.'],[10,'Haz diez preguntas sin apuntes.'],[5,'Revisa fallos y aciertos dudosos en el PDF.']],
  60:[[10,'Empieza por las preguntas de repaso pendientes.'],[20,'Estudia un apartado nuevo y reconstruye su esquema de memoria.'],[15,'Mezcla dos temas en un test de quince preguntas.'],[15,'Corrige y explica por qué las otras opciones eran incorrectas.']]
};
function methods() {
  const {due,latest}=reviewSchedule();
  const next=Math.min(...[...latest.values()].map(x=>x.next));
  return header('Recursos','Métodos de estudio','Empieza por recordar sin apuntes y repartir los repasos entre varios días. Añade otras técnicas según lo que te cueste.')+
    `<div class="columns">
      <section class="card panel routine">
        <div class="split"><h2>Una sesión de estudio</h2><div class="sizes">${[15,30,60].map(n=>`<button data-plan="${n}">${n} min</button>`).join('')}</div></div>
        <ol id="routine"></ol><small>Distribución orientativa. Ajusta la duración a la dificultad del tema.</small>
      </section>
      <section class="card panel today-review"><h2>Repaso de hoy</h2><p>${due.size?due.size+' preguntas pendientes según tus resultados.':latest.size?'Estás al día. Próxima revisión el '+humanDate(next*86400000).toLowerCase()+'.':'Responde a tu primer test para activar el calendario de repasos.'}</p>
      ${href(due.size?'tests/hoy':'tests',due.size?'Preparar repaso':'Crear test','button primary')}</section>
    </div>
    <h2 class="section-title">Qué técnica elegir</h2>
    <p class="muted">El nivel de respaldo resume la consistencia de los resultados en estudios educativos. La aplicación a esta oposición es una propuesta de estudio personal.</p>
    <div class="stack space">${techniques.map((m,i)=>`<details class="card panel method" ${i===0?'open':''}>
      <summary><span class="chip ${i<2?'good':''}">${m.strength}</span> ${m.title}</summary>
      <p>${m.aim}</p>
      <ol class="points">${m.steps.map(step=>'<li>'+step+'</li>').join('')}</ol>
      <div class="solution">${m.example}</div>
      <p>${m.evidence}</p><p><a href="${m.url}" target="_blank" rel="noopener">${m.study} ↗</a></p>
      <a class="button" href="#${m.link}" data-method="${i}">${m.action} →</a>
    </details>`).join('')}</div>
    <section class="card panel space"><h2>Cómo saber si está funcionando</h2>
    <p>Una vez por semana, haz un test de preguntas sin contestar de los mismos temas y con el mismo límite de tiempo. Compara aciertos, blancos y puntuación neta. Si solo mejoras al repetir las mismas preguntas, dedica la siguiente sesión a justificar las respuestas y resolver ejemplos nuevos.</p>
    <p><a href="https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2021.581216/full" target="_blank" rel="noopener">Comparación de diez técnicas de aprendizaje (2021) ↗</a></p></section>`;
}
function bindMethods() {
  const plans=main.querySelectorAll('[data-plan]');
  function draw(n) {
    for(const b of plans) b.setAttribute('aria-pressed',b.dataset.plan===n);
    byId('routine').innerHTML=routines[n].map(([time,text])=>`<li><strong>${time} min</strong>${text}</li>`).join('');
  }
  for(const b of plans) b.onclick=()=>draw(b.dataset.plan);
  draw('30');
  main.querySelector('[data-method="3"]').onclick=()=>{quickDraft={ids:['III-3','III-4'],size:20};};
}
