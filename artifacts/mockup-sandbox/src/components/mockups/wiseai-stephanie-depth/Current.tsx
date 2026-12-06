import './_group.css';
import './Current.css';

const portrait = '/__mockup/images/wiseai/stephanie-portrait-premium.jpg';

export function Current() {
  return (
    <main className="stephanie-depth-stage">
      <article className="welcome-card welcome-card--executive">
        <div className="welcome-copy">
          <span className="eyebrow">Asistente de operaciones</span>
          <h2>Stephanie te orienta.</h2>
          <p>Guías prácticas para cotizaciones, aduana, embarques y documentos.</p>
        </div>
        <span className="valentina-portrait portrait-large portrait-large--executive" role="img" aria-label="Stephanie, ejecutiva IA de WiseAI">
          <img src={portrait} alt="" aria-hidden="true" />
        </span>
      </article>
    </main>
  );
}
