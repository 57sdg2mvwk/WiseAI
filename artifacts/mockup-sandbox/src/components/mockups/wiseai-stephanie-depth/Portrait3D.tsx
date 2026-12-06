import { type PointerEvent as ReactPointerEvent } from 'react';
import './_group.css';
import './Current.css';
import './Portrait3D.css';

const portrait = '/__mockup/images/wiseai/stephanie-portrait-premium.jpg';

function updatePortraitTilt(event: ReactPointerEvent<HTMLSpanElement>, reset = false) {
  const portraitElement = event.currentTarget;
  if (!reset && event.pointerType !== 'mouse') return;
  if (reset) {
    portraitElement.style.setProperty('--portrait-tilt-x', '0deg');
    portraitElement.style.setProperty('--portrait-tilt-y', '0deg');
    return;
  }

  const rect = portraitElement.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
  portraitElement.style.setProperty('--portrait-tilt-x', `${-y * 5}deg`);
  portraitElement.style.setProperty('--portrait-tilt-y', `${x * 9}deg`);
}

export function Portrait3D() {
  return (
    <main className="stephanie-depth-stage">
      <article className="welcome-card welcome-card--executive welcome-card--depth">
        <div className="welcome-copy">
          <span className="eyebrow">Asistente de operaciones</span>
          <h2>Stephanie te orienta.</h2>
          <p>Guías prácticas para cotizaciones, aduana, embarques y documentos.</p>
        </div>
        <span
          className="valentina-portrait portrait-large portrait-large--executive portrait-large--depth"
          role="img"
          aria-label="Retrato 3D de Stephanie, ejecutiva IA de WiseAI"
          onPointerMove={updatePortraitTilt}
          onPointerLeave={(event) => updatePortraitTilt(event, true)}
        >
          <img src={portrait} alt="" aria-hidden="true" />
        </span>
      </article>
    </main>
  );
}
