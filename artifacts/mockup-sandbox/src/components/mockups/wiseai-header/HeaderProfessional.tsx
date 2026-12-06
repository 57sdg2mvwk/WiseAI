import { X } from 'lucide-react';
import './_group.css';
import './HeaderProfessional.css';

const logo = '/__mockup/images/wiseai/wiseai-logo-mark.png';
const portrait = '/__mockup/images/wiseai/valentina-3d.jpg';
const blinkPortrait = '/__mockup/images/wiseai/valentina-3d-blink.jpg';

function Portrait() {
  return (
    <span className="wh-pro-avatar" role="img" aria-label="Retrato de Stephanie">
      <img src={portrait} alt="" />
      <img className="wh-pro-blink" src={blinkPortrait} alt="" />
    </span>
  );
}

export function HeaderProfessional() {
  return (
    <main className="wh-pro-stage">
      <section className="wh-pro-widget" aria-label="Encabezado profesional de WiseAI">
        <header className="wh-pro-topbar">
          <div className="wh-pro-topline">
            <div className="wh-pro-brand-lockup">
              <img className="wh-pro-logo" src={logo} alt="" />
              <div><strong>WISEAI</strong><small>LOGÍSTICA · OPERACIONES</small></div>
            </div>
            <div className="wh-pro-actions">
              <span className="wh-pro-online" aria-label="Asistente disponible" />
              <Portrait />
              <button type="button" className="wh-pro-close" aria-label="Minimizar asistente"><X size={18} /></button>
            </div>
          </div>
          <div className="wh-pro-intro">
            <span className="wh-pro-greeting">¡HOLA!</span>
            <h1>¿Cómo podemos ayudarte?</h1>
            <p>Guías y orientación para tu operación logística.</p>
          </div>
        </header>
        <div className="wh-pro-body">
          <span>ASISTENCIA PARA TU OPERACIÓN</span>
          <h2>¿Qué necesitas resolver?</h2>
          <p>Encuentra una guía operativa para avanzar.</p>
          <div className="wh-pro-placeholder">Explorar guías por proceso <span>→</span></div>
        </div>
      </section>
    </main>
  );
}
