window.cases = [
 {
 id:'incidencias', title:'Registro de incidencias municipales', blocks:'Modelado · SQL · Control de acceso', time:55,
 scenario:'Una oficina quiere registrar incidencias de sus puestos de trabajo. Cada incidencia pertenece a una oficina y puede tener varias actuaciones. Cada actuación registra su fecha, descripción y técnico. Una incidencia puede estar abierta, en curso o cerrada. Los operadores solo pueden consultar expedientes de sus oficinas.',
 tasks:['Propón el modelo relacional con claves, cardinalidades y restricciones.','Escribe una consulta que devuelva todas las oficinas y su número de incidencias abiertas, incluidas las oficinas sin incidencias.','Explica cómo autorizarías la consulta por ID en una API y qué probarías.'],
 answers:['OFICINA(id PK), TECNICO(id PK), INCIDENCIA(id PK, oficina_id FK NOT NULL, estado NOT NULL CHECK con los tres estados) y ACTUACION(id PK, incidencia_id FK NOT NULL, tecnico_id FK NOT NULL, fecha NOT NULL, descripcion NOT NULL). OFICINA tiene relación 1:N con INCIDENCIA; INCIDENCIA y TECNICO tienen cada uno una relación 1:N con ACTUACION.','SELECT o.id, COUNT(i.id) AS abiertas FROM oficina o LEFT JOIN incidencia i ON i.oficina_id = o.id AND i.estado = \'abierta\' GROUP BY o.id; COUNT(i.id) cuenta cero cuando no hay coincidencias. Si se mueve el filtro de estado al WHERE, se pierden las oficinas sin coincidencia.','El servidor identifica al operador por su sesión y limita la consulta a oficinas autorizadas según su relación de acceso. Aplica la comprobación en cada petición. Prueba acceso permitido, acceso a otra oficina, sesión caducada y un identificador inexistente.'],
 points:['Integridad referencial y cardinalidades','LEFT JOIN y COUNT de una columna no nula','Autorización sobre el recurso']
 },
 {
 id:'dns', title:'Un servicio interno no responde por nombre', blocks:'Redes · Diagnóstico · Operación', time:45,
 scenario:'Después de renovar los arrendamientos DHCP, doce equipos de una sede pueden abrir las aplicaciones por IP pero no por nombre. Los equipos de otra sede funcionan. En un equipo afectado, la configuración IP muestra un servidor DNS distinto del documentado.',
 tasks:['Describe el diagnóstico y las evidencias que recogerías.','Propón una corrección y explica cómo validarías el resultado.','Indica qué registrarías en el parte de incidencia.'],
 answers:['Delimita el alcance y conserva hora, sede, IP y DNS configurado. Consulta el mismo nombre contra el resolvedor configurado y contra el DNS corporativo. Comprueba los parámetros entregados por DHCP para esa subred y compara con un equipo sano. Valida también el sufijo DNS si solo fallan nombres cortos.','Si se confirma una opción DNS incorrecta en DHCP, corrige el ámbito afectado mediante el proceso de cambios. Renueva el arrendamiento en un equipo piloto, verifica los DNS recibidos, resuelve el nombre y prueba la aplicación por nombre. Extiende la renovación de forma controlada y comprueba la sede sana.','Documenta impacto, hora de inicio y recuperación, evidencias, causa confirmada, cambio aplicado, validación y medidas preventivas como revisar la configuración de los ámbitos tras cambios.'],
 points:['Separar conectividad y resolución','Validación con equipo piloto','Evidencias y trazabilidad del cambio']
 },
 {
 id:'formulario',title:'Sede electrónica y solicitud de cita',blocks:'HTTP · Accesibilidad · Datos',time:60,
 scenario:'El Principado plantea un formulario de cita previa con nombre, correo y oficina. Debe funcionar con teclado. La confirmación se envía por correo y los empleados solo deben consultar las citas de la oficina asignada.',
 tasks:['Describe la estructura del formulario y el tratamiento accesible de los errores.','Diseña la operación HTTP de alta y distingue cuando proceden respuestas 201, 400 y 403.','Define la validación en servidor, el control de acceso y cuatro casos de prueba.'],
 points:['Etiquetado y navegación con teclado','Validación de entrada y códigos HTTP','Minimización y autorización por oficina']
 },
 {
 id:'continuidad',title:'Recuperación del gestor documental',blocks:'Copias · Continuidad · ENS',time:75,
 scenario:'El gestor documental se ha detenido tras fallar un volumen. La última copia completa validada es de anoche a las 23:00 y hay incrementales cada dos horas. El incidente ocurrió a las 11:20. El servicio tiene un RPO de dos horas y un RTO de cuatro horas. Todavía se desconoce si los incrementales están íntegros.',
 tasks:['Ordena las actuaciones iniciales y define qué evidencias registrarías.','Explica cómo comprobarías el cumplimiento del RPO y del RTO con la información disponible.','Describe la restauración, sus controles y los criterios para reabrir el servicio.'],
 points:['Recuperación verificable de la cadena de copias','RPO y RTO como objetivos distintos','Validación funcional, registro y comunicación']
 }
];
