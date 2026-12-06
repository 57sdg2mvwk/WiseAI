import './_group.css';
import './Current.css';

const portrait = '/__mockup/images/wiseai/valentina-avatar-3d.jpg';
const blinkPortrait = '/__mockup/images/wiseai/valentina-avatar-3d-blink.jpg';

export function Current() {
  return (
    <main className="ws-current-stage">
      <article className="welcome-card ws-current-card">
        <div className="welcome-copy">
          <span className="eyebrow">Asistente de operaciones</span>
          <h2>Stephanie te orienta.</h2>
          <p>Guías prácticas para cotizaciones, aduana, embarques y documentos.</p>
        </div>
        <span className="valentina-portrait portrait-large" role="img" aria-label="Stephanie, asistente de operaciones">
          <img className="valentina-portrait__open" src={portrait} alt="" aria-hidden="true" />
          <img className="valentina-portrait__blink" src={blinkPortrait} alt="" aria-hidden="true" />
        </span>
      </article>
    </main>
  );
}
