import { X } from 'lucide-react';
import './_group.css';
import './HeaderCurrent.css';

const logo = '/__mockup/images/wiseai/wiseai-logo-mark.png';
const portrait = '/__mockup/images/wiseai/valentina-3d.jpg';
const blinkPortrait = '/__mockup/images/wiseai/valentina-3d-blink.jpg';

function Portrait() {
  return (
    <span className="wh-current-avatar" role="img" aria-label="Retrato de Stephanie">
      <img src={portrait} alt="" />
      <img className="wh-current-blink" src={blinkPortrait} alt="" />
    </span>
  );
}

export function HeaderCurrent() {
  return (
    <main className="wh-current-stage">
      <section className="wh-current-widget" aria-label="Encabezado actual de WiseAI">
        <header className="wh-current-topbar">
          <div className="wh-current-brand">
            <div className="wh-current-brand-lockup">
              <img className="wh-current-logo" src={logo} alt="" />
              <div><strong>WISEAI</strong><small>LOGÍSTICA · OPERACIONES</small></div>
            </div>
            <div className="wh-current-intro"><h1>Centro de operaciones</h1></div>
          </div>
          <div className="wh-current-actions">
            <span className="wh-current-online" aria-label="Asistente disponible" />
            <Portrait />
            <button type="button" className="wh-current-close" aria-label="Minimizar asistente"><X size={18} /></button>
          </div>
        </header>
        <div className="wh-current-body">
          <span>ASISTENCIA PARA TU OPERACIÓN</span>
          <h2>¿Qué necesitas resolver?</h2>
          <p>Encuentra orientación por proceso logístico.</p>
          <div className="wh-current-placeholder">Guías operativas para tu equipo</div>
        </div>
      </section>
    </main>
  );
}
