const groups = [
 ['General','Parte general',[
 ['Constitución española','Principios constitucionales; derechos, garantías y deberes; organización territorial'],
 ['Estatuto de Autonomía de Asturias','Disposiciones preliminares; competencias; instituciones autonómicas'],
 ['Gobierno y Administración de Asturias','Presidencia y Consejo de Gobierno (Ley 6/1984); organización administrativa (Ley 8/1991)'],
 ['Procedimiento administrativo común','Ley 39/2015: título preliminar, interesados, procedimiento y revisión administrativa'],
 ['Régimen jurídico del Principado','Ley 2/1995; particularidades del régimen jurídico autonómico'],
 ['Empleo público del Principado','Ley 2/2023: ámbito, clases de personal, derechos, deberes y disciplina'],
 ['Igualdad y violencia de género','Ley asturiana 2/2011; igualdad de mujeres y hombres; erradicación de la violencia de género'],
 ['Protección de datos, derechos digitales e IA','RGPD y LO 3/2018; bases jurídicas; derechos; responsables, encargados y delegados; brechas; regulación de IA'],
 ['Acceso electrónico a la Administración','Sedes y puntos de acceso; identificación y autenticación; infraestructuras y servicios comunes'],
 ['Gestión electrónica e interoperabilidad','Registros; notificaciones; uso de medios electrónicos; nociones del ENI (RD 4/2010)']]],
 ['I','Tecnología básica',[
 ['Informática básica y puesto digital','Arquitectura de equipos; periféricos y conectividad; controladores e inventario; entorno Microsoft 365'],
 ['Representación, estructuras y algoritmos','Binario y caracteres; vectores, registros, listas, pilas y colas; organización de ficheros; búsqueda y ordenación; CSV y JSON'],
 ['Sistemas operativos','Windows y Linux: arranque, procesos, memoria, ficheros, volúmenes, usuarios, grupos, permisos y servicios; sistemas móviles'],
 ['Inteligencia artificial e inteligencia de negocio','Fundamentos, usos y límites; IA generativa, verificación y protección de información; indicadores y cuadros de mando']]],
 ['II','Desarrollo de sistemas',[
 ['Modelado y diseño de bases de datos','Entidades y cardinalidades; diseño lógico y físico; modelo relacional, claves, restricciones y normalización'],
 ['SQL, procedimientos y disparadores','ANSI SQL; interrogación de datos; procedimientos almacenados; eventos y disparadores'],
 ['Programación, scripting y automatización','Tipos, control de flujo, funciones, parámetros y recursividad; ficheros y validación; RPA y excepciones'],
 ['Orientación a objetos y plataformas Java','Clases y objetos; encapsulación, herencia, composición y polimorfismo; diagramas; componentes, persistencia y seguridad en Java'],
 ['Arquitecturas e integración','Cliente-servidor, multicapa y servicios; HTTP/HTTPS, SOAP, REST y mensajería; documentación y validación de API'],
 ['Aplicaciones web','Cliente y servidor; desarrollo multiplataforma y multidispositivo; HTML, XML, navegadores y lenguajes web'],
 ['Accesibilidad, usabilidad y seguridad web','Diseño universal, estructura, etiquetas, contraste y teclado; errores de formulario; validación en servidor, acceso y datos sensibles']]],
 ['III','Sistemas y comunicaciones',[
 ['Administración de sistemas y soporte','Instalación, configuración, actualizaciones y mantenimiento; GUI y consola; soporte y ciclo de incidencias'],
 ['Datos, almacenamiento, virtualización y nube','Administración de bases de datos e índices; almacenamiento; copias y restauración; máquinas virtuales, contenedores y modelos de nube'],
 ['Redes de comunicaciones','OSI y TCP/IP; IPv4, IPv6 y subredes; LAN, WAN y Wi-Fi; Ethernet, VLAN, encaminamiento y cableado'],
 ['Servicios de red y acceso remoto','DNS, DHCP, correo, TLS, cortafuegos y VPN; diagnóstico de IP, conectividad, puertos y nombres'],
 ['Identidades y accesos','Directorios y cuentas; grupos y roles; autenticación, autorización, federación, SSO y MFA; ciclo de permisos y mínimo privilegio'],
 ['Operación y monitorización TIC','Catálogo y niveles de servicio; incidencias, problemas, peticiones y cambios; métricas, registros, trazas, alertas y análisis de causas'],
 ['Seguridad, ENS y continuidad','Dimensiones de seguridad, riesgos, controles, parches y bastionado; RD 311/2022, guías CCN-STIC, auditoría, incidentes y recuperación']]]
];
window.program = groups.flatMap(([block,label,items]) => items.map(([title,scope],i) => ({id: (block === 'General' ? 'G' : block) + '-' + (i+1), block, label, title, points: scope.split('; '), pdf: null})));
window.bopa = 'https://www.asturias.es/bopa/2026/12/11/2026-10112.pdf';
// El documento piloto se asocia a su epígrafe tras construir el índice.
window.program.find(topic => topic.id === 'III-5').pdf = 'III-5-identidades.pdf';
