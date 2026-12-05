import './_group.css';
import { ArrowRight, CircleHelp, Home, MessageSquare } from 'lucide-react';

const questions = [
  '¿Cómo creo y comparto una cotización?',
  '¿Cómo convierto una cotización aprobada en operación?',
  '¿Dónde reviso el estado de una cotización?',
];

export function Current() {
  return (
    <div className="wise-preview current-stage">
      <section className="current-widget" aria-label="Vista actual de WiseAI">
        <header className="current-top">
          <div className="current-brand">
            <span className="current-mark">W</span>
            <span><span className="current-brand-name">WISEAI <span>LIVECHAT</span></span><small className="current-brand-sub">Centro de operaciones</small></span>
          </div>
          <div className="current-topline">
            <h1>¿Cómo podemos ayudarte?</h1>
            <img className="current-person" src="/__mockup/images/wiseai/valentina-avatar.jpg" alt="" />
          </div>
          <p>Información práctica para tu operación logística.</p>
        </header>
        <div className="current-scroll">
          <span className="current-eyebrow">Asistencia operativa</span>
          <h2 className="current-heading">Hola, ¿qué necesitas resolver?</h2>
          <p className="current-copy">Elige una guía guardada. Sin respuestas improvisadas.</p>
          <article className="current-welcome">
            <span className="current-eyebrow">Tu apoyo en operaciones</span>
            <h2>Con gusto te ayudo.</h2>
            <p>Soy Valentina, asistente operativa colombiana. Encuentra orientación concreta para tu día de logística.</p>
            <img src="/__mockup/images/wiseai/valentina-avatar.jpg" alt="" />
          </article>
          <article className="current-quick">
            <div className="current-quick-title">Consultas frecuentes <small>Desde tu biblioteca</small></div>
            {questions.map((question) => <div className="current-question" key={question}><span>{question}</span><b><ArrowRight size={13} /></b></div>)}
          </article>
        </div>
        <nav className="current-nav" aria-label="Secciones">
          <span className="is-active"><Home size={15} />INICIO</span>
          <span><MessageSquare size={15} />MENSAJES</span>
          <span><CircleHelp size={15} />AYUDA</span>
        </nav>
      </section>
    </div>
  );
}
