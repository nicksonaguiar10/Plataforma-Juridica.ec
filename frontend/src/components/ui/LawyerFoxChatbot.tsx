import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MessageCircle, Send, Sparkles, X } from 'lucide-react';

type LexiMood = 'idle' | 'greeting' | 'thinking' | 'answering';

interface QuickPrompt {
  label: string;
  query: string;
}

interface ChatMessage {
  id: string;
  sender: 'lexi' | 'user';
  text: string;
  actionLabel?: string;
  actionPath?: string;
}

const INITIAL_PROMPTS: QuickPrompt[] = [
  { label: '¿Cómo hago una consulta?', query: 'como hago una consulta' },
  { label: '¿Dónde exploro leyes y ramas?', query: 'como exploro normas y ramas' },
  { label: '¿Dónde reviso /privacidad?', query: 'privacidad y transparencia' },
  { label: '¿Qué son los Casos Guía?', query: 'que son los casos guia' },
];

const FOLLOWUP_SETS: Record<string, QuickPrompt[]> = {
  consult: [
    { label: 'Ver Casos Guía reales', query: 'que son los casos guia' },
    { label: 'Explorar las 15 ramas', query: 'como exploro normas y ramas' },
    { label: '¿Mis datos están protegidos?', query: 'privacidad y transparencia' },
  ],
  norms: [
    { label: 'Hacer una consulta ahora', query: 'como hago una consulta' },
    { label: 'Ejemplos paso a paso', query: 'que son los casos guia' },
    { label: 'Revisar /privacidad', query: 'privacidad y transparencia' },
  ],
  privacy: [
    { label: 'Ir a consultar mi caso', query: 'como hago una consulta' },
    { label: 'Ver normas vigentes', query: 'como exploro normas y ramas' },
    { label: '¿Qué es Curaduría?', query: 'que es curaduria' },
  ],
  cases: [
    { label: 'Probar mi propia pregunta', query: 'como hago una consulta' },
    { label: 'Ver jerarquía normativa', query: 'como exploro normas y ramas' },
    { label: 'Revisar /privacidad', query: 'privacidad y transparencia' },
  ],
};

function pickVariant(variants: string[], seed: number): string {
  return variants[seed % variants.length];
}

