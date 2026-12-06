import { ArrowRight, CircleHelp, Home, MessageSquare, Search, ShieldCheck, X } from 'lucide-react';
import './_group.css';
import './SupportCurrent.css';

const logo = '/__mockup/images/wiseai/wiseai-logo-mark.png';
const portrait = '/__mockup/images/wiseai/valentina-3d.jpg';

const questions = [
  ['Cotizaciones', '¿Cómo creo y comparto una cotización?'],
  ['Cotizaciones', '¿Cómo convierto una cotización aprobada en operación?'],
  ['Cotizaciones', '¿Dónde reviso el estado de una cotización?'],
  ['Aduana', '¿Qué documentos debo preparar para una operación?'],
  ['Embarques', '¿Dónde consulto el seguimiento de un embarque?'],
  ['Documentos', '¿Cómo encuentro un documento de mi operación?'],
];

export function SupportCurrent() {
  return (
    <main className="ws-current">
      <section className="ws-widget" aria-label="Soporte logístico WiseAI">
        <header className="topbar">
          <div className="ws-header-copy">
            <div className="brand-lockup">
              <img className="brand-mark" src={logo} alt="" aria-hidden="true" />
              <div><div className="brand-name">WISEAI</div><span className="brand-context">Logística · Operaciones</span></div>
            </div>
            <div className="assistant-intro">
              <h1>Soporte logístico</h1>
              <p>Stephanie · Ejecutiva IA de WiseAI</p>
              <span className="ws-hours">César y Edgard · Lun–Vie, 09:00–18:00 · hora CDMX</span>
            </div>
          </div>
          <div className="header-actions">
            <span className="online-dot" aria-hidden="true" />
            <span className="ws-avatar"><img src={portrait} alt="" /></span>
            <button type="button" className="widget-close" aria-label="Cerrar asistente"><X size={18} /></button>
          </div>
        </header>

        <section className="main-area ws-main">
          <div className="section-heading">
            <div><span className="eyebrow">Soporte de operaciones</span><h2>Guías para tu operación</h2><p>Procedimientos reutilizables para procesos frecuentes.</p></div>
          </div>
          <label className="search-box">
            <Search size={17} aria-hidden="true" />
            <input placeholder="Buscar guía por tema u operación..." aria-label="Buscar guías operativas" />
          </label>
          <div className="category-bar" role="group" aria-label="Filtrar por categoría">
            {['Todas', 'Aduana', 'Cotizaciones', 'Documentos', 'Embarques'].map((category, index) => (
              <button type="button" className={`category-chip ${index === 0 ? 'active' : ''}`} key={category}>{category}</button>
            ))}
          </div>
          <div className="library-head">
            <h3 className="subhead">Biblioteca operativa</h3>
            <span className="reply-count">6 respuestas</span>
          </div>
          <div className="reply-grid">
            {questions.map(([category, question]) => (
              <button type="button" className="reply-card" key={question}>
                <span className="reply-category">{category}</span>
                <span className="reply-question">{question}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="help-note"><strong>Información preparada por el equipo.</strong> Cada respuesta proviene de una guía guardada; las consultas que no coinciden muestran un aviso sin generar contenido nuevo con IA.</div>
          <p className="accessibility-note"><ShieldCheck size={13} />Puedes navegar los filtros y preguntas con el teclado. Los estados de carga y error se anuncian a lectores de pantalla.</p>
        </section>

        <nav className="bottom-nav" aria-label="Secciones del asistente WiseAI">
          <button type="button" className="nav-button"><Home /><span>INICIO</span></button>
          <button type="button" className="nav-button"><MessageSquare /><span>MENSAJES</span></button>
          <button type="button" className="nav-button active"><CircleHelp /><span>SOPORTE</span></button>
        </nav>
      </section>
    </main>
  );
}
