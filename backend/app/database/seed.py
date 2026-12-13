from datetime import datetime, timezone
from app.core.security import hash_password
from app.database.connection import DatabaseClient

NOW = datetime.now(timezone.utc).isoformat()

BRANCHES = [
    ("br-constitucional", "constitucional", "Derecho Constitucional", "Derechos fundamentales, garantías jurisdiccionales y supremacía de la Constitución.", 1),
    ("br-administrativo", "administrativo", "Derecho Administrativo", "Relación entre la ciudadanía y la administración pública, actos y trámites estatales.", 2),
    ("br-penal", "penal", "Derecho Penal", "Infracciones, delitos, contravenciones, penas y garantías del debido proceso penal.", 3),
    ("br-procesal", "procesal", "Derecho Procesal", "Reglas de los juicios, plazos, pruebas, competencias y recursos judiciales.", 4),
    ("br-tributario", "tributario-fiscal", "Derecho Tributario y Fiscal", "Impuestos, tasas, contribuciones, deberes ante el SRI y reclamos fiscales.", 5),
    ("br-intl-publico", "internacional-publico", "Derecho Internacional Público", "Tratados internacionales, derechos humanos y relaciones entre Estados.", 6),
    ("br-seguridad-social", "seguridad-social", "Derecho de la Seguridad Social", "Afiliación al IESS, prestaciones, jubilación, riesgos del trabajo y protección laboral.", 7),
    ("br-electoral", "electoral", "Derecho Electoral", "Sufragio, participación política, organizaciones políticas y control electoral.", 8),
    ("br-municipal", "municipal-local", "Derecho Municipal o Local", "Ordenanzas cantonales, permisos de funcionamiento, uso de suelo y tasas locales.", 9),
    ("br-civil", "civil", "Derecho Civil", "Contratos privados, arrendamientos, familia, sucesiones, obligaciones y bienes.", 10),
    ("br-mercantil", "mercantil-comercial", "Derecho Mercantil o Comercial", "Actos de comercio, títulos valores, facturas, pagarés y compraventa mercantil.", 11),
    ("br-societario", "societario", "Derecho Societario", "Constitución, gobierno y obligaciones de compañías y sociedades mercantiles.", 12),
    ("br-intl-privado", "internacional-privado", "Derecho Internacional Privado", "Conflictos de leyes y jurisdicción en relaciones privadas transfronterizas.", 13),
    ("br-concursal", "concursal", "Derecho Concursal", "Insolvencia, concurso preventivo, quiebra y prelación de créditos.", 14),
    ("br-bancario", "bancario-financiero", "Derecho Bancario y Financiero", "Servicios financieros, créditos, intereses, usuario financiero y control bancario.", 15),
]

HIERARCHIES = [
    ("hier-1", 1, "Constitución de la República del Ecuador", "Norma suprema del Estado ecuatoriano; prevalece sobre cualquier otra norma jurídica."),
    ("hier-2", 2, "Tratados y Convenios Internacionales", "Instrumentos internacionales ratificados por el Ecuador, especialmente en derechos humanos."),
    ("hier-3", 3, "Leyes Orgánicas y Códigos Orgánicos", "Normas que regulan derechos fundamentales, organización del Estado y sistemas procesales."),
    ("hier-4", 4, "Leyes Ordinarias y Códigos", "Leyes y códigos generales aplicables a relaciones civiles, laborales, mercantiles y societarias."),
    ("hier-5", 5, "Decretos y Reglamentos", "Normativa secundaria emitida por el Ejecutivo o entidades técnicas para aplicar las leyes."),
    ("hier-6", 6, "Ordenanzas Municipales o Locales y demás normativa", "Disposiciones dictadas por GADs municipales, metropolitanos o provinciales en su territorio."),
]

