import './_group.css';
import './ExecutivePortrait.css';

const portrait = '/__mockup/images/wiseai/stephanie-portrait-premium.jpg';

export function ExecutivePortrait() {
  return (
    <main className="ws-executive-stage">
      <article className="welcome-card ws-executive-card">
        <div className="ws-executive-glow" aria-hidden="true" />
        <div className="welcome-copy">
          <span className="eyebrow">Asistente de operaciones</span>
          <h2>Stephanie te orienta.</h2>
          <p>Guías prácticas para cotizaciones, aduana, embarques y documentos.</p>
        </div>
        <span className="ws-executive-portrait" role="img" aria-label="Stephanie, asistente de operaciones">
          <img src={portrait} alt="" aria-hidden="true" />
        </span>
      </article>
    </main>
  );
}
