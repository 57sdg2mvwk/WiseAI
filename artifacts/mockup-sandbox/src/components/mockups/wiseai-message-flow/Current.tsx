import { useEffect, useRef } from 'react';
import { BellRing, CircleHelp, Home, MessageSquare, Send, X } from 'lucide-react';
import './_group.css';
import './Current.css';

const portrait = '/__mockup/images/wiseai/stephanie-portrait-premium.jpg';
const savedTurns = [
  {
    question: '¿Cómo creo y comparto una cotización?',
    category: 'Cotizaciones',
    answer: 'Abre Cotizaciones, selecciona Nueva cotización y completa los datos. Revisa el resumen y elige Compartir para enviar el enlace al cliente.',
  },
];

function AssistantPortrait({ className = '' }: { className?: string }) {
  return (
    <span className={`valentina-portrait ${className}`} aria-hidden="true">
      <img className="valentina-portrait__open" src={portrait} alt="" />
    </span>
  );
}

export function Current() {
  const historyRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const history = historyRef.current;
      history?.scrollTo({ top: history.scrollHeight, behavior: 'smooth' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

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
              <AssistantPortrait className="meta-portrait" />
              <div><strong>Stephanie · Ejecutiva IA</strong><span>Biblioteca operativa · Respuestas en texto</span></div>
              <span className="conversation-status"><i /> IA DISPONIBLE</span>
            </div>
            <div className="message-notice" role="status" aria-live="polite">
              <span className="message-notice-icon"><BellRing size={15} aria-hidden="true" /></span>
              <span className="message-notice-copy"><strong>Nueva respuesta de Stephanie</strong><small>Cotizaciones · Ahora</small></span>
              <button type="button">Leído</button>
            </div>
            <div ref={historyRef} className="conversation-history" aria-live="polite">
              {savedTurns.map((turn) => (
                <div className="chat-turn" key={turn.question}>
                  <div className="question-bubble">{turn.question}</div>
                  <div className="assistant-response">
                    <AssistantPortrait className="assistant-response-avatar" />
                    <article className="message-bubble">
                      <span className="bubble-label">{turn.category} · Guía guardada</span>
                      <p>{turn.answer}</p>
                    </article>
                  </div>
                </div>
              ))}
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