NORMS = [
    ("norm-cre", "hier-1", "Constitución de la República del Ecuador", "CRE", "Registro Oficial 449", 2008, "Nacional", "Carta magna que consagra derechos, garantías y la jerarquía normativa del Ecuador."),
    ("norm-cadh", "hier-2", "Convención Americana sobre Derechos Humanos", "CADH", "Ratificada por Ecuador", 1977, "Internacional / Nacional", "Tratado regional de derechos humanos con jerarquía supralegal en derechos."),
    ("norm-coip", "hier-3", "Código Orgánico Integral Penal", "COIP", "Registro Oficial Suplemento 180", 2014, "Nacional", "Tipifica delitos y contravenciones y regula el proceso penal ecuatoriano."),
    ("norm-cogep", "hier-3", "Código Orgánico General de Procesos", "COGEP", "Registro Oficial Suplemento 506", 2015, "Nacional", "Regula la actividad procesal en materias no penales ni constitucionales."),
    ("norm-coa", "hier-3", "Código Orgánico Administrativo", "COA", "Registro Oficial Suplemento 31", 2017, "Nacional", "Regula el ejercicio de la función administrativa de los organismos del Estado."),
    ("norm-cootad", "hier-3", "Código Orgánico de Organización Territorial, Autonomía y Descentralización", "COOTAD", "Registro Oficial Suplemento 303", 2010, "Nacional / Local", "Organiza las competencias de municipios, prefecturas y juntas parroquiales."),
    ("norm-comf", "hier-3", "Código Orgánico Monetario y Financiero", "COMF", "Registro Oficial Suplemento 332", 2014, "Nacional", "Regula los sistemas monetario, financiero, de valores y seguros."),
    ("norm-celec", "hier-3", "Código de la Democracia (Ley Orgánica Electoral)", "LOE", "Registro Oficial Suplemento 578", 2009, "Nacional", "Regula procesos electorales, sufragio y organizaciones políticas."),
    ("norm-ctrab", "hier-4", "Código del Trabajo", "CT", "Codificación R.O. Suplemento 167", 2005, "Nacional", "Regula las relaciones entre empleadores y trabajadores bajo dependencia."),
    ("norm-lss", "hier-4", "Ley de Seguridad Social", "LSS", "Registro Oficial Suplemento 465", 2001, "Nacional", "Regula el Seguro General Obligatorio administrado por el IESS."),
    ("norm-ccivil", "hier-4", "Código Civil", "CC", "Codificación R.O. Suplemento 46", 2005, "Nacional", "Regula personas, bienes, sucesiones, obligaciones y contratos civiles."),
    ("norm-ctrib", "hier-4", "Código Tributario", "CTrib", "Codificación R.O. Suplemento 38", 2005, "Nacional", "Establece principios generales, determinación y reclamos tributarios."),
    ("norm-ccom", "hier-4", "Código de Comercio", "CCom", "Registro Oficial Suplemento 497", 2019, "Nacional", "Regula a los comerciantes, actos de comercio y contratos mercantiles."),
    ("norm-lcia", "hier-4", "Ley de Compañías", "LC", "Codificación R.O. 312", 1999, "Nacional", "Regula la constitución, funcionamiento y disolución de sociedades."),
    ("norm-reg-lrti", "hier-5", "Reglamento para la Aplicación de la Ley de Régimen Tributario Interno", "RLRTI", "Decreto Ejecutivo 374", 2010, "Nacional", "Detalla procedimientos de declaración, retención y plazos tributarios."),
    ("norm-ord-quito", "hier-6", "Ordenanza Metropolitana de Uso de Suelo y Licencias (Modelo DEMO)", "ORD-GAD", "Ordenanza Municipal DEMO", 2023, "Cantonal / Local", "Ejemplo de normativa municipal sobre patentes, LUAE y sanciones administrativas locales."),
]

