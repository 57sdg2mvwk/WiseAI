import { X } from 'lucide-react';
import './_group.css';
import './HeaderProfessional.css';
import './TeamInitials.css';

const logo = '/__mockup/images/wiseai/wiseai-logo-mark.png';

export function TeamInitials() {
  return (
    <main className="wh-pro-stage">
      <section className="wh-pro-widget" aria-label="Encabezado de WiseAI con iniciales del equipo">
        <header className="wh-pro-topbar">
          <div className="wh-pro-topline">
            <div className="wh-pro-brand-lockup">
              <img className="wh-pro-logo" src={logo} alt="" aria-hidden="true" />
              <div><strong>WISEAI</strong><small>LOGÍSTICA · OPERACIONES</small></div>
            </div>
            <div className="wh-pro-actions">
              <div className="wh-pro-team" role="group" aria-label="Equipo operativo: César, Edgard y Stephanie">
                <span className="wh-pro-team__initial wh-pro-team__initial--cesar" title="César" aria-hidden="true">C</span>
                <span className="wh-pro-team__initial wh-pro-team__initial--edgard" title="Edgard" aria-hidden="true">E</span>
                <span className="wh-pro-team__initial wh-pro-team__initial--stephanie" title="Stephanie" aria-hidden="true">S</span>
              </div>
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
