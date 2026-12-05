import { useState } from 'react';
import { CircleHelp, Home, MessageSquare, Send } from 'lucide-react';
import './_group.css';
import './AvatarConversation.css';

const portrait = '/__mockup/images/wiseai/valentina-3d.jpg';
const blinkPortrait = '/__mockup/images/wiseai/valentina-3d-blink.jpg';
const savedAnswer =
  'Abre Cotizaciones y selecciona Nueva cotización. Completa los datos de la operación, revisa el resumen y usa Compartir para enviar el enlace al cliente.';

type Turn = { question: string; answer: string | null };

export function AvatarConversation() {
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<Turn[]>([
    { question: '¿Cómo creo y comparto una cotización?', answer: savedAnswer },
  ]);
  const [activeTab, setActiveTab] = useState('mensajes');

  function sendQuestion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question) return;
    const isQuoteQuestion = /cotiz|presupuesto|quote/i.test(question);
    setTurns((current) => [...current, { question, answer: isQuoteQuestion ? savedAnswer : null }]);
    setDraft('');
  }

  return (
    <main className="wc-avatar-stage">
      <div className="wc-avatar-stage__caption" aria-hidden="true">
        <span>WISEAI</span>
        <i />
        <span>OPERACIONES CONECTADAS</span>
      </div>
      <section className="wc-avatar" aria-label="Conversación con Valentina de WiseAI">
        <header className="wc-avatar__header">
          <div className="wc-avatar__brand">
            <img className="wc-avatar__mark" src="/__mockup/images/wiseai/wiseai-logo-mark.png" alt="" aria-hidden="true" />
            <span className="wc-avatar__brand-copy">
              <strong>WISEAI</strong>
              <small>LOGÍSTICA · OPERACIONES</small>
            </span>
          </div>
          <div className="wc-avatar__availability"><i /> EN LÍNEA</div>
          <div className="wc-avatar__title">
            <span>ASISTENCIA DE EQUIPO</span>
            <h1>Conversación operativa</h1>
            <p>Guías claras. Respuestas aprobadas.</p>
          </div>
          <div className="wc-avatar__portrait" aria-label="Valentina, asistente de operaciones">
            <img src={portrait} alt="Valentina, asistente de operaciones" />
            <img className="wc-avatar__blink" src={blinkPortrait} alt="" aria-hidden="true" />
            <span className="wc-avatar__portrait-ring" />
          </div>
          <span className="wc-avatar__header-index">01 / 03</span>
        </header>

        <div className="wc-avatar__body">
          <div className="wc-avatar__intro">
            <span className="wc-avatar__eyebrow">MENSAJES CON VALENTINA</span>
            <h2>¿Qué necesitas<br />resolver hoy?</h2>
            <p>Consulta la biblioteca operativa de tu equipo.</p>
          </div>

          <div className="wc-avatar__agent">
            <div className="wc-avatar__mini-portrait">
              <img src={portrait} alt="" />
              <img className="wc-avatar__blink" src={blinkPortrait} alt="" />
            </div>
            <div className="wc-avatar__agent-copy">
              <strong>Valentina <span>·</span> WiseAI</strong>
              <small>Guías operativas guardadas</small>
            </div>
            <span className="wc-avatar__verified">APROBADO</span>
          </div>

          <div className="wc-avatar__thread" aria-live="polite">
            {turns.map((turn, index) => (
              <div className="wc-avatar__turn" key={`${turn.question}-${index}`}>
                <div className="wc-avatar__question">{turn.question}</div>
                {turn.answer ? (
                  <article className="wc-avatar__answer">
                    <div className="wc-avatar__answer-label">
                      <span>GUÍA GUARDADA</span><span>COTIZACIONES</span>
                    </div>
                    <p>{turn.answer}</p>
                    <small>Contenido preparado por tu equipo</small>
                  </article>
                ) : (
                  <article className="wc-avatar__not-found">
                    <strong>No encontré una guía coincidente.</strong>
                    <p>Esta conversación responde con contenido guardado por tu equipo; no genera respuestas nuevas con IA.</p>
                  </article>
                )}
              </div>
            ))}
          </div>

          <form className="wc-avatar__composer" onSubmit={sendQuestion}>
            <label className="wc-avatar__sr-only" htmlFor="wiseai-question">Escribe tu consulta logística</label>
            <input
              id="wiseai-question"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Escribe tu consulta logística…"
            />
            <button type="submit" aria-label="Enviar consulta" disabled={!draft.trim()}>
              <Send size={15} />
            </button>
            <small>Respuestas de la biblioteca WiseAI</small>
          </form>
        </div>

        <nav className="wc-avatar__nav" aria-label="Secciones de WiseAI">
          {[
            { id: 'inicio', label: 'INICIO', Icon: Home },
            { id: 'mensajes', label: 'MENSAJES', Icon: MessageSquare },
            { id: 'soporte', label: 'SOPORTE', Icon: CircleHelp },
          ].map(({ id, label, Icon }) => (
            <button
              type="button"
              key={id}
              className={activeTab === id ? 'is-active' : ''}
              onClick={() => setActiveTab(id)}
              aria-current={activeTab === id ? 'page' : undefined}
            >
              <Icon size={16} strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </section>
    </main>
  );
}