ARTICLES = [
    (
        "art-cre-326", "norm-cre", "br-constitucional", "Art. 326 núm. 2 y 3",
        "Irrenunciabilidad e intangibilidad de derechos laborales",
        "Los derechos laborales son irrenunciables e intangibles. Será nula toda estipulación en contrario. En caso de duda sobre el alcance de disposiciones legales o contractuales, se aplicarán en el sentido más favorable a las personas trabajadoras.",
        "Ningún empleador puede obligar a un trabajador a renunciar a su sueldo o derechos ya ganados, ni reducir unilateralmente su remuneración pactada.",
        "sueldo, salario, bajar sueldo, reduccion salarial, empleador, trabajador, renuncia derechos, trabajo",
        "Irrenunciabilidad, intangibilidad, in dubio pro operario"
    ),
    (
        "art-cre-425", "norm-cre", "br-constitucional", "Art. 425",
        "Orden jerárquico de aplicación de las normas",
        "El orden jerárquico de aplicación de las normas será el siguiente: La Constitución; los tratados y convenios internacionales; las leyes orgánicas; las leyes ordinarias; las normas regionales y las ordenanzas distritales; los decretos y reglamentos; las ordenanzas; los acuerdos y las resoluciones.",
        "Si una ordenanza o reglamento contradice a una ley o a la Constitución, prevalece siempre la norma de mayor jerarquía.",
        "jerarquia, constitucion, ordenanza, reglamento, conflicto normas, prevalencia",
        "Supremacía constitucional, jerarquía normativa"
    ),
    (
        "art-cre-76", "norm-cre", "br-constitucional", "Art. 76",
        "Garantías básicas del debido proceso",
        "En todo proceso en el que se determinen derechos y obligaciones de cualquier orden, se asegurará el derecho al debido proceso, incluyendo defensa, presunción de inocencia y motivación de resoluciones.",
        "Toda autoridad o institución debe notificarte, escucharte y explicar con razones legales antes de imponerte una multa o sanción.",
        "debido proceso, multa, sancion, defensa, notificacion, apelacion, impugnacion",
        "Debido proceso, derecho a la defensa, motivación"
    ),
    (
        "art-ct-79", "norm-ctrab", "br-seguridad-social", "Art. 79 y 82 (Código del Trabajo)",
        "Igualdad de remuneración y protección del salario",
        "A trabajo igual corresponde igual remuneración. La remuneración del trabajador es inembargable salvo pensiones alimenticias y no puede disminuirse unilateralmente.",
        "Tu empleador no puede bajarte el sueldo por decisión propia. Una modificación requiere acuerdo expreso o causales legales excepcionales ante el Ministerio del Trabajo.",
        "bajar sueldo, salario, remuneracion, descuento, empleador, contrato trabajo, ministerio trabajo",
        "Protección del salario, estabilidad contractual"
    ),
    (
        "art-lss-2", "norm-lss", "br-seguridad-social", "Art. 2 y 73 (Ley de Seguridad Social)",
        "Afiliación obligatoria al IESS desde el primer día",
        "Son sujetos de afiliación obligatoria al Seguro General todas las personas que perciben ingresos por la ejecución de una obra o la prestación de un servicio físico o intelectual con relación de dependencia.",
        "Si trabajas bajo dependencia, tu empleador debe afiliarte al IESS desde el primer día y aportar sobre tu sueldo real (no sobre un valor menor).",
        "iess, afiliacion, seguro social, aporte, empleador, jubilacion, patrono",
        "Universalidad, obligatoriedad, solidaridad"
    ),
    (
        "art-coa-98", "norm-coa", "br-administrativo", "Art. 98 y 217 (COA)",
        "Acto administrativo, motivación e impugnación",
        "El acto administrativo es la declaración unilateral de voluntad efectuada en ejercicio de la función administrativa que produce efectos jurídicos individuales. Puede impugnarse en vía administrativa.",
        "Si una institución pública emite una resolución o multa que consideras injusta, tienes derecho a presentar un reclamo o recurso de apelación administrativo dentro del plazo legal.",
        "tramite, institucion publica, resolucion, reclamo, apelacion, acto administrativo, municipio",
        "Legalidad, motivación, impugnabilidad"
    ),
    (
        "art-coip-185", "norm-coip", "br-penal", "Art. 185 y 186 (COIP)",
        "Extorsión y estafa",
        "La persona que, con el propósito de obtener provecho personal o para un tercero, obligue a otra con violencia o intimidación a realizar u omitir un acto o negocio jurídico, o induzca a error mediante engaño para perjudicar su patrimonio, será sancionada.",
        "Si alguien te engaña para quitarte dinero o te amenaza para cobrarte deudas falsas, puedes denunciar ante la Fiscalía o Policía Nacional.",
        "estafa, engaño, extorsion, amenaza, denuncia, fiscalia, delito, robo, fraude",
        "Tipicidad, mínima intervención penal, tutela judicial"
    ),
    (
        "art-cogep-142", "norm-cogep", "br-procesal", "Art. 142 y 356 (COGEP)",
        "Requisitos de la demanda y procedimiento monitorio",
        "La demanda contendrá la designación del juzgador, identificación de las partes, narración de hechos, fundamentos de derecho y anuncio de pruebas. El procedimiento monitorio permite cobrar deudas dinerarias líquidas y exigibles hasta 50 SBU.",
        "Si te deben dinero respaldado en facturas, recibos o mensajes verificables hasta 50 salarios básicos, existe un juicio rápido llamado procedimiento monitorio.",
        "demanda, juicio, cobrar deuda, monitorio, prueba, plazo, juzgado, abogado",
        "Oralidad, celeridad, contradicción"
    ),
    (
        "art-ctrib-68", "norm-ctrib", "br-tributario", "Art. 68, 115 y 151 (Código Tributario)",
        "Facultad determinadora y reclamo administrativo tributario",
        "Los contribuyentes que se creyeren afectados por un acto de determinación tributaria podrán presentar reclamo ante la propia autoridad tributaria dentro del plazo de veinte días contados desde el día hábil siguiente al de la notificación.",
        "Si el SRI o un municipio te cobra un impuesto o multa tributaria con la que no estás de acuerdo, tienes 20 días hábiles para presentar un reclamo formal.",
        "sri, impuesto, iva, renta, multa tributaria, reclamo, contribuyente, ruc, factura",
        "Legalidad tributaria, proporcionalidad, derecho de petición"
    ),
    (
        "art-rlrti-101", "norm-reg-lrti", "br-tributario", "Art. 101 y 158 (Reglamento LRTI)",
        "Declaraciones periódicas y deberes formales",
        "Los sujetos pasivos presentarán sus declaraciones de impuesto a la renta e IVA en los plazos establecidos según el noveno dígito del RUC o cédula.",
        "Quienes tienen RUC deben declarar según el noveno dígito de su número; incluso si no tuvieron ventas en el mes, suelen existir declaraciones en cero obligatorias.",
        "ruc, declaracion, noveno digito, sri, calendario tributario, cero",
        "Generalidad tributaria, simplicidad administrativa"
    ),
    (
        "art-cadh-8", "norm-cadh", "br-intl-publico", "Art. 8 y 25 (CADH)",
        "Garantías judiciales y protección judicial",
        "Toda persona tiene derecho a ser oída, con las debidas garantías y dentro de un plazo razonable, por un juez o tribunal competente, independiente e imparcial.",
        "Los tratados internacionales firmados por Ecuador refuerzan tu derecho a tener un juicio justo y sin demoras injustificadas.",
        "derechos humanos, tratado internacional, juicio justo, plazo razonable, corte",
        "Pro persona, tutela efectiva internacional"
    ),
    (
        "art-celec-11", "norm-celec", "br-electoral", "Art. 11 y 292 (Código de la Democracia)",
        "Obligatoriedad del voto y sanciones por inasistencia",
        "El voto es obligatorio para las ecuatorianas y ecuatorianos mayores de dieciocho años. Quien no sufrague sin causa justificada será sancionado con multa equivalente al diez por ciento de una remuneración básica unificada.",
        "Si no pudiste votar por enfermedad, viaje o fuerza mayor, puedes tramitar la justificación ante el CNE para evitar la multa del 10% del salario básico.",
        "voto, sufragar, multa electoral, cne, elecciones, certificado votacion",
        "Participación democrática, proporcionalidad"
    ),
    (
        "art-cootad-55", "norm-cootad", "br-municipal", "Art. 55 y 547 (COOTAD)",
        "Competencias municipales y patente municipal",
        "Los gobiernos autónomos descentralizados municipales ejercen control sobre el uso y ocupación del suelo, prestan servicios públicos locales y administran el impuesto de patente anual para actividades económicas.",
        "Para abrir un local o negocio en un cantón debes tramitar la patente municipal y permiso de uso de suelo; si te clausuran sin notificación previa puedes impugnar.",
        "municipio, patente, permiso funcionamiento, local comercial, uso de suelo, clausura, ordenanza",
        "Autonomía municipal, legalidad local"
    ),
    (
        "art-ord-12", "norm-ord-quito", "br-municipal", "Art. 12 (Ordenanza Local DEMO)",
        "Licencia de funcionamiento y régimen sancionatorio local",
        "Toda actividad comercial dentro de la circunscripción cantonal requiere licencia vigente exhibida en lugar visible; las infracciones leves admiten subsanación previa antes de clausura.",
        "Las ordenanzas regulan horarios, rótulos y permisos locales; revisa siempre la ordenanza específica de tu cantón.",
        "ordenanza, licencia, local, rotulo, multa municipal, gad",
        "Descentralización normativa, proporcionalidad"
    ),
    (
        "art-cc-1561", "norm-ccivil", "br-civil", "Art. 1561 y 1856 (Código Civil)",
        "Fuerza obligatoria del contrato y arrendamiento",
        "Todo contrato legalmente celebrado es una ley para los contratantes, y no puede ser invalidado sino por su consentimiento mutuo o por causas legales.",
        "En un contrato de arriendo o compraventa, ninguna parte puede cambiar el precio o desalojar de golpe sin respetar el plazo del contrato y la Ley de Inquilinato.",
        "contrato, arriendo, alquiler, inquilino, dueño, desalojo, deuda civil, garantia",
        "Autonomía de la voluntad, buena fe contractual"
    ),
    (
        "art-ccom-296", "norm-ccom", "br-mercantil", "Art. 201 y 296 (Código de Comercio)",
        "Factura comercial negociable y compraventa mercantil",
        "Las obligaciones mercantiles se prueban con facturas, contratos, correspondencia y registros contables. La factura aceptada constituye título ejecutivo si cumple requisitos legales.",
        "Si vendes productos o servicios entre negocios, emite y haz firmar o aceptar electrónicamente la factura; sirve como respaldo legal fuerte para cobrar.",
        "factura, comercio, proveedor, cliente, pagare, letra cambio, negocio, mercantil",
        "Celeridad mercantil, buena fe comercial"
    ),
    (
        "art-lcia-1", "norm-lcia", "br-societario", "Art. 1 y 196 (Ley de Compañías)",
        "Contrato de compañía, SAS y responsabilidad limitada",
        "Contrato de compañía es aquel por el cual dos o más personas (o una sola en la SAS) unen sus capitales o industrias para emprender en operaciones mercantiles y participar de sus utilidades.",
        "Puedes crear una Sociedad por Acciones Simplificada (SAS) incluso con una sola persona ante la Superintendencia de Compañías para separar tu patrimonio personal del negocio.",
        "empresa, compañia, sas, socios, accionistas, constitucion, superintendencia, sociedad",
        "Personalidad jurídica independiente, libertad de empresa"
    ),
    (
        "art-cc-14", "norm-ccivil", "br-intl-privado", "Art. 13 y 14 (Código Civil — Reglas de conflicto)",
        "Aplicación territorial de la ley y contratos en el extranjero",
        "La ley obliga a todos los habitantes de la República, con inclusión de los extranjeros. La forma de los instrumentos públicos se determina por la ley del lugar en que hayan sido otorgados.",
        "Si firmaste un contrato o te casaste en otro país, su validez formal suele regirse por la ley de ese país, pero para surtir efectos en Ecuador debe apostillarse.",
        "extranjero, apostilla, contrato internacional, matrimonio extranjero, jurisdiccion",
        "Locus regit actum, cooperación jurídica internacional"
    ),
    (
        "art-cogep-414", "norm-cogep", "br-concursal", "Art. 414 y 416 (COGEP — Concurso de acreedores)",
        "Concurso preventivo e insolvencia",
        "La o el deudor que posea bienes suficientes para cubrir todas sus deudas o prevea imposibilidad de efectuar pagos en las fechas convenidas puede acudir al procedimiento concursal para reestructurar obligaciones.",
        "Cuando una persona o negocio ya no puede pagar a varios acreedores, la ley contempla acuerdos de pago ordenados (concurso preventivo) antes de perder todos los bienes.",
        "quiebra, insolvencia, muchas deudas, acreedores, embargo, concurso preventivo",
        "Igualdad de acreedores (par condicio creditorum)"
    ),
    (
        "art-comf-152", "norm-comf", "br-bancario", "Art. 152 y 240 (COMF)",
        "Derechos del usuario financiero y tasas de interés",
        "Las personas usuarias tienen derecho a recibir información clara, veraz y oportuna sobre tasas de interés, comisiones y cargos. Ninguna entidad puede cobrar intereses por encima de las tasas máximas fijadas por la Junta.",
        "Los bancos y cooperativas no pueden cobrarte cargos ocultos ni intereses superiores al máximo legal; puedes reclamar primero al banco y luego a la Superintendencia de Bancos o SEPS.",
        "banco, cooperativa, tarjeta credito, interes, cobro indebido, prestamo, usuario financiero",
        "Transparencia financiera, protección al usuario"
    ),
]