function LexiAvatar({ mood, size = 52 }: { mood: LexiMood; size?: number }) {
  const headTilt =
    mood === 'thinking'
      ? '-rotate-6'
      : mood === 'greeting'
        ? 'rotate-3'
        : 'rotate-0';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 110 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none transition-transform duration-300 ${headTilt}`}
      aria-hidden="true"
    >
      {/* Fondo circular luminoso */}
      <circle cx="55" cy="55" r="51" fill="#EEF2FF" stroke="#C7D2FE" strokeWidth="2.5" />

      {/* Cola esponjosa animada */}
      <g className="lexi-tail">
        <path
          d="M78 86C94 84 103 70 98 56C94 47 85 52 82 62C79 71 76 78 74 84Z"
          fill="#EA580C"
        />
        <path
          d="M95 54C99 58 99 66 94 70C90 66 90 58 95 54Z"
          fill="#FFF7ED"
        />
      </g>

      {/* Cuerpo / Saco sastre femenino */}
      <g className="lexi-body">
        <path d="M24 98C26 78 38 71 55 71C72 71 84 78 86 98H24Z" fill="#312E81" />
        {/* Blusa blanca en V */}
        <polygon points="44,71 55,91 66,71" fill="#FFFFFF" />
        {/* Solapas estilizadas */}
        <polygon points="38,72 47,72 49,88 40,83" fill="#1E1B4B" />
        <polygon points="72,72 63,72 61,88 70,83" fill="#1E1B4B" />
        {/* Pañuelo / corbatín jurídico coral-dorado */}
        <path d="M48 75L55 79L62 75L58 84L55 82L52 84L48 75Z" fill="#F97316" />
        <circle cx="55" cy="79" r="2.6" fill="#F59E0B" />
        {/* Pin dorado de balanza jurídica */}
        <circle cx="67" cy="82" r="3.4" fill="#FBBF24" stroke="#92400E" strokeWidth="0.9" />
      </g>

      {/* Pata/mano saludando cuando mood === greeting */}
      {mood === 'greeting' && (
        <g className="lexi-paw-wave">
          <ellipse cx="22" cy="74" rx="7" ry="10" fill="#F97316" />
          <ellipse cx="22" cy="69" rx="5" ry="5" fill="#FFF7ED" />
        </g>
      )}

      {/* Orejas móviles */}
      <g className="lexi-ear-left">
        <polygon points="27,48 21,16 46,32" fill="#EA580C" />
        <polygon points="29,43 26,23 41,33" fill="#FFEDD5" />
      </g>
      <g className="lexi-ear-right">
        <polygon points="83,48 89,16 64,32" fill="#EA580C" />
        <polygon points="81,43 84,23 69,33" fill="#FFEDD5" />
      </g>

      {/* Cabeza de Lexi */}
      <path
        d="M25 49C25 33 38 26 55 26C72 26 85 33 85 49C85 65 72 74 55 74C38 74 25 65 25 49Z"
        fill="#F97316"
      />
      {/* Mejillas crema */}
      <path
        d="M26 52C31 48 41 52 47 61C51 66 53 72 55 74C38 74 27 64 26 52Z"
        fill="#FFF7ED"
      />
      <path
        d="M84 52C79 48 69 52 63 61C59 66 57 72 55 74C72 74 83 64 84 52Z"
        fill="#FFF7ED"
      />

      {/* Ojos con pestañas y gestos según estado */}
      {mood === 'greeting' ? (
        <>
          <path d="M36 48C39 43 44 43 47 48" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M63 48C66 43 71 43 74 48" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : (
        <g className={mood === 'thinking' ? 'lexi-eyes-think' : ''}>
          {/* Pestañas femeninas sutiles */}
          <path d="M35 44L32 41" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M75 44L78 41" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          <g className="lexi-eye">
            <ellipse cx="41.5" cy="47.5" rx="3.8" ry="4.5" fill="#0F172A" />
            <circle cx="43" cy="46" r="1.4" fill="#FFFFFF" />
          </g>
          <g className="lexi-eye">
            <ellipse cx="68.5" cy="47.5" rx="3.8" ry="4.5" fill="#0F172A" />
            <circle cx="70" cy="46" r="1.4" fill="#FFFFFF" />
          </g>
        </g>
      )}

      {/* Nariz y boca dinámica */}
      <ellipse cx="55" cy="58" rx="4.5" ry="3.2" fill="#0F172A" />
      {mood === 'answering' ? (
        <ellipse cx="55" cy="65" rx="4.2" ry="2.6" fill="#9A3412" className="lexi-mouth-talk" />
      ) : mood === 'thinking' ? (
        <path d="M51 64.5H59" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M49 63C52 67 58 67 61 63" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  );
}

interface ReplyBundle {
  text: string;
  actionLabel?: string;
  actionPath?: string;
  nextPrompts: QuickPrompt[];
}

function buildLexiReply(input: string, turnCount: number): ReplyBundle {
  const q = input.toLowerCase();

  if (q.includes('gracias') || q.includes('chao') || q.includes('adios') || q.includes('listo')) {
    return {
      text: pickVariant(
        [
          '¡Con muchísimo gusto! Si surge otra duda sobre leyes o trámites en Ecuador, aquí estaré con mi maletín listo para guiarte.',
          '¡Para eso estoy! Recuerda que esta plataforma es siempre gratuita y abierta. ¡Éxitos con tu gestión!',
          '¡Un placer ayudarte! Vuelve cuando necesites ubicar un artículo o revisar un caso guía.',
        ],
        turnCount
      ),
      nextPrompts: INITIAL_PROMPTS,
    };
  }

  if (q.includes('privacidad') || q.includes('transparencia') || q.includes('datos') || q.includes('lopdp')) {
    return {
      text: pickVariant(
        [
          'En /privacidad te contamos todo claro: no pedimos cédula ni datos sensibles (cumpliendo la LOPDP del Ecuador), el acceso es 100% gratuito y las normas citadas son de dominio público.',
          '¡Buena pregunta! La sección /privacidad explica cómo cuidamos tu información bajo minimización de datos y aclara que nuestra guía es informativa, sin reemplazar a un abogado en juicio.',
          'Puedes revisar /privacidad en cualquier momento para conocer nuestras reglas de transparencia, el uso de datos anónimos en consultas y dónde acudir si necesitas defensa gratuita (como la Defensoría Pública).',
        ],
        turnCount
      ),
      actionLabel: 'Ir a /privacidad',
      actionPath: '/privacidad',
      nextPrompts: FOLLOWUP_SETS.privacy,
    };
  }

  if (q.includes('norma') || q.includes('ley') || q.includes('articulo') || q.includes('rama') || q.includes('jerarquia')) {
    return {
      text: pickVariant(
        [
          'Tienes dos caminos geniales: en "Ramas y Jerarquía" ves las 15 ramas del derecho y la pirámide del Art. 425 de la Constitución; y en el "Explorador Normativo" buscas artículos por palabra clave (ej. salario, SRI, arriendo).',
          '¡Te muestro! Nuestro Explorador Normativo organiza desde la Constitución hasta ordenanzas municipales. Puedes filtrar por rama, nivel jerárquico o escribir palabras cotidianas en el buscador.',
          'Si quieres ver el panorama completo del sistema jurídico ecuatoriano, entra a "Ramas y Jerarquía" y haz clic en cualquier rama para saltar directo a sus artículos explicados en lenguaje simple.',
        ],
        turnCount
      ),
      actionLabel: 'Abrir Explorador Normativo',
      actionPath: '/normativa',
      nextPrompts: FOLLOWUP_SETS.norms,
    };
  }

  if (q.includes('caso') || q.includes('ejemplo') || q.includes('arriendo') || q.includes('sri') || q.includes('municipio')) {
    return {
      text: pickVariant(
        [
          'En "Casos Guía" reunimos situaciones reales del día a día en Ecuador —como reducción unilateral de sueldo, desalojo sin aviso, multas del SRI o patentes municipales— con pasos concretos para actuar.',
          '¿Prefieres ver un ejemplo práctico primero? Entra a "Casos Guía": cada tarjeta incluye la pregunta cotidiana, la respuesta directa, la base legal y una lista de pasos recomendados.',
          'Los Casos Guía son ideales si no sabes por dónde empezar. Ahí verás cómo se cruzan la Constitución, los códigos y los reglamentos en problemas reales.',
        ],
        turnCount
      ),
      actionLabel: 'Ver Casos Guía',
      actionPath: '/casos-guia',
      nextPrompts: FOLLOWUP_SETS.cases,
    };
  }

  if (q.includes('curaduria') || q.includes('admin') || q.includes('editar')) {
    return {
      text: pickVariant(
        [
          'El Panel de Curaduría (/curaduria) está pensado para docentes y curadores jurídicos autorizados que actualizan artículos, validan fuentes y revisan la bitácora de auditoría.',
          'En /curaduria se gestiona el catálogo normativo con control de roles y archivo seguro (soft delete). Si eres estudiante o ciudadano, puedes usar libremente todas las demás secciones sin iniciar sesión.',
        ],
        turnCount
      ),
      actionLabel: 'Ir a Curaduría',
      actionPath: '/curaduria',
      nextPrompts: FOLLOWUP_SETS.privacy,
    };
  }

  if (q.includes('consulta') || q.includes('pregunta') || q.includes('usar') || q.includes('empezar') || q.includes('hola') || q.includes('sueldo')) {
    return {
      text: pickVariant(
        [
          '¡Hola! Soy Lexi, tu zorra abogada guía. Para hacer una consulta ve al "Consultorio" (inicio), escribe tu situación con tus propias palabras —por ejemplo: "¿Puede mi jefe bajarme el sueldo?"— y te mostraré la rama, jerarquía y artículos aplicables.',
          '¡Qué gusto saludarte! Usar la plataforma es muy fácil: 1) Escribe tu duda en el Consultorio sin poner nombres reales ni cédula; 2) Revisa los artículos y pasos sugeridos; 3) Si quieres profundizar, explora las 15 ramas o los Casos Guía.',
          '¡Aquí estoy para orientarte! En el Consultorio puedes probar cualquiera de los botones de ejemplo con un clic o redactar tu caso cotidiano. En segundos cruzaré tu duda con la normativa ecuatoriana.',
        ],
        turnCount
      ),
      actionLabel: 'Ir al Consultorio',
      actionPath: '/',
      nextPrompts: FOLLOWUP_SETS.consult,
    };
  }

  return {
    text: pickVariant(
      [
        'Puedo guiarte por toda la plataforma: cómo redactar una duda en el Consultorio, dónde filtrar leyes en el Explorador Normativo, qué hay en Casos Guía o cómo protegemos tus datos en /privacidad. ¿Qué te gustaría explorar?',
        '¡Buena inquietud! Si buscas orientación sobre un caso personal, te recomiendo el Consultorio; si quieres estudiar la pirámide legal ecuatoriana, visita Ramas y Jerarquía. Usa los botones rápidos de abajo para ir directo.',
      ],
      turnCount
    ),
    actionLabel: 'Explorar Ramas y Jerarquía',
    actionPath: '/ramas',
    nextPrompts: INITIAL_PROMPTS,
  };
}

export function LawyerFoxChatbot() {
  const [open, setOpen] = useState(false);
  const [mood, setMood] = useState<LexiMood>('idle');
  const [input, setInput] = useState('');
  const [turnCount, setTurnCount] = useState(0);
  const [prompts, setPrompts] = useState<QuickPrompt[]>(INITIAL_PROMPTS);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'lexi',
      text: '¡Hola! Soy Lexi, tu zorra abogada guía. Te ayudo a moverte por la plataforma, hacer consultas en lenguaje simple, explorar leyes del Ecuador o revisar /privacidad. ¿Qué quieres hacer hoy?',
    },
  ]);

  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, mood]);

  const sendQuery = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    const nextTurn = turnCount + 1;
    setTurnCount(nextTurn);

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text },
    ]);
    setInput('');
    setMood('thinking');

    setTimeout(() => {
      const reply = buildLexiReply(text, nextTurn);
      setMessages((prev) => [
        ...prev,
        {
          id: `l-${Date.now()}`,
          sender: 'lexi',
          text: reply.text,
          actionLabel: reply.actionLabel,
          actionPath: reply.actionPath,
        },
      ]);
      setPrompts(reply.nextPrompts);
      setMood('answering');
      setTimeout(() => setMood('idle'), 2000);
    }, 360);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  const statusText =
    mood === 'thinking'
      ? 'Analizando tu guía...'
      : mood === 'answering'
        ? 'Respondiendo con gusto'
        : mood === 'greeting'
          ? '¡Hola! Lista para ayudarte'
          : 'Guía jurídica amigable';

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {open && (
        <section
          aria-label="Asistente guía Lexi Zorra Abogada"
          className="animate-fade-up mb-3 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-2xl"
        >
          {/* Cabecera vibrante de Lexi */}
          <div className="flex items-center justify-between bg-gradient-to-r from-indigo-900 via-indigo-700 to-teal-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div
                className={`shrink-0 rounded-full transition-shadow duration-300 ${
                  mood === 'answering' ? 'lexi-glow' : ''
                }`}
              >
                <LexiAvatar mood={mood} size={46} />
              </div>
              <div>
                <h2 className="font-sans text-sm font-bold leading-tight">
                  Lexi · Zorra Abogada
                </h2>
                <p className="text-[11px] text-indigo-100">{statusText}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar asistente Lexi"
              className="rounded-full p-1.5 text-indigo-100 transition-colors hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Historial de conversación */}
          <div
            ref={scrollRef}
            className="max-h-72 space-y-3 overflow-y-auto bg-gradient-to-b from-slate-50 to-indigo-50/30 p-3.5 text-xs"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`animate-fade-up flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-sm ${
                    msg.sender === 'user'
                      ? 'rounded-br-sm bg-gradient-to-r from-indigo-700 to-indigo-600 text-white'
                      : 'rounded-bl-sm border border-indigo-100 bg-white text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.actionPath && msg.actionLabel && (
                  <button
                    type="button"
                    onClick={() => {
                      navigate(msg.actionPath!);
                      setOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-800 transition-all hover:bg-teal-100 active:scale-95"
                  >
                    {msg.actionLabel} <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}

            {mood === 'thinking' && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-900">
                <Sparkles className="h-3.5 w-3.5 animate-spin text-amber-600" />
                Lexi está pensando la mejor ruta...
              </div>
            )}
          </div>

          {/* Botones de preguntas rápidas rotativas */}
          <div className="border-t border-slate-200 bg-white px-3 py-2">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              Sugerencias rápidas:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {prompts.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => sendQuery(item.query)}
                  className="rounded-full border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-[11px] font-medium text-indigo-900 transition-all hover:-translate-y-0.5 hover:bg-indigo-100 active:scale-95"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Entrada de texto */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregúntale a Lexi cómo usar la web..."
              aria-label="Escribe tu pregunta para Lexi"
              className="flex-1 rounded-full border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-xs text-slate-900 transition-colors focus:border-primary focus:bg-white"
            />
            <button
              type="submit"
              aria-label="Enviar mensaje a Lexi"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-indigo-700 to-teal-600 text-white shadow-sm transition-transform hover:scale-105 active:scale-95"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </section>
      )}

      {/* Botón flotante expresivo */}
      <button
        type="button"
        onMouseEnter={() => {
          if (!open && mood === 'idle') setMood('greeting');
        }}
        onMouseLeave={() => {
          if (!open && mood === 'greeting') setMood('idle');
        }}
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);
          setMood(nextOpen ? 'greeting' : 'idle');
          if (nextOpen) {
            setTimeout(() => setMood('idle'), 1600);
          }
        }}
        aria-label={open ? 'Ocultar guía de Lexi' : 'Abrir guía de Lexi'}
        aria-expanded={open}
        className={`lexi-float group flex items-center gap-2.5 rounded-full border-2 border-orange-300 bg-white py-1.5 pl-1.5 pr-4 shadow-xl transition-all duration-200 hover:-translate-y-1 hover:border-orange-400 active:scale-95 ${
          mood === 'answering' ? 'lexi-glow' : ''
        }`}
      >
        <LexiAvatar mood={open ? 'greeting' : mood} size={46} />
        <div className="text-left">
          <span className="block text-xs font-bold text-slate-900">¡Hola! Soy Lexi</span>
          <span className="flex items-center gap-1 text-[11px] font-semibold text-secondary">
            <MessageCircle className="h-3 w-3" aria-hidden="true" />
            Zorra Abogada Guía
          </span>
        </div>
      </button>
    </div>
  );
}
