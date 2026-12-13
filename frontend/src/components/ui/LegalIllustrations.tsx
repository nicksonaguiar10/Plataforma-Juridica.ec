export function ConsultorioHeroIllustration() {
  return (
    <svg
      viewBox="0 0 280 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full max-w-[260px] select-none"
      aria-hidden="true"
    >
      {/* Fondo orgánico cálido */}
      <circle cx="145" cy="105" r="88" fill="#EFF6FF" />
      <circle cx="210" cy="52" r="24" fill="#FEF3C7" />
      <circle cx="62" cy="158" r="18" fill="#CCFBF1" />

      {/* Libro abierto de leyes */}
      <path
        d="M52 146C52 138 58 132 66 132H134V176H66C58 176 52 170 52 162V146Z"
        fill="#FFFFFF"
        stroke="#1E40AF"
        strokeWidth="2.5"
      />
      <path
        d="M228 146C228 138 222 132 214 132H146V176H214C222 176 228 170 228 162V146Z"
        fill="#FFFFFF"
        stroke="#1E40AF"
        strokeWidth="2.5"
      />
      <rect x="134" y="130" width="12" height="48" rx="4" fill="#D97706" />
      <line x1="72" y1="146" x2="120" y2="146" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
      <line x1="72" y1="158" x2="112" y2="158" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
      <line x1="160" y1="146" x2="208" y2="146" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
      <line x1="160" y1="158" x2="196" y2="158" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />

      {/* Balanza de la justicia */}
      <line x1="140" y1="36" x2="140" y2="124" stroke="#1E40AF" strokeWidth="4" strokeLinecap="round" />
      <line x1="84" y1="58" x2="196" y2="58" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
      <circle cx="140" cy="36" r="7" fill="#D97706" />

      {/* Platillo izquierdo */}
      <path d="M84 58L66 96H102L84 58Z" stroke="#64748B" strokeWidth="2" />
      <path d="M62 96C62 105 72 112 84 112C96 112 106 105 106 96H62Z" fill="#0D9488" />

      {/* Platillo derecho */}
      <path d="M196 58L178 96H214L196 58Z" stroke="#64748B" strokeWidth="2" />
      <path d="M174 96C174 105 184 112 196 112C208 112 218 105 218 96H174Z" fill="#1E40AF" />

      {/* Burbuja de consulta ciudadana */}
      <rect x="176" y="22" width="66" height="30" rx="10" fill="#0D9488" />
      <circle cx="195" cy="37" r="3" fill="#FFFFFF" />
      <circle cx="209" cy="37" r="3" fill="#FFFFFF" />
      <circle cx="223" cy="37" r="3" fill="#FFFFFF" />
    </svg>
  );
}

export function HierarchyPyramidIllustration() {
  return (
    <svg
      viewBox="0 0 220 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full max-w-[200px] select-none"
      aria-hidden="true"
    >
      <polygon points="110,12 138,38 82,38" fill="#D97706" />
      <polygon points="80,42 140,42 154,64 66,64" fill="#1E40AF" />
      <polygon points="64,68 156,68 170,90 50,90" fill="#2563EB" />
      <polygon points="48,94 172,94 186,116 34,116" fill="#0D9488" />
      <polygon points="32,120 188,120 202,142 18,142" fill="#475569" />
      <text x="110" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">
        CRE
      </text>
      <text x="110" y="57" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="600">
        Tratados
      </text>
      <text x="110" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="600">
        Leyes Orgánicas
      </text>
      <text x="110" y="109" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="600">
        Leyes / Reglamentos
      </text>
      <text x="110" y="135" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="600">
        Ordenanzas GAD
      </text>
    </svg>
  );
}
