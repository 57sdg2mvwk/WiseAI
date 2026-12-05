import './_group.css';
import { ArrowRight, CircleHelp, ClipboardList, Home, Search } from 'lucide-react';

const quickGuides = [
  { title: 'Crear y compartir una cotización', label: 'COTIZACIONES' },
  { title: 'Convertir una propuesta aprobada', label: 'COTIZACIONES' },
  { title: 'Preparar documentos de aduana', label: 'ADUANA' },
];

export function WiseAIEnterprise() {
  return (
    <div className="wise-preview enterprise-stage">
      <section className="enterprise-widget" aria-label="Asistente logístico de WiseAI">
        <header className="enterprise-top">
          <div className="enterprise-lockup">
            <span className="enterprise-mark">W</span>
            <span><span className="enterprise-brand">WISEAI</span><small className="enterprise-brand-sub">LOGÍSTICA · OPERACIONES</small></span>
          </div>
          <div className="enterprise-headline">
            <div><small>ASISTENCIA OPERATIVA</small><h1>Centro de operaciones</h1></div>
          </div>
          <div className="enterprise-status"><i /> Guías guardadas · Disponible</div>
        </header>
        <div className="enterprise-scroll">
          <div className="enterprise-overview">
            <div><span className="current-eyebrow">ASISTENTE WISEAI</span><h2>¿Qué necesitas resolver?</h2><p>Guías prácticas para mover tu operación con claridad.</p></div>
            <span className="enterprise-day">HOY · OPERACIÓN</span>
          </div>
          <article className="enterprise-assistant">
            <div className="enterprise-assistant-copy">
              <span className="current-eyebrow">TU ASISTENTE OPERATIVA</span>
              <h3>Valentina te orienta.</h3>
              <p>Apoyo para cotizaciones, aduanas, embarques y documentos.</p>
              <button className="enterprise-voice" type="button"><span aria-hidden="true">▶</span> Escuchar presentación</button>
            </div>
            <img src="/__mockup/images/wiseai/valentina-avatar-blonde.jpg" alt="Valentina, asistente operativa" />
          </article>
          <div className="enterprise-areas" aria-label="Áreas disponibles">
            <span>Cotizaciones</span><span>Aduana</span><span>Embarques</span>
          </div>
          <article className="enterprise-card">
            <div className="enterprise-card-heading"><h3>Accesos operativos</h3><span>GUÍAS DESTACADAS</span></div>
            {quickGuides.map((guide) => <div className="enterprise-link" key={guide.title}><span><i>{guide.label}</i><br />{guide.title}</span><ArrowRight size={14} /></div>)}
          </article>
          <div className="enterprise-search"><Search size={14} /><span>Buscar en guías de operación...</span></div>
        </div>
        <nav className="enterprise-nav" aria-label="Secciones del asistente">
          <span className="is-active"><Home />INICIO</span>
          <span><ClipboardList />GUÍAS</span>
          <span><CircleHelp />SOPORTE</span>
        </nav>
      </section>
    </div>
  );
}
