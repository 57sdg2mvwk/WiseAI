import { CircleHelp, Home, MessageSquare, Send, X } from 'lucide-react';
import './_group.css';
import './Current.css';

const avatar = '/__mockup/images/wiseai/valentina-current.jpg';

export function Current() {
  return (
    <main className="wc-current">
      <section className="wc-current__widget" aria-label="Asistente de operaciones WiseAI">
        <header className="wc-current__topbar">
          <div className="wc-current__brand">
            <img className="wc-current__mark" src="/__mockup/images/wiseai/wiseai-logo-mark.png" alt="" aria-hidden="true" />
            <span><strong>WISEAI</strong><small>LOGÍSTICA · OPERACIONES</small></span>
          </div>
          <div className="wc-current__actions">
            <span className="wc-current__online" />
            <img src={avatar} alt="" />
            <button aria-label="Cerrar asistente"><X size={18} /></button>
          </div>
          <div className="wc-current__heading">
            <h1>Conversación operativa</h1>
            <p>Guías guardadas para tu equipo.</p>
          </div>
        </header>

        <div className="wc-current__content">
          <div className="wc-current__intro">
            <span>MENSAJES CON VALENTINA</span>
            <h2>¿Qué necesitas resolver?</h2>
            <p>Consulta guías guardadas; no se genera una respuesta nueva con IA en cada mensaje.</p>
          </div>
          <div className="wc-current__agent">
            <img src={avatar} alt="" />
            <div><strong>Valentina · WiseAI</strong><span>Guías operativas · Respuestas guardadas</span></div>
            <small><i /> DISPONIBLE</small>
          </div>
          <div className="wc-current__thread">
            <div className="wc-current__question">¿Cómo creo y comparto una cotización?</div>
            <article className="wc-current__answer">
              <small>COTIZACIONES · GUÍA GUARDADA</small>
              <p>Abre Cotizaciones y selecciona Nueva cotización. Completa los datos de la operación, revisa el resumen y usa Compartir para enviar el enlace al cliente.</p>
            </article>
          </div>
          <form className="wc-current__composer">
            <span>Escribe tu consulta logística…</span>
            <button aria-label="Enviar consulta"><Send size={16} /></button>
            <small>Respuestas de la biblioteca WiseAI</small>
          </form>
        </div>
        <nav className="wc-current__nav">
          <span><Home /><small>INICIO</small></span>
          <span className="active"><MessageSquare /><small>MENSAJES</small></span>
          <span><CircleHelp /><small>SOPORTE</small></span>
        </nav>
      </section>
    </main>
  );
}

