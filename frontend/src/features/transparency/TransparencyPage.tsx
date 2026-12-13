import { Lock, Scale, ShieldAlert } from 'lucide-react';
import { TransparencyNotice } from '../../components/ui/TransparencyNotice';

export function TransparencyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Transparencia, Privacidad y Dominio Público
        </h1>
        <p className="mt-2 text-sm text-ink-muted sm:text-base">
          Principios de acceso libre, tratamiento responsable de datos personales y alcance jurídico
          de LexLibre Ecuador.
        </p>
      </header>

      <TransparencyNotice />

      <section className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-surface p-5">
          <div className="flex items-center gap-2 text-primary">
            <Scale className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Carácter público de las normas</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Las leyes, códigos, reglamentos y ordenanzas vigentes de la República del Ecuador son
            instrumentos de interés público. Esta plataforma organiza su consulta gratuita para
            fortalecer la educación cívica y el acceso ciudadano a la justicia, sin barreras de pago.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-surface p-5">
          <div className="flex items-center gap-2 text-primary">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">
              Protección de datos (LOPDP Ecuador)
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Aplicamos minimización de datos conforme a la Ley Orgánica de Protección de Datos
            Personales del Ecuador. Las consultas ciudadanas no solicitan cédula, teléfono,
            domicilio ni correo electrónico. Se recomienda redactar dudas sin nombres reales.
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-surface p-6">
        <div className="flex items-center gap-2 text-secondary">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900">Alcance y límites de la orientación</h2>
        </div>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm text-slate-700">
          <li>
            La información mostrada orienta sobre ramas del derecho, jerarquía normativa y
            artículos referenciales, pero cada caso concreto requiere revisar pruebas y plazos.
          </li>
          <li>
            Esta plataforma no genera escritos judiciales automáticos ni representa patrocinio legal.
          </li>
          <li>
            Si necesitas defensa técnica gratuita en Ecuador, puedes acudir a la{' '}
            <strong>Defensoría Pública</strong> o a los{' '}
            <strong>Consultorios Jurídicos Gratuitos</strong> de las facultades de Derecho
            acreditadas.
          </li>
        </ul>
      </section>
    </div>
  );
}