GUIDE_CASES = [
    (
        "case-reduccion-sueldo", "br-seguridad-social", "reduccion-unilateral-sueldo",
        "¿Puede mi empleador bajarme el sueldo sin mi consentimiento?",
        "Mi jefe quiere reducirme el sueldo a la mitad porque bajaron las ventas. ¿Es legal?",
        "Por regla general, NO. En el Ecuador la remuneración pactada en el contrato de trabajo está protegida por la intangibilidad e irrenunciabilidad de derechos (Art. 326 CRE y Código del Trabajo). Un empleador no puede disminuir el salario de forma unilateral.",
        "Constitución de la República (Art. 326 núm. 2 y 3); Código del Trabajo (Art. 79 y 82); Ley de Seguridad Social (Art. 2 y 73).",
        "1. Solicita por escrito la justificación o propuesta formal antes de firmar cualquier anexo.\n2. Verifica en el portal del IESS que tus aportes sigan sobre tu sueldo completo.\n3. Si te reducen el sueldo sin acuerdo, puedes presentar una denuncia o solicitud de inspección en el Ministerio del Trabajo."
    ),
    (
        "case-arriendo-desalojo", "br-civil", "desalojo-arriendo-sin-aviso",
        "¿El dueño puede sacarme de la casa arrendada de un día para otro?",
        "El propietario me dijo que debo salir en 48 horas porque subirá el arriendo, aunque mi contrato no termina todavía.",
        "NO. Todo contrato válido es obligatorio para ambas partes (Art. 1561 Código Civil) y en arrendamiento urbano rigen plazos mínimos y notificación formal de desahucio. Tampoco pueden cortarte servicios básicos para presionarte.",
        "Código Civil (Art. 1561 y 1856); Ley de Inquilinato.",
        "1. Conserva copia del contrato y comprobantes de pago del canon.\n2. Responde por escrito recordando la vigencia del contrato.\n3. Ante amenazas o corte de servicios, acude a un Juzgado de Inquilinato o Defensoría Pública."
    ),
    (
        "case-multa-sri", "br-tributario", "reclamo-multa-sri",
        "Me llegó una notificación de cobro o multa del SRI que considero errónea",
        "Recibí una notificación del SRI por una diferencia de impuestos que ya pagué o no corresponde.",
        "Tienes derecho al debido proceso y a presentar un reclamo administrativo tributario formal dentro de los 20 días hábiles siguientes a la notificación, adjuntando tus comprobantes y declaraciones.",
        "Constitución de la República (Art. 76); Código Tributario (Art. 68, 115 y 151); Reglamento LRTI.",
        "1. Anota la fecha exacta de notificación para controlar los 20 días hábiles.\n2. Reúne comprobantes de retención, facturas y declaraciones en el portal SRI.\n3. Ingresa el reclamo administrativo en línea o en ventanilla del SRI."
    ),
    (
        "case-patente-municipal", "br-municipal", "clausura-local-sin-notificacion",
        "Clausura o multa municipal a un pequeño emprendimiento",
        "Inspectores municipales me pusieron una multa por no tener patente visible en mi tienda.",
        "Los municipios tienen competencia para regular actividades económicas (COOTAD), pero toda sanción debe respetar el debido proceso, la motivación del acto administrativo y la ordenanza cantonal vigente.",
        "COOTAD (Art. 55 y 547); COA (Art. 98 y 217); Ordenanza Municipal local.",
        "1. Revisa el acta o boleta de inspección y el plazo para subsanar.\n2. Tramita o actualiza la patente y licencia de funcionamiento en el portal del GAD.\n3. Si hubo indefensión, presenta un recurso administrativo ante la autoridad municipal."
    ),
    (
        "case-crear-sas", "br-societario", "constituir-sas-emprendimiento",
        "¿Puedo formalizar mi emprendimiento solo, sin socios?",
        "Quiero abrir una empresa formal para facturar como sociedad, pero soy único dueño.",
        "SÍ. La Ley de Compañías permite constituir una Sociedad por Acciones Simplificada (SAS) de forma unipersonal, sin capital mínimo rígido y separando tu patrimonio personal del riesgo del negocio.",
        "Ley de Compañías (Art. 1 y sección SAS); Código de Comercio.",
        "1. Reserva la denominación en el portal de la Superintendencia de Compañías.\n2. Define el objeto social y estatuto simplificado.\n3. Obtén el RUC societario en el SRI tras la inscripción."
    ),
    (
        "case-cobro-banco", "br-bancario", "cobro-indebido-tarjeta-banco",
        "Cargos o seguros no autorizados en tarjeta o cuenta bancaria",
        "El banco me está cobrando un seguro y comisiones que nunca autoricé al abrir mi cuenta.",
        "Las entidades financieras solo pueden cobrar servicios expresamente aceptados y dentro de las tarifas autorizadas. Puedes exigir la devolución mediante reclamo formal.",
        "Código Orgánico Monetario y Financiero (Art. 152 y 240); Constitución (Art. 52 derechos de consumidores).",
        "1. Presenta un reclamo escrito al Defensor del Cliente de tu banco o cooperativa.\n2. Guarda el número de trámite.\n3. Si no responden favorablemente, escala el reclamo ante la Superintendencia de Bancos o la SEPS."
    ),
]


