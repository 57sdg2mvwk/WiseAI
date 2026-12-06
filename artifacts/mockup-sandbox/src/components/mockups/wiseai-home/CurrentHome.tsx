import { ArrowRight, CircleHelp, Home, MessageSquare, Search, X } from 'lucide-react';
import './_group.css';
import './CurrentHome.css';

const logo = '/__mockup/images/wiseai/wiseai-logo-mark.png';
const portrait = '/__mockup/images/wiseai/valentina-3d.jpg';
const blinkPortrait = '/__mockup/images/wiseai/valentina-3d-blink.jpg';
const featured = [
  '¿Cómo creo y comparto una cotización?',
  '¿Cómo convierto una cotización aprobada en operación?',
  '¿Dónde reviso el estado de una cotización?',
];
const allQuestions = [
  ...featured,
  '¿Qué documentos debo preparar para una operación?',
  '¿Dónde consulto el seguimiento de un embarque?',
  '¿Cómo encuentro un documento de mi operación?',
];

export function CurrentHome() {
  return (
    <main className="wh-current">
      <section className="wh-current__widget" aria-label="Centro de operaciones WiseAI">
        <header className="wh-current__header">
          <div className="wh-current__brand">
            <img src={logo} alt="" aria-hidden="true" />
            <div><strong>WISEAI</strong><small>LOGÍSTICA · OPERACIONES</small></div>
          </div>
          <div className="wh-current__header-actions">
            <i />
            <span className="wh-current__portrait"><img src={portrait} alt="" /><img src={blinkPortrait} alt="" /></span>
            <button aria-label="Cerrar"><X size={16} /></button>
          </div>
          <div className="wh-current__headline">
            <h1>Centro de operaciones</h1>
            <p>Asistencia práctica para tu operación.</p>
          </div>
        </header>

        <div className="wh-current__scroll">
          <div className="wh-current__intro">
            <span>ASISTENCIA LOGÍSTICA</span>
            <h2>¿Qué necesitas resolver?</h2>
            <p>Guías operativas guardadas, listas para tu equipo.</p>
          </div>
          <article className="wh-current__welcome">
            <div>
              <span>ASISTENTE WISEAI</span>
              <h2>Valentina te orienta.</h2>
              <p>Apoyo para cotizaciones, aduanas, embarques y documentos.</p>
            </div>
            <img src={portrait} alt="" />
          </article>
          <article className="wh-current__quick">
            <div className="wh-current__quick-title"><strong>Accesos operativos</strong><small>Guías destacadas</small></div>
            {featured.map((question) => (
              <div className="wh-current__question" key={question}>
                <span><small>COTIZACIONES</small>{question}</span>
                <ArrowRight size={14} />
              </div>
            ))}
          </article>
          <div className="wh-current__library-title"><strong>Explora guías operativas</strong><small>Busca por tema o proceso</small></div>
          <div className="wh-current__search"><Search size={15} /><span>Buscar guía por tema u operación...</span></div>
          <div className="wh-current__filters">
            {['Todas', 'Aduana', 'Cotizaciones', 'Documentos', 'Embarques'].map((item, index) => <span className={index === 0 ? 'active' : ''} key={item}>{item}</span>)}
          </div>
          {allQuestions.map((question, index) => (
            <div className="wh-current__guide" key={question}>
              <small>{index < 3 ? 'COTIZACIONES' : ['ADUANA', 'EMBARQUES', 'DOCUMENTOS'][index - 3]}</small>
              <span>{question}</span>
              <ArrowRight size={13} />
            </div>
          ))}
        </div>

        <nav className="wh-current__nav" aria-label="Secciones del asistente">
          <span className="active"><Home /><small>INICIO</small></span>
          <span><MessageSquare /><small>MENSAJES</small></span>
          <span><CircleHelp /><small>SOPORTE</small></span>
        </nav>
      </section>
    </main>
  );
}
