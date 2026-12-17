// Six original guides in each language. Written for the market they address, not translated.
// Section shape: { h2, p[], ul[], ol[], box:{label,p[]}, table:{head[],rows[][]} }
// No statistics are cited. Facts about third-party platforms are kept general and flagged to verify with the provider.

export const guideOrder = ['whatsapp-api', 'search', 'quotes-us', 'automation-checklist', 'review-sample', 'quotes-pe'];

export const guides = {
  es: {
    index: {
      slug: 'guias/',
      metaTitle: 'Guías prácticas para negocios: WhatsApp, Google e IA | Lima Systems',
      metaDescription: 'Seis guías originales para dueños de negocio: WhatsApp Business o API, si Google y ChatGPT te recomiendan, seguimiento de cotizaciones y automatizaciones.',
      h1: 'Guías para tu negocio',
      lead: 'Explicaciones prácticas, con ejemplos y listas que puedes usar esta semana, antes de contratar a nadie ni comprar una herramienta.',
      note: 'Son guías generales con ejemplos ilustrativos. No reemplazan asesoría legal ni garantizan resultados.',
    },
    'whatsapp-api': {
      slug: 'guias/whatsapp-business-o-api/',
      nav: 'WhatsApp Business o API',
      metaTitle: 'WhatsApp Business o API de WhatsApp: cuál conviene a tu negocio | Lima Systems',
      metaDescription: 'Diferencias prácticas entre la aplicación WhatsApp Business y la API de WhatsApp, cuándo conviene cada una y una prueba de una semana antes de gastar.',
      h1: 'WhatsApp Business o API: ¿cuál le conviene a tu negocio?',
      lead: 'Antes de pagar por una integración, conviene saber si tu problema es de herramienta o de organización. Casi siempre empieza por lo segundo.',
      answer: 'Si atiendes con pocas personas y el volumen es moderado, la aplicación WhatsApp Business suele bastar. La API de WhatsApp conviene cuando necesitas conectar los mensajes con otros sistemas, repartir conversaciones entre varios agentes o enviar avisos a clientes que aceptaron recibirlos. Antes de elegir, asigna un responsable de cada consulta: ninguna herramienta resuelve que nadie responda.',
      sections: [
        {
          h2: 'Qué es cada una',
          p: [
            'WhatsApp Business (la aplicación) es gratuita y se usa desde un teléfono o desde dispositivos vinculados. Ofrece perfil comercial, catálogo, etiquetas, respuestas rápidas y mensajes de bienvenida y de ausencia.',
            'La API de WhatsApp Business es una conexión técnica que se contrata normalmente a través de un proveedor de soluciones de Meta, o directamente con Meta si tu equipo tiene recursos técnicos. No trae una pantalla de chat propia: se usa a través del software del proveedor o integrada con tu sistema. Tiene reglas particulares y costos por mensaje que cambian con el tiempo, así que confirma las tarifas vigentes con el proveedor y con Meta.',
          ],
        },
        {
          h2: 'Diferencias que sí importan en el día a día',
          table: {
            head: ['Tema', 'Aplicación Business', 'API'],
            rows: [
              ['Costo de uso', 'Gratuita', 'Depende del proveedor y del tipo de mensaje; verifica tarifas vigentes'],
              ['Varias personas atendiendo', 'Limitado a los dispositivos vinculados', 'Pensada para equipos y reparto de conversaciones'],
              ['Escribir primero a un cliente', 'Posible manualmente, con sus reglas de uso', 'Mediante plantillas aprobadas y con consentimiento del cliente'],
              ['Responder a quien te escribió', 'Libre', 'Dentro de una ventana de atención de 24 horas; fuera de ella, plantillas'],
              ['Conectar con otros sistemas', 'Muy limitado', 'Es su punto fuerte'],
              ['Puesta en marcha', 'Minutos', 'Requiere proveedor, verificación y configuración'],
            ],
          },
        },
        {
          h2: 'Prueba de una semana con la aplicación',
          p: ['Antes de evaluar la API, haz este ejercicio con la aplicación común. No necesitas copiar datos personales a ningún lado.'],
          ol: [
            'Toma las últimas diez consultas y clasifícalas: nueva, falta información, cotización enviada, espera decisión, cerrada.',
            'Anota quién debía responder cada una y cuándo se respondió.',
            'Crea tres etiquetas con esos estados y cinco respuestas rápidas para tus preguntas más repetidas (horarios, ubicación, formas de pago, qué incluye un servicio, qué necesitas para cotizar).',
            'Durante una semana, al terminar el día, revisa las etiquetas y escribe quién retoma cada pendiente y cuándo.',
          ],
          box: {
            label: 'Cómo leer el resultado',
            p: ['Si con esto se acaban los olvidos, no necesitas la API todavía. Si el problema es que varias personas atienden el mismo número, o que debes pasar datos a otro sistema, ahí empieza a tener sentido evaluarla.'],
          },
        },
        {
          h2: 'Cuándo sí evaluar la API',
          ul: [
            'Atiendes con más de una persona a la vez y necesitas repartir y registrar conversaciones.',
            'Quieres conectar los mensajes con una hoja de cálculo, un registro de cotizaciones u otro sistema.',
            'Necesitas enviar avisos a personas que aceptaron recibirlos (por ejemplo, confirmación de una cita) con plantillas aprobadas.',
          ],
          p: ['Al pedir una demostración, usa casos ficticios y pregunta por tarifas, permisos, exportación de conversaciones y cómo se pasa una conversación a una persona. Pregunta también qué pasa con tu número actual: según la configuración, algunos usos se limitan cuando un número se conecta a la API.'],
        },
        {
          h2: 'Pruebas de salida',
          p: ['Sea cual sea la herramienta, comprueba antes de usarla con clientes reales que alguien pueda detener el envío de mensajes a una persona que lo pida, que un contacto duplicado no reciba dos respuestas y que una persona pueda tomar la conversación en cualquier momento.'],
        },
      ],
      faq: [
        ['¿Puedo usar la API sin proveedor?', 'Se puede, pero requiere recursos técnicos: la mayoría de los negocios la contrata a través de un proveedor de soluciones de Meta. Los detalles de acceso cambian, así que confírmalos con Meta.'],
        ['¿Mandar mensajes masivos a mi lista de contactos está permitido?', 'No a personas que no aceptaron recibirlos. Va contra las reglas de WhatsApp y puede dañar tu número y tu reputación.'],
        ['¿Necesito un chatbot?', 'Muchas veces no. Primero ordena los estados y las respuestas rápidas. Si más adelante se justifica un asistente, que una persona apruebe lo sensible.'],
      ],
      services: ['automation', 'support'],
      guides: ['quotes-pe', 'automation-checklist'],
    },
    search: {
      slug: 'guias/aparecer-en-google-y-chatgpt/',
      nav: '¿Google y ChatGPT recomiendan tu negocio?',
      metaTitle: 'Cómo comprobar si Google y ChatGPT recomiendan tu negocio | Lima Systems',
      metaDescription: 'Método paso a paso para registrar qué dicen Google, Maps y herramientas de IA sobre tu negocio: preguntas, registro de evidencia y correcciones. Sin promesas de posición.',
      h1: 'Cómo comprobar si Google y ChatGPT recomiendan tu negocio',
      lead: 'No hay una posición que puedas «ver» una sola vez. Lo útil es hacer las mismas preguntas, anotar qué responde cada herramienta y corregir lo que está mal.',
      answer: 'Haz entre cinco y diez preguntas que tus clientes realmente hacen, pruébalas en Google, en Maps y en una o dos herramientas de IA, y anota la fecha, el texto exacto de la pregunta, lo que respondió, si mencionó tu negocio y qué enlace citó. Repite lo mismo cada mes. Una sola respuesta no demuestra nada; la variación entre días y entre herramientas es normal.',
      sections: [
        {
          h2: 'Distingue tres cosas',
          ul: [
            'Que aparezca tu web como resultado.',
            'Que se mencione tu nombre en una respuesta.',
            'Que se recomiende tu servicio frente a otros.',
          ],
          p: ['Cada una indica algo distinto. Apuntarlas por separado evita confundir «aparezco» con «me recomiendan».'],
        },
        {
          h2: 'Paso 1: elige las preguntas',
          p: ['Escribe como escribiría tu cliente, no como escribirías tú. Mezcla preguntas con y sin tu nombre.'],
          ul: [
            'Con nombre: «[tu negocio] Miraflores opiniones», «[tu negocio] horario».',
            'Sin nombre: «¿quién ofrece traslados privados desde el aeropuerto de Lima con atención en inglés?», «clínica dental cerca de Surco con cita por WhatsApp».',
            'Una pregunta en inglés si atiendes a extranjeros.',
          ],
        },
        {
          h2: 'Paso 2: prueba en cada lugar y registra',
          table: {
            head: ['Fecha', 'Dónde', 'Pregunta exacta', '¿Se menciona tu negocio?', 'Enlace citado', 'Dato incorrecto'],
            rows: [
              ['Ejemplo: 3 de marzo', 'Google Maps', '«estudio contable San Isidro»', 'Sí, posición 4', 'Ficha de Google', 'Horario desactualizado'],
            ],
          },
          p: ['Abre cada enlace citado y comprueba si realmente respalda la respuesta. Un negocio con nombre parecido al tuyo no cuenta. Usa la misma redacción cada vez para poder comparar.'],
        },
        {
          h2: 'Paso 3: corrige lo que sí depende de ti',
          ul: [
            'Que tu nombre, dirección o zona de atención, teléfono y horario sean idénticos en tu web, tu ficha de Google y tus redes.',
            'Que tu web diga con palabras claras qué haces, dónde y para quién, en texto y no solo en imágenes.',
            'Una página por cada servicio importante, que responda las dudas reales de los clientes.',
            'Reseñas reales de clientes reales. No las compres ni las inventes.',
          ],
        },
        {
          h2: 'Paso 4: repite y compara',
          p: ['Haz las mismas preguntas el mes siguiente. Mira si cambió la mención, la fuente citada o el dato incorrecto. Si no cambió nada, no significa que no sirva: algunas fuentes tardan en actualizarse y otras no dependen de ti.'],
          box: {
            label: 'Lo que no se puede prometer',
            p: ['Nadie controla lo que recomienda Google o una herramienta de IA. Desconfía de quien garantice aparecer primero o ser citado por ChatGPT.'],
          },
        },
      ],
      faq: [
        ['¿Puedo pagar para que ChatGPT me recomiende?', 'No conocemos un método comprobado ni vendemos uno. Lo que mejora tus posibilidades es tener información correcta, páginas claras y buenas fuentes.'],
        ['¿Cada cuánto debo revisar?', 'Una vez al mes alcanza para la mayoría de negocios. Hazlo de nuevo cuando cambies tu web o tu ficha.'],
      ],
      services: ['visibility', 'websites'],
      guides: ['review-sample', 'whatsapp-api'],
    },
    'quotes-us': {
      slug: 'guias/seguimiento-presupuestos-contratistas/',
      nav: 'Seguimiento de presupuestos para contratistas',
      metaTitle: 'Seguimiento de presupuestos para contratistas y servicios | Lima Systems',
      metaDescription: 'Cómo dar seguimiento a presupuestos de obra o servicio sin perder trabajos: estados, fechas de seguimiento, mensajes modelo y qué decisiones quedan en manos de personas.',
      h1: 'Seguimiento de presupuestos para contratistas y servicios',
      lead: 'Esta guía está pensada para contratistas, empresas de instalación, alquiler de equipos y servicios para el hogar, en Estados Unidos o en Perú, que cotizan trabajos y pierden el hilo después de enviar el precio.',
      answer: 'Cada presupuesto enviado debe quedar con cuatro datos: versión, responsable, estado y fecha acordada de próximo contacto. El seguimiento no consiste en insistir, sino en saber qué espera el cliente (una aclaración, una fecha de obra, una nueva versión) y quién lo resolverá. Una persona revisa cada mensaje antes de enviarlo, y las decisiones de precio, equipos y seguridad quedan en manos de personal competente.',
      sections: [
        {
          h2: 'Los estados que necesitas',
          ol: ['Solicitud recibida.', 'Falta información (ubicación, fecha, alcance, contacto).', 'Presupuesto enviado.', 'Esperando decisión.', 'Aceptado, descartado o aplazado.'],
          p: ['No necesitas más estados para empezar. Lo importante es que cada solicitud esté en uno solo y tenga un responsable.'],
        },
        {
          h2: 'Al enviar el presupuesto',
          ul: [
            'Anota la versión y la fecha. Si cambia el alcance, marca la anterior como reemplazada.',
            'Acuerda con el cliente cuándo vas a volver a escribirle: «¿le parece si le escribo el jueves?».',
            'Registra esa fecha donde tu equipo la vea.',
          ],
        },
        {
          h2: 'Un mensaje modelo de seguimiento',
          box: {
            label: 'Ejemplo ilustrativo',
            p: ['«Buenas tardes, soy [nombre] de [empresa]. ¿Recibió la versión del martes del presupuesto? Si le sirve, podemos revisar juntos qué incluye el alquiler del equipo y qué falta definir de la obra.»'],
          },
          p: ['Antes de enviarlo, quien lo manda confirma que se trata de la versión vigente y que el cliente no respondió por otro canal.'],
        },
        {
          h2: 'Qué se puede preparar con ayuda de software y qué no',
          ul: [
            'Se puede ordenar la solicitud, detectar datos que faltan y preparar un borrador.',
            'No se envía sin revisión de una persona.',
            'Los precios, la selección de equipos, los cálculos y cualquier decisión técnica o de seguridad las toma personal calificado. Nada de esto debe delegarse a una herramienta.',
          ],
        },
        {
          h2: 'Cuando se cierra',
          p: ['Anota si se aceptó, se descartó o se aplazó, y por qué. Detén los recordatorios duplicados. Cada semana revisa los presupuestos abiertos que no tengan una próxima acción con fecha.'],
        },
      ],
      faq: [
        ['¿Cada cuánto debo insistir?', 'Depende del trabajo y de lo que acordaste con el cliente. Lo importante es que cada seguimiento tenga una razón (una aclaración, una fecha, una nueva versión) y una fecha acordada.'],
        ['¿Puedo automatizar el envío?', 'Se puede automatizar el recordatorio interno para tu equipo. El mensaje al cliente lo revisa y envía una persona.'],
      ],
      services: ['automation'],
      guides: ['quotes-pe', 'whatsapp-api'],
    },
    'automation-checklist': {
      slug: 'guias/revisar-automatizaciones/',
      nav: 'Lista para revisar una automatización con IA',
      metaTitle: 'Lista práctica para revisar una automatización con IA | Lima Systems',
      metaDescription: 'Checklist para probar una automatización o una respuesta generada con IA antes y después de ponerla en marcha: datos, accesos, aprobación, fallas y responsables.',
      h1: 'Lista práctica para revisar una automatización con IA',
      lead: 'Úsala antes de poner en marcha una automatización y repítela cada mes. Todas las pruebas se hacen con datos ficticios y sin enviar nada a clientes reales.',
      answer: 'Una automatización está lista cuando sabes qué entra, quién puede verlo, qué respuesta produce, quién la aprueba y qué pasa cuando algo falla. Para cada punto anota qué esperabas, qué ocurrió y quién corregirá la diferencia. Si no puedes contestar alguno, la automatización todavía no está lista para clientes reales.',
      sections: [
        {
          h2: '1. Entrada y datos',
          ul: [
            '¿Qué pasa si falta un dato obligatorio o si el formulario se envía dos veces?',
            '¿Se guardan datos que no necesitas (documentos de identidad, información de salud)? Si no hacen falta, no los pidas.',
            '¿Quién puede ver las consultas? Prueba con una cuenta que no debería tener acceso.',
          ],
        },
        {
          h2: '2. Respuesta y aprobación',
          ul: [
            'Envía una consulta ambigua. ¿La respuesta inventa un precio, un horario o una promesa? ¿Pide aclaración?',
            'Comprueba que un borrador pendiente no sale sin aprobación de una persona.',
            'Revisa el tono en español y en inglés, si atiendes en ambos.',
          ],
        },
        {
          h2: '3. Fallas y recuperación',
          ul: [
            'En una copia de prueba, simula que una integración no responde. ¿Hay un aviso? ¿Se puede continuar a mano?',
            'Al reintentar, ¿se duplica la consulta o el mensaje?',
            '¿Quién se entera si se rompe algo un fin de semana y qué hace?',
          ],
        },
        {
          h2: '4. Salida y control',
          ul: [
            'Pide detener los mensajes a un contacto de prueba. ¿Alguien puede hacerlo y dejar constancia?',
            '¿Puede una persona tomar la conversación en cualquier momento?',
            '¿Hay un registro de lo que se envió y quién lo aprobó?',
          ],
        },
        {
          h2: '5. Costos y mantenimiento',
          ul: [
            '¿Cuánto pagas al mes por cada herramienta conectada? ¿Alguna está duplicada o sin uso?',
            '¿Quién revisa cada mes que todo siga funcionando y quién actualiza los textos cuando cambian tus servicios u horarios?',
          ],
          box: {
            label: 'Una regla sencilla',
            p: ['Si no hay un nombre al lado de «quién revisa», pon ese nombre antes de seguir. Una automatización sin responsable es una falla que aún no ocurrió.'],
          },
        },
        {
          h2: 'Si trabajas en Perú',
          p: ['Documentar qué datos se usan, quién revisa y cómo se corrige un error es también una buena base para conversar con tu asesor sobre la Ley 31814, su reglamento y la protección de datos personales (Ley 29733). Esto es preparación práctica, no asesoría legal.'],
        },
      ],
      faq: [
        ['¿Cada cuánto repito la lista?', 'Una vez antes de empezar y luego cada mes, o cuando cambies una herramienta o un texto importante.'],
        ['¿Puedo hacerlo sin ayuda técnica?', 'Casi todos los puntos se prueban sin saber programar. Si algo requiere acceso técnico, anótalo y pídelo a quien administra la herramienta.'],
      ],
      services: ['support', 'automation'],
      guides: ['whatsapp-api', 'quotes-pe'],
    },
    'review-sample': {
      slug: 'guias/ejemplo-revision-negocio/',
      nav: '¿Qué incluye una revisión de negocio?',
      metaTitle: '¿Qué incluye una revisión de negocio? Ejemplo ficticio | Lima Systems',
      metaDescription: 'Qué revisamos en una revisión de negocio y cómo se ve el resultado, con un ejemplo ficticio claramente identificado de un hospedaje en Lima.',
      h1: '¿Qué incluye una revisión de negocio?',
      lead: 'La revisión gratuita dura 20 minutos. Esta guía explica qué miramos y cómo se ve el resultado con un ejemplo inventado para ilustrar el método.',
      answer: 'Miramos cinco cosas: tu web y presencia en línea, cómo se atienden las consultas, cómo apareces en Google, qué trabajo administrativo se repite y dónde podría ayudar la IA con revisión humana. Terminas con una lista corta de pasos priorizados. La conversación inicial no es una auditoría escrita completa ni genera un contrato.',
      sections: [
        {
          h2: 'Qué se revisa',
          ul: [
            'Web y presencia en línea: qué entiende un visitante en diez segundos y cómo se ve en el celular.',
            'Atención de consultas: por qué canales llegan, quién responde y qué pasa con las que no se cierran.',
            'Visibilidad en Google: ficha, datos coherentes y qué responde Google a preguntas clave.',
            'Trabajo administrativo repetido: tareas que se hacen a mano más de una vez por semana.',
            'Oportunidades para IA práctica: dónde ayudaría y quién revisaría el resultado.',
          ],
        },
        {
          h2: 'Ejemplo ficticio',
          box: {
            label: 'EJEMPLO FICTICIO · No es un cliente ni presenta resultados reales',
            p: ['Hospedaje Ejemplo es un hospedaje boutique inventado en Miraflores con ocho habitaciones. Recibe consultas de viajeros por Google, por correo y por WhatsApp.'],
          },
          table: {
            head: ['Área', 'Lo que se observa', 'Primer paso sugerido'],
            rows: [
              ['Web', 'El botón de WhatsApp abre un chat vacío y el huésped repite las fechas que ya eligió.', 'Mensaje prellenado que pida fechas y número de huéspedes.'],
              ['Consultas', 'Tres canales y ningún responsable por turno.', 'Un responsable por turno y estados simples para cada consulta.'],
              ['Google', 'El horario de recepción difiere entre la ficha y la web.', 'Unificar horario y teléfono en ambos sitios.'],
              ['Trabajo repetido', 'Las mismas respuestas sobre traslados se escriben a mano.', 'Respuestas modelo, revisadas por recepción.'],
              ['IA práctica', 'Consultas en inglés llegan fuera del horario de recepción.', 'Borrador en inglés preparado para que recepción lo revise antes de enviar.'],
            ],
          },
          p: ['Cada primer paso es pequeño y se puede probar una semana antes de decidir algo mayor. Cuántas veces hay que volver a pedir las fechas es un indicador simple: se compara una semana con otra antes de pensar en otra herramienta.'],
        },
        {
          h2: 'Qué recibes y qué no',
          ul: [
            'Sí: una lista corta de pasos priorizados y a qué servicio corresponde cada uno.',
            'Sí: una opinión honesta, incluso si la respuesta es que todavía no necesitas nada nuevo.',
            'No: promesas de posición en Google ni de resultados.',
            'No: una auditoría escrita completa. Si la quieres, se cotiza aparte.',
          ],
        },
      ],
      faq: [
        ['¿Tiene costo?', 'No. La revisión inicial de 20 minutos es gratuita.'],
        ['¿Qué necesito preparar?', 'La dirección de tu web (si tienes), tu ficha de Google y una idea de por dónde te escriben los clientes.'],
      ],
      services: ['visibility', 'automation'],
      guides: ['search', 'automation-checklist'],
    },
    'quotes-pe': {
      slug: 'guias/seguimiento-cotizaciones-whatsapp/',
      nav: 'Seguimiento de cotizaciones por WhatsApp',
      metaTitle: 'Seguimiento de cotizaciones por WhatsApp sin perder clientes | Lima Systems',
      metaDescription: 'Guía para negocios en Perú: estados de cotización, cuándo y cómo volver a escribir por WhatsApp, mensajes modelo y qué hacer cuando el cliente no responde.',
      h1: 'Seguimiento de cotizaciones por WhatsApp sin perder clientes',
      lead: 'En Perú casi todo se cotiza por WhatsApp: el hotel, el taller, la clínica, el estudio. Por eso es tan fácil que una cotización se pierda entre cien chats.',
      answer: 'Cada cotización debe tener un estado, una fecha de próximo contacto y un responsable. Cuando envíes el precio, pregunta cuándo puedes volver a escribirle («¿le parece si le escribo el miércoles?»). Ese acuerdo hace que el seguimiento sea natural y no incómodo, y lo anotas donde tu equipo lo vea: etiquetas de WhatsApp Business y una hoja de cálculo simple alcanzan.',
      sections: [
        {
          h2: 'Por qué se pierden',
          p: ['No suele ser por precio. Se pierden porque el cliente dijo «déjame ver y te aviso» y nadie anotó cuándo volver a escribirle, porque un chat quedó enterrado, o porque quien cotizó no estaba el día que el cliente respondió.'],
        },
        {
          h2: 'Cuatro estados bastan',
          table: {
            head: ['Estado', 'Qué significa', 'Qué haces'],
            rows: [
              ['Faltan datos', 'No puedes cotizar aún', 'Pides lo que falta, una sola vez y con claridad'],
              ['Cotización enviada', 'El cliente la tiene', 'Acuerdas fecha para volver a escribir'],
              ['Espera decisión', 'Pasó la fecha acordada', 'Un mensaje breve de seguimiento'],
              ['Cerrada', 'Aceptó, declinó o pidió no ser contactado', 'Detienes los recordatorios y anotas el motivo'],
            ],
          },
          p: ['En WhatsApp Business puedes usar etiquetas con estos nombres. Una vez por día, filtra «Espera decisión» y retoma lo que toque.'],
        },
        {
          h2: 'Mensajes modelo',
          box: {
            label: 'Ejemplo para un hospedaje (ilustrativo)',
            p: ['«Hola, Karen, te envié las opciones para el traslado del sábado. ¿Quieres que revisemos el punto de recojo o prefieres que lo dejemos así?»'],
          },
          box2: {
            label: 'Ejemplo para un taller o servicio técnico (ilustrativo)',
            p: ['«Buenas tardes, ¿pudo revisar la cotización de ayer? Si necesita ajustar algo del alcance, lo vemos juntos.»'],
          },
          p: ['Antes de enviar, comprueba la disponibilidad y que el cliente no haya respondido ya. Un mensaje fuera de lugar resta más de lo que suma.'],
        },
        {
          h2: 'Reglas de buen trato',
          ul: [
            'Escribe a personas que te consultaron. No envíes mensajes masivos a contactos que no pidieron información: va contra las reglas de WhatsApp.',
            'Si el cliente declina o pide que no lo contactes, cierra el pendiente.',
            'Si cambia la fecha o el precio, pasa el caso a quien puede confirmarlo.',
            'Evita pedir datos sensibles por chat (documentos, información médica). Pide solo lo necesario para cotizar.',
          ],
        },
        {
          h2: 'Atender también a clientes en inglés',
          p: ['Si recibes turistas o clientes del exterior, ten las mismas respuestas modelo en inglés y anota el idioma de cada cliente en la etiqueta o en la hoja. Quien responde debe poder leer lo que envía.'],
        },
        {
          h2: 'Dónde ayuda el software y dónde no',
          p: ['Un recordatorio interno que te avise «hoy toca retomar a estos seis clientes» ahorra mucho. Un mensaje automático que sale sin que nadie lo vea, no. En Lima Systems preparamos el borrador y el recordatorio; una persona de tu equipo decide qué se envía.'],
        },
      ],
      faq: [
        ['¿Cuántas veces puedo volver a escribir?', 'Las que hayas acordado con el cliente, con una razón concreta cada vez. Si no responde tras un par de intentos razonables, ciérralo con un mensaje amable y déjalo registrado.'],
        ['¿Necesito la API de WhatsApp?', 'Para hacer este seguimiento, normalmente no: la aplicación WhatsApp Business y una hoja de cálculo alcanzan. Mira nuestra guía sobre WhatsApp Business y la API.'],
      ],
      services: ['automation', 'support'],
      guides: ['whatsapp-api', 'quotes-us'],
    },
  },

  en: {
    index: {
      slug: 'en/guides/',
      metaTitle: 'Practical Guides for Business Owners: WhatsApp, Google and AI | Lima Systems',
      metaDescription: 'Six original guides for business owners: WhatsApp Business vs API, checking whether Google and ChatGPT recommend you, estimate follow-up and reviewing automations.',
      h1: 'Guides for your business',
      lead: 'Practical explanations with examples and checklists you can use this week, before you hire anyone or buy a tool.',
      note: 'These are general guides with illustrative examples. They are not legal advice and do not guarantee results.',
    },
    'whatsapp-api': {
      slug: 'en/guides/whatsapp-business-vs-api/',
      nav: 'WhatsApp Business app vs API',
      metaTitle: 'WhatsApp Business App vs WhatsApp API: Which Fits Your Business | Lima Systems',
      metaDescription: 'Practical differences between the WhatsApp Business app and the WhatsApp API, when each fits and a one-week test to run before you spend money.',
      h1: 'WhatsApp Business app or API: which fits your business?',
      lead: 'Before paying for an integration, find out whether your problem is a tool problem or an organization problem. It is usually the second.',
      answer: 'If a few people handle a moderate volume, the WhatsApp Business app is usually enough. The WhatsApp API fits when you need to connect messages to other systems, route conversations among several agents or send notifications to customers who opted in. Before choosing, assign an owner to every inquiry: no tool fixes the fact that nobody replies.',
      sections: [
        {
          h2: 'What each one is',
          p: [
            'The WhatsApp Business app is free and runs on a phone or on linked devices. It gives you a business profile, a catalog, labels, quick replies and greeting and away messages.',
            'The WhatsApp Business API is a technical connection usually bought through a Meta Business Solution Provider, or set up directly with Meta if you have the technical resources. It has no chat screen of its own: you use it through the provider’s software or inside your own systems. It has particular rules and per-message costs that change over time, so confirm current rates with the provider and with Meta.',
          ],
        },
        {
          h2: 'Differences that matter day to day',
          table: {
            head: ['Topic', 'Business app', 'API'],
            rows: [
              ['Cost to use', 'Free', 'Depends on the provider and message type; verify current rates'],
              ['Several people answering', 'Limited to linked devices', 'Built for teams and routing conversations'],
              ['Messaging a customer first', 'Possible manually, within usage rules', 'Through approved templates and with the customer’s consent'],
              ['Replying to someone who wrote to you', 'Free-form', 'Free-form inside a 24-hour window; templates outside it'],
              ['Connecting to other systems', 'Very limited', 'Its main strength'],
              ['Time to start', 'Minutes', 'Needs a provider, verification and setup'],
            ],
          },
        },
        {
          h2: 'A one-week test with the app',
          p: ['Before evaluating the API, run this exercise with the regular app. You do not need to copy personal data anywhere.'],
          ol: [
            'Take the last ten inquiries and sort them: new, missing information, estimate sent, awaiting decision, closed.',
            'Note who was supposed to reply to each and when the reply happened.',
            'Create three labels for those states and five quick replies for your most repeated questions (hours, location, payment methods, what a service includes, what you need to quote).',
            'For one week, at the end of each day review the labels and write down who picks up each open item and when.',
          ],
          box: {
            label: 'How to read the result',
            p: ['If this ends the dropped inquiries, you do not need the API yet. If the problem is that several people share one number, or that you must pass data to another system, that is when evaluating the API starts to make sense.'],
          },
        },
        {
          h2: 'When to evaluate the API',
          ul: [
            'More than one person answers at a time and you need to route and log conversations.',
            'You want messages connected to a spreadsheet, an estimate log or another system.',
            'You need to send notices to people who opted in (an appointment confirmation, for example) with approved templates.',
          ],
          p: ['When you ask for a demo, use fictional records and ask about fees, permissions, exporting conversations and how a conversation is handed to a person. Also ask what happens to your current number: depending on setup, some uses are limited once a number is connected to the API.'],
        },
        {
          h2: 'Exit tests',
          p: ['Whatever the tool, check before using it with real customers that someone can stop messages to a person who asks, that a duplicate contact does not receive two replies and that a person can take over a conversation at any moment.'],
        },
      ],
      faq: [
        ['Can I use the API without a provider?', 'You can, but it takes technical resources: most businesses go through a Meta Business Solution Provider. Access details change, so confirm them with Meta.'],
        ['Can I message my whole contact list?', 'Not people who did not opt in. It goes against WhatsApp’s rules and can harm your number and your reputation.'],
        ['Do I need a chatbot?', 'Often not. Organize statuses and quick replies first. If an assistant becomes justified later, keep anything sensitive behind a person’s approval.'],
      ],
      services: ['automation', 'support'],
      guides: ['quotes-pe', 'automation-checklist'],
    },
    search: {
      slug: 'en/guides/does-ai-recommend-your-business/',
      nav: 'Do Google and ChatGPT recommend your business?',
      metaTitle: 'How to Check Whether Google and ChatGPT Recommend Your Business | Lima Systems',
      metaDescription: 'A step-by-step method to log what Google, Maps and AI tools say about your business: questions, evidence log and fixes. No ranking promises.',
      h1: 'How to check whether Google and ChatGPT recommend your business',
      lead: 'There is no single position you can look up once. What helps is asking the same questions, logging what each tool answers and fixing what is wrong.',
      answer: 'Pick five to ten questions your customers really ask, try them in Google, in Maps and in one or two AI tools, and record the date, the exact wording, the answer, whether your business was mentioned and which link was cited. Repeat monthly. One answer proves nothing; variation between days and between tools is normal.',
      sections: [
        {
          h2: 'Separate three things',
          ul: [
            'Your website shows up as a result.',
            'Your name is mentioned in an answer.',
            'Your service is recommended over others.',
          ],
          p: ['Each tells you something different. Logging them separately keeps “I appear” from being mistaken for “I am recommended”.'],
        },
        {
          h2: 'Step 1: choose the questions',
          p: ['Write the way your customer would, not the way you would. Mix questions with and without your name.'],
          ul: [
            'With your name: “[your business] Houston reviews”, “[your business] hours”.',
            'Without your name: “who does crane rental with an operator near Houston?”, “HVAC repair that speaks Spanish near me”.',
            'One question in Spanish if you serve Spanish-speaking customers.',
          ],
        },
        {
          h2: 'Step 2: test each place and log it',
          table: {
            head: ['Date', 'Where', 'Exact question', 'Business mentioned?', 'Cited link', 'Wrong detail'],
            rows: [
              ['Example: March 3', 'Google Maps', '“accountant near downtown”', 'Yes, position 4', 'Google profile', 'Outdated hours'],
            ],
          },
          p: ['Open every cited link and check that it actually supports the answer. A business with a similar name does not count. Use the same wording each time so you can compare.'],
        },
        {
          h2: 'Step 3: fix what you control',
          ul: [
            'Make your name, address or service area, phone and hours identical on your website, your Google profile and your social pages.',
            'Make your website say in plain words what you do, where and for whom, as text and not only in images.',
            'Give each important service its own page that answers real customer questions.',
            'Earn real reviews from real customers. Do not buy or invent them.',
          ],
        },
        {
          h2: 'Step 4: repeat and compare',
          p: ['Ask the same questions next month. Look at whether the mention, the cited source or the wrong detail changed. No change does not mean the work was useless: some sources take time to update and others are out of your hands.'],
          box: {
            label: 'What cannot be promised',
            p: ['Nobody controls what Google or an AI tool recommends. Be wary of anyone who guarantees first place or a ChatGPT citation.'],
          },
        },
      ],
      faq: [
        ['Can I pay for ChatGPT to recommend me?', 'We know of no proven method and do not sell one. What improves your odds is correct information, clear pages and good sources.'],
        ['How often should I check?', 'Once a month is enough for most businesses. Check again when you change your site or your profile.'],
      ],
      services: ['visibility', 'websites'],
      guides: ['review-sample', 'whatsapp-api'],
    },
    'quotes-us': {
      slug: 'en/guides/contractor-estimate-follow-up/',
      nav: 'Contractor estimate follow-up',
      metaTitle: 'Contractor Estimate and Quote Follow-Up: A Practical Guide | Lima Systems',
      metaDescription: 'How to follow up on construction and service estimates without losing jobs: statuses, next-contact dates, sample messages and which decisions stay with people.',
      h1: 'Contractor estimate and quote follow-up',
      lead: 'Written for contractors, installers, equipment rental companies and home-service businesses that send estimates and then lose the thread.',
      answer: 'Every estimate you send should carry four facts: version, owner, status and an agreed date for the next contact. Following up is not about nagging. It is about knowing what the customer is waiting on (a clarification, a job date, a revised version) and who will deal with it. A person reviews every message before it goes out, and pricing, equipment and safety decisions stay with qualified staff.',
      sections: [
        {
          h2: 'The statuses you need',
          ol: ['Request received.', 'Missing information (site, date, scope, contact).', 'Estimate sent.', 'Awaiting decision.', 'Won, declined or deferred.'],
          p: ['You do not need more statuses to start. What matters is that each request sits in exactly one and has an owner.'],
        },
        {
          h2: 'When you send the estimate',
          ul: [
            'Record the version and date. If scope changes, mark the older one as superseded.',
            'Agree with the customer on when you will check back: “Would Thursday morning work for a quick call?”',
            'Put that date where your team will see it.',
          ],
        },
        {
          h2: 'A sample follow-up message',
          box: {
            label: 'Illustrative example',
            p: ['“Hi, this is [name] at [company]. Did Tuesday’s revised estimate reach you? If it helps, we can walk through what the equipment rental includes and what is still open on the site plan.”'],
          },
          p: ['Before sending, whoever sends it confirms it is the current version and that the customer has not already replied through another channel.'],
        },
        {
          h2: 'What software can prepare and what it cannot',
          ul: [
            'It can organize the request, flag missing details and prepare a draft.',
            'Nothing is sent without a person reviewing it.',
            'Pricing, equipment selection, calculations and any engineering or safety decision belong to qualified staff. None of that should be delegated to a tool.',
          ],
        },
        {
          h2: 'When the job closes',
          p: ['Record whether it was won, declined or deferred, and why. Stop duplicate reminders. Each week, review open estimates that have no next action with a date.'],
        },
        {
          h2: 'Customers who prefer Spanish',
          p: ['If part of your customer base prefers Spanish, record the preferred language on the request and keep a Spanish version of your template messages. Whoever replies must be able to read what they send.'],
        },
      ],
      faq: [
        ['How often should I follow up?', 'It depends on the job and what you agreed with the customer. What matters is that each follow-up has a reason (a clarification, a date, a new version) and an agreed date.'],
        ['Can the sending be automated?', 'The internal reminder to your team can be. The message to the customer is reviewed and sent by a person.'],
      ],
      services: ['automation'],
      guides: ['quotes-pe', 'whatsapp-api'],
    },
    'automation-checklist': {
      slug: 'en/guides/ai-automation-review-checklist/',
      nav: 'AI automation review checklist',
      metaTitle: 'Practical Checklist for Reviewing an AI Automation | Lima Systems',
      metaDescription: 'A checklist for testing an automation or AI-generated reply before and after launch: data, access, approval, failures and owners.',
      h1: 'A practical checklist for reviewing an AI automation',
      lead: 'Use it before launching an automation and repeat it every month. Every test uses fictional data and sends nothing to real customers.',
      answer: 'An automation is ready when you know what goes in, who can see it, what reply it produces, who approves it and what happens when something fails. For each point, write down what you expected, what happened and who will fix the difference. If you cannot answer one, the automation is not ready for real customers.',
      sections: [
        {
          h2: '1. Input and data',
          ul: [
            'What happens if a required field is missing or a form is submitted twice?',
            'Are you storing data you do not need (identity documents, health information)? If it is not needed, do not ask for it.',
            'Who can see the inquiries? Test with an account that should not have access.',
          ],
        },
        {
          h2: '2. Reply and approval',
          ul: [
            'Send an ambiguous inquiry. Does the reply invent a price, an hour or a promise? Does it ask for clarification?',
            'Check that a pending draft cannot go out without a person approving it.',
            'Review the tone in English and Spanish if you serve both.',
          ],
        },
        {
          h2: '3. Failure and recovery',
          ul: [
            'In a test copy, simulate an integration that does not respond. Is there an alert? Can you continue by hand?',
            'On a retry, is the inquiry or the message duplicated?',
            'Who finds out if something breaks over a weekend and what do they do?',
          ],
        },
        {
          h2: '4. Output and control',
          ul: [
            'Ask to stop messages to a test contact. Can someone do it and leave a record?',
            'Can a person take over the conversation at any time?',
            'Is there a record of what was sent and who approved it?',
          ],
        },
        {
          h2: '5. Cost and upkeep',
          ul: [
            'What do you pay each month for every connected tool? Is any duplicated or unused?',
            'Who checks every month that everything still works, and who updates the text when your services or hours change?',
          ],
          box: {
            label: 'A simple rule',
            p: ['If there is no name next to “who reviews”, put one there before you go on. An automation without an owner is a failure that has not happened yet.'],
          },
        },
        {
          h2: 'If you serve customers in Peru',
          p: ['Documenting which data is used, who reviews and how errors are corrected is also a good basis for talking with your adviser about Law 31814, its regulation and the personal data law (Law 29733). This is practical preparation, not legal advice.'],
        },
      ],
      faq: [
        ['How often do I repeat the checklist?', 'Once before you start and then monthly, or whenever you change a tool or an important text.'],
        ['Can I do it without technical help?', 'Most points can be tested without programming. If one needs technical access, note it and ask whoever administers the tool.'],
      ],
      services: ['support', 'automation'],
      guides: ['whatsapp-api', 'quotes-us'],
    },
    'review-sample': {
      slug: 'en/guides/sample-business-assessment/',
      nav: 'What a business assessment includes',
      metaTitle: 'What Does a Business Assessment Include? A Fictional Example | Lima Systems',
      metaDescription: 'What we look at in a business assessment and how the result reads, with a clearly labeled fictional example of a guesthouse in Lima.',
      h1: 'What does a business assessment include?',
      lead: 'The free review takes 20 minutes. This guide explains what we look at and how the result reads, using an invented example to illustrate the method.',
      answer: 'We look at five things: your website and online presence, how inquiries are handled, how you appear on Google, which administrative work repeats and where AI could help with human review. You leave with a short prioritized list. The introductory conversation is not a full written audit and does not create a contract.',
      sections: [
        {
          h2: 'What gets reviewed',
          ul: [
            'Website and online presence: what a visitor understands in ten seconds and how it looks on a phone.',
            'Inquiry handling: which channels they arrive through, who answers and what happens to the ones that do not close.',
            'Google visibility: your profile, consistent details and what Google answers to key questions.',
            'Repetitive administrative work: tasks done by hand more than once a week.',
            'Practical AI opportunities: where it would help and who would review the output.',
          ],
        },
        {
          h2: 'Fictional example',
          box: {
            label: 'FICTIONAL EXAMPLE · Not a client and not real results',
            p: ['Hospedaje Ejemplo is an invented boutique guesthouse in Miraflores with eight rooms. It receives traveler inquiries through Google, email and WhatsApp.'],
          },
          table: {
            head: ['Area', 'What is observed', 'Suggested first step'],
            rows: [
              ['Website', 'The WhatsApp button opens an empty chat and the guest repeats dates already chosen.', 'A prefilled message asking for dates and number of guests.'],
              ['Inquiries', 'Three channels and no owner per shift.', 'An owner per shift and simple statuses for each inquiry.'],
              ['Google', 'Reception hours differ between the profile and the website.', 'Unify hours and phone on both.'],
              ['Repetitive work', 'The same transfer answers are typed by hand.', 'Template replies, checked by reception.'],
              ['Practical AI', 'English inquiries arrive outside reception hours.', 'An English draft prepared for reception to review before sending.'],
            ],
          },
          p: ['Each first step is small and can be tried for a week before deciding anything bigger. How often someone has to ask again for dates is a simple indicator: compare one week with another before thinking about another tool.'],
        },
        {
          h2: 'What you get and what you do not',
          ul: [
            'You get: a short prioritized list and which service each step maps to.',
            'You get: an honest opinion, even if the answer is that you do not need anything new yet.',
            'You do not get: promises about Google position or results.',
            'You do not get: a full written audit. If you want one, it is quoted separately.',
          ],
        },
      ],
      faq: [
        ['Does it cost anything?', 'No. The initial 20-minute review is free.'],
        ['What should I prepare?', 'Your website address (if you have one), your Google profile and an idea of where customers reach you.'],
      ],
      services: ['visibility', 'automation'],
      guides: ['search', 'automation-checklist'],
    },
    'quotes-pe': {
      slug: 'en/guides/whatsapp-quote-follow-up-peru/',
      nav: 'WhatsApp quote follow-up in Peru',
      metaTitle: 'WhatsApp Quote Follow-Up in Peru Without Losing Customers | Lima Systems',
      metaDescription: 'A guide for businesses in Peru: quote statuses, when and how to write again on WhatsApp, sample messages and what to do when the customer goes quiet.',
      h1: 'How to follow up on WhatsApp quotes in Peru without losing customers',
      lead: 'In Peru almost everything is quoted on WhatsApp: the hotel, the workshop, the clinic, the office. That is exactly why a quote gets lost among a hundred chats.',
      answer: 'Every quote needs a status, a next-contact date and an owner. When you send the price, ask when you may write again (“Would it be all right if I write on Wednesday?”). That agreement makes the follow-up natural rather than pushy, and you record it where your team sees it: WhatsApp Business labels and a simple spreadsheet are enough.',
      sections: [
        {
          h2: 'Why they get lost',
          p: ['It is rarely the price. They get lost because the customer said “let me think and I’ll tell you” and nobody wrote down when to write again, because a chat got buried, or because whoever quoted was out the day the customer replied.'],
        },
        {
          h2: 'Four statuses are enough',
          table: {
            head: ['Status', 'What it means', 'What you do'],
            rows: [
              ['Missing details', 'You cannot quote yet', 'Ask for what is missing, once and clearly'],
              ['Quote sent', 'The customer has it', 'Agree a date to write again'],
              ['Awaiting decision', 'The agreed date has passed', 'Send a short follow-up'],
              ['Closed', 'Accepted, declined or asked not to be contacted', 'Stop reminders and note the reason'],
            ],
          },
          p: ['In WhatsApp Business you can use labels with these names. Once a day, filter “Awaiting decision” and pick up what is due.'],
        },
        {
          h2: 'Sample messages',
          box: {
            label: 'Example for a guesthouse (illustrative)',
            p: ['“Hi Karen, I sent the options for Saturday’s transfer. Would you like to review the pickup point or leave it as is?”'],
          },
          box2: {
            label: 'Example for a workshop or technical service (illustrative)',
            p: ['“Good afternoon, were you able to look at yesterday’s quote? If you need to adjust anything in the scope, we can go over it together.”'],
          },
          p: ['Before sending, check availability and that the customer has not already replied. A message at the wrong moment costs more than it earns.'],
        },
        {
          h2: 'Good-manners rules',
          ul: [
            'Write to people who asked you. Do not mass-message contacts who never requested information: it goes against WhatsApp’s rules.',
            'If the customer declines or asks you not to contact them, close the item.',
            'If the date or price changes, pass the case to whoever can confirm it.',
            'Avoid asking for sensitive data by chat (documents, medical information). Ask only what you need to quote.',
          ],
        },
        {
          h2: 'Serving English-speaking customers too',
          p: ['If you receive tourists or customers from abroad, keep the same template replies in English and record each customer’s language on the label or sheet. Whoever replies must be able to read what they send.'],
        },
        {
          h2: 'Where software helps and where it does not',
          p: ['An internal reminder saying “today you pick up these six customers” saves a lot of time. An automatic message that goes out unseen does not. At Lima Systems we prepare the draft and the reminder; a person on your team decides what gets sent.'],
        },
      ],
      faq: [
        ['How many times can I write again?', 'As many as you agreed with the customer, each with a concrete reason. If there is no answer after a couple of reasonable tries, close it with a friendly message and keep the record.'],
        ['Do I need the WhatsApp API?', 'For this follow-up, usually not. The WhatsApp Business app and a spreadsheet are enough. See our guide on the WhatsApp Business app and the API.'],
      ],
      services: ['automation', 'support'],
      guides: ['whatsapp-api', 'quotes-us'],
    },
  },
};