def run_seed(db: DatabaseClient) -> None:
    """Inserta datos DEMO iniciales de forma idempotente."""
    existing = db.fetchone("SELECT COUNT(*) AS total FROM legal_branches")
    if existing and existing["total"] > 0:
        return

    for row in BRANCHES:
        db.execute(
            "INSERT INTO legal_branches (id, slug, name, description, display_order) VALUES (?, ?, ?, ?, ?)",
            row,
        )

    for row in HIERARCHIES:
        db.execute(
            "INSERT INTO norm_hierarchies (id, level_order, name, description) VALUES (?, ?, ?, ?)",
            row,
        )

    for id_, hier_id, title, short_code, ref, year, scope, summary in NORMS:
        db.execute(
            """
            INSERT INTO legal_norms
            (id, hierarchy_id, title, short_code, official_reference, publication_year, scope, summary, status, created_at, updated_at, created_by, updated_by, deleted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'vigente', ?, ?, 'seed-system', 'seed-system', NULL)
            """,
            (id_, hier_id, title, short_code, ref, year, scope, summary, NOW, NOW),
        )

    for id_, norm_id, branch_id, art_num, title, legal_text, plain_exp, keywords, principles in ARTICLES:
        db.execute(
            """
            INSERT INTO legal_articles
            (id, norm_id, branch_id, article_number, title, legal_text, plain_explanation, keywords, principles, status, created_at, updated_at, created_by, updated_by, deleted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, 'seed-system', 'seed-system', NULL)
            """,
            (id_, norm_id, branch_id, art_num, title, legal_text, plain_exp, keywords, principles, NOW, NOW),
        )

    for id_, branch_id, slug, title, q, ans, basis, steps in GUIDE_CASES:
        db.execute(
            """
            INSERT INTO guide_cases
            (id, branch_id, slug, title, citizen_question, plain_answer, legal_basis, recommended_steps, status, created_at, updated_at, deleted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, NULL)
            """,
            (id_, branch_id, slug, title, q, ans, basis, steps, NOW, NOW),
        )

    demo_users = [
        ("DEMO-USR-001", "Administrador Jurídico DEMO", "admin@lexlibre.ec", hash_password("DemoAdmin2026!"), "admin"),
        ("DEMO-USR-002", "Curador Normativo DEMO", "curador@lexlibre.ec", hash_password("DemoCurador2026!"), "curator"),
    ]
    for uid, name, email, pwd_hash, role in demo_users:
        db.execute(
            "INSERT INTO users (id, full_name, email, password_hash, role, is_active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)",
            (uid, name, email, pwd_hash, role, NOW),
        )
