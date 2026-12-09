-- Landing de Paid Media con el borrador de textos según las recomendaciones
-- de Dahseo (planilla "Landings: Pinky"): plataformas antes del alcance del
-- servicio, alcance contado antes/durante/después de la activación, growth
-- partner y FAQs comerciales. Sin casos ni metodología (secciones ocultas) y
-- sin testimonios hasta tener uno vinculado al servicio. Queda sin publicar
-- hasta validar el copy desde el admin.
INSERT INTO "Landing" ("id", "slug", "order", "published", "navLabel", "sectionOrderJson", "hiddenSectionsJson", "seoTitle", "seoDescription", "heroEyebrow", "heroTitle", "heroBody", "heroCtaLabel", "servicesLayout", "clientsTitle", "clientsBody", "painTitle", "painIntro", "painPointsJson", "formatsTitle", "formatsIntro", "formatsJson", "servicesTitle", "servicesIntro", "servicesJson", "casesTitle", "casesIntro", "caseProjectIdsJson", "casesShowVideo", "methodTitle", "methodIntro", "methodStepsJson", "partnerTitle", "partnerBody", "partnerPointsJson", "testimonialsTitle", "testimonialIdsJson", "faqTitle", "faqsJson", "ctaEyebrow", "ctaTitle", "ctaBody", "updatedAt")
VALUES (
  'landing_paid_media',
  'paid-media',
  3,
  0,
  'Paid Media',
  '["clients","pain","formats","services","partner","testimonials","faq","showreel","cases","method"]',
  '["cases","method"]',
  'Agencia de Publicidad Digital y Google Ads en Uruguay - Pinky',
  'Gestionamos campañas de Google Ads y Meta Ads en Uruguay. Estrategia, creatividad y optimización de pauta digital para generar leads de calidad.',
  'Agencia de publicidad digital en Uruguay',
  'Agencia de publicidad digital: *Google Ads y Meta Ads*',
  'Planificamos, gestionamos y optimizamos tus campañas pagas para que cada peso invertido trabaje a favor del negocio. Desde Montevideo, combinamos estrategia de medios, creatividad y análisis constante para generar ventas y leads de calidad.',
  'Solicitá una reunión →',
  '',
  'Marcas que *confían* en Pinky',
  'Desde 2010 gestionamos la inversión publicitaria de marcas de Uruguay y la región, en retail, farmacia, consumo masivo, seguros y más.',
  'Cuando la pauta *no rinde*',
  'Situaciones que nos plantean las empresas cuando buscan una agencia para su publicidad digital.',
  '[{"title":"Campañas activas, pero sin resultados","body":"Los anuncios están al aire y el presupuesto se gasta, pero no llegan ventas ni consultas. Revisamos objetivos, segmentación y estructura para que la inversión apunte a lo que importa."},{"title":"Leads que no sirven","body":"Llegan contactos, pero pocos se convierten en clientes. Ajustamos audiencias, mensajes y formularios para atraer a quien de verdad puede comprar."},{"title":"Cada plataforma por su lado","body":"Google, Meta y el resto se gestionan por separado y compiten por el mismo presupuesto. Planificamos los medios en conjunto, con un rol claro para cada canal."},{"title":"Anuncios que se gastan rápido","body":"Las mismas piezas durante meses pierden efectividad. Probamos y renovamos las creatividades para que la campaña no se desgaste."}]',
  'Plataformas de *publicidad digital*',
  'Elegimos los canales según tu objetivo y tu audiencia, no por costumbre. Estas son las plataformas que gestionamos.',
  '[{"title":"Google Ads","body":"Búsqueda, Performance Max, display y YouTube, para aparecer cuando tu cliente busca lo que vendés."},{"title":"Meta Ads","body":"Campañas en Facebook e Instagram para generar demanda, conseguir leads y vender, con audiencias segmentadas."},{"title":"TikTok Ads","body":"Formatos de video corto para llegar a nuevas audiencias con contenido pensado para la plataforma."},{"title":"LinkedIn Ads","body":"Campañas B2B para llegar a empresas y tomadores de decisión según su cargo, sector y tamaño."}]',
  'Qué incluye el servicio de *Paid Media*',
  'Gestionar campañas no es solo activar anuncios. Esto es lo que hacemos antes, durante y después de cada activación.',
  '[{"title":"Estrategia y planificación de *medios.*","tagline":"Antes · Definimos el plan","body":"Definimos objetivos, audiencias, canales y presupuesto, y armamos el plan de medios con la inversión repartida según el rol de cada plataforma."},{"title":"Estructura y *medición.*","tagline":"Antes · Preparamos el terreno","body":"Configuramos cuentas, campañas y el seguimiento de conversiones, para saber desde el primer día qué genera cada peso invertido."},{"title":"Anuncios y *creatividades.*","tagline":"Durante · Mensajes que funcionan","body":"Desarrollamos los anuncios con nuestro equipo creativo y audiovisual, adaptados a cada plataforma y formato, y probamos variantes para quedarnos con las que rinden.","href":"/servicios/produccion-audiovisual"},{"title":"Gestión y *optimización.*","tagline":"Durante · Ajuste continuo","body":"Seguimos las campañas de cerca: ajustamos pujas, audiencias, presupuestos y anuncios según los resultados, no según la intuición."},{"title":"Reportes y *análisis.*","tagline":"Después · Resultados claros","body":"Te mostramos resultados con indicadores de negocio, como conversiones, costo por lead y retorno de la inversión, y los revisamos con vos para decidir los próximos pasos.","href":"/servicios/performance-marketing"},{"title":"Escalado de lo que *funciona.*","tagline":"Después · Crecer con datos","body":"Con lo aprendido, movemos la inversión hacia las campañas y canales que mejor rinden y probamos nuevas oportunidades de crecimiento."}]',
  'Casos de *éxito*',
  '',
  '[]',
  0,
  'Cómo *trabajamos*',
  '',
  '[]',
  'Más que una agencia: tu *growth partner*',
  'No competimos solo por manejar las plataformas: unimos estrategia, creatividad, datos y acompañamiento comercial para que tu publicidad digital mueva el negocio.',
  '[{"title":"Estrategia antes que pauta","body":"Partimos de tus objetivos comerciales y recién después definimos canales, formatos e inversión."},{"title":"Creatividad en la misma casa","body":"Los anuncios los hace el mismo equipo que conoce tu marca, así la campaña se ve bien y comunica lo que tiene que comunicar."},{"title":"Decisiones con datos","body":"Medimos cada campaña y te contamos qué funciona, qué no y qué vamos a hacer al respecto."},{"title":"Acompañamiento cercano","body":"Reuniones de seguimiento, reportes periódicos y un equipo que responde. Desde 2010 sostenemos relaciones de largo plazo con las marcas."}]',
  'Lo que dicen *las marcas*',
  '[]',
  'Preguntas *frecuentes*',
  '[{"question":"¿Qué incluye el servicio de Paid Media de Pinky?","answer":"La estrategia y el plan de medios, la configuración de campañas y medición, los anuncios, la gestión y optimización continua, y reportes periódicos con análisis de resultados. El alcance exacto lo definimos según tus objetivos."},{"question":"¿En qué plataformas pautan?","answer":"Principalmente Google Ads y Meta Ads (Facebook e Instagram), y también TikTok Ads y LinkedIn Ads cuando el objetivo y la audiencia lo justifican."},{"question":"¿Cuánto tengo que invertir en publicidad?","answer":"Depende de tus objetivos, del mercado y de los canales. Te recomendamos un presupuesto de medios en la propuesta, separado de los honorarios de gestión, y lo ajustamos según los resultados."},{"question":"¿Qué reportes recibo?","answer":"Informes periódicos con los indicadores que acordamos al inicio, como conversiones, costo por lead o por venta y retorno de la inversión, y reuniones para revisarlos juntos."},{"question":"¿Cuánto tarda en estar activa una campaña?","answer":"Una vez aprobados el plan y los anuncios, la activación es rápida. Las primeras semanas sirven para que las plataformas aprendan y para optimizar con datos reales."},{"question":"¿Cuál es la diferencia entre Paid Media y Performance?","answer":"Paid Media se ocupa de planificar, gestionar y optimizar las campañas pagas. Performance mira el rendimiento completo del negocio digital: medición, conversiones y decisiones con datos. Se complementan y podemos trabajarlos juntos."}]',
  'Hablemos de tus campañas',
  'Hagamos que tu inversión *rinda más.*',
  '',
  CURRENT_TIMESTAMP
);

-- Performance enlaza a Paid Media desde la optimización de la inversión
-- (enlazado interno recomendado en la planilla).
UPDATE "Landing"
SET "servicesJson" = json_set(
  "servicesJson",
  '$[2].href',
  '/servicios/paid-media'
)
WHERE "slug" = 'performance-marketing'
  AND json_extract("servicesJson", '$[2].title') = 'Optimización de la *inversión.*';
