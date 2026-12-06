import { CircleHelp, Home, MessageSquare, Send, X } from 'lucide-react';
import './_group.css';
import './Current.css';
import './MessageFlow.css';

const portrait = '/__mockup/images/wiseai/stephanie-portrait-premium.jpg';

export function MessageFlow() {
  return (
    <main className="app-shell">
      <section className="livechat" aria-label="Asistente de operaciones WiseAI">
        <header className="topbar">
          <div className="topbar-topline">
            <div className="brand-lockup">
              <img className="brand-mark" src="/__mockup/images/wiseai/wiseai-logo-mark.png" alt="" aria-hidden="true" />
              <div><div className="brand-name">WISEAI</div><span className="brand-context">Logística · Operaciones</span></div>
            </div>
            <div className="header-actions">
              <div className="team-initials" role="group" aria-label="Equipo operativo: César, Edgard y Stephanie">
                <span className="team-initial team-initial--cesar" aria-hidden="true">C</span>
                <span className="team-initial team-initial--edgard" aria-hidden="true">E</span>
                <span className="team-initial team-initial--stephanie" aria-hidden="true">S</span>
              </div>
              <button type="button" className="widget-close" aria-label="Minimizar asistente"><X size={18} aria-hidden="true" /></button>
            </div>
          </div>
          <div className="assistant-intro">
            <span className="header-greeting">MENSAJES</span>
            <h1>Conversación operativa</h1>
            <p>Consulta respuestas operativas guardadas.</p>
          </div>
        </header>

        <section className="main-area" aria-live="polite">
          <div className="message-layout">
            <div className="section-heading">
              <div><span className="eyebrow">Mensajes con Stephanie</span><h2>¿Qué necesitas resolver?</h2><p>Respuestas operativas guardadas por tu equipo.</p></div>
            </div>
            <div className="conversation-meta">
              <span className="meta-status-mark" aria-hidden="true">S</span>
              <div><strong>Stephanie · Ejecutiva IA</strong><span>Consulta guías guardadas por tu equipo</span></div>
              <span className="conversation-status"><i /> GUÍAS DISPONIBLES</span>
            </div>
            <div className="conversation-history" aria-live="polite">
              <div className="chat-turn">
                <div className="question-bubble">¿Cómo comparto una cotización aprobada?</div>
                <div className="assistant-response">
                  <span className="valentina-portrait assistant-response-avatar" aria-hidden="true"><img className="valentina-portrait__open" src={portrait} alt="" /></span>
                  <article className="message-bubble">
                    <span className="bubble-label">Cotizaciones · Guía guardada</span>
                    <p>Abre la cotización aprobada y selecciona Compartir para enviar el enlace al cliente.</p>
                  </article>
                </div>
              </div>
              <div className="chat-turn message-turn--latest">
                <div className="question-bubble">¿Qué documentos necesito para aduana?</div>
                <div className="assistant-response">
                  <span className="valentina-portrait assistant-response-avatar" aria-hidden="true"><img className="valentina-portrait__open" src={portrait} alt="" /></span>
                  <article className="message-bubble chat-pending" role="status" aria-label="Stephanie está revisando las guías guardadas">
                    <div className="chat-pending-heading">
                      <span>Stephanie está revisando las guías guardadas</span>
                      <span className="chat-pending-dots" aria-hidden="true"><i /><i /><i /></span>
                    </div>
                    <div className="pending-context">Buscando una respuesta en la biblioteca operativa</div>
                    <div className="chat-pending-skeleton" aria-hidden="true"><i /><i /><i /></div>
                  </article>
                </div>
              </div>
            </div>
            <form className="chat-composer" onSubmit={(event) => event.preventDefault()}>
              <input placeholder="Escribe tu consulta logística…" aria-label="Escribe tu consulta logística" />
              <button type="submit" aria-label="Enviar consulta"><Send size={16} aria-hidden="true" /></button>
              <span className="chat-composer-note">Respuestas de la biblioteca WiseAI</span>
            </form>
          </div>
        </section>

        <nav className="bottom-nav" aria-label="Secciones del asistente WiseAI">
          <button type="button" className="nav-button"><Home aria-hidden="true" /><span>INICIO</span></button>
          <button type="button" className="nav-button active" aria-current="page"><MessageSquare aria-hidden="true" /><span>MENSAJES</span></button>
          <button type="button" className="nav-button"><CircleHelp aria-hidden="true" /><span>SOPORTE</span></button>
        </nav>
      </section>
    </main>
  );
}
