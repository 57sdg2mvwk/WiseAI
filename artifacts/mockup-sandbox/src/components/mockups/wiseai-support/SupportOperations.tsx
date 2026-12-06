import { useMemo, useState } from 'react';
import {
  ArrowDownLeft, ArrowRight, Check, CircleHelp, FileText, Home, MessageSquare,
  PackageCheck, Search, ShieldCheck, X,
} from 'lucide-react';
import './_group.css';
import './SupportOperations.css';

const logo = '/__mockup/images/wiseai/wiseai-logo-mark.png';
const portrait = '/__mockup/images/wiseai/valentina-3d.jpg';
const blinkPortrait = '/__mockup/images/wiseai/valentina-3d-blink.jpg';

const answers = [
  {
    id: 'cotizacion-compartir',
    category: 'Cotizaciones',
    question: '¿Cómo creo y comparto una cotización?',
    answer: 'Abre Cotizaciones y selecciona Nueva cotización. Completa los datos de la operación, revisa el resumen y usa Compartir para enviar el enlace al cliente.',
  },
  {
    id: 'cotizacion-operacion',
    category: 'Cotizaciones',
    question: '¿Cómo convierto una cotización aprobada en operación?',
    answer: 'En Cotizaciones, abre la propuesta aprobada y selecciona Convertir en operación. Revisa los datos antes de confirmar para conservar la información de origen.',
  },
  {
    id: 'cotizacion-estado',
    category: 'Cotizaciones',
    question: '¿Dónde reviso el estado de una cotización?',
    answer: 'Ve a Cotizaciones y consulta la columna Estado. Puedes abrir una cotización para ver su actividad y los cambios registrados.',
  },
  {
    id: 'aduana-documentos',
    category: 'Aduana',
    question: '¿Qué documentos debo preparar para una operación?',
    answer: 'Los documentos dependen de la ruta y del tipo de mercancía. Revisa la lista de requisitos de la operación y confirma cualquier duda con tu agente aduanal.',
  },
  {
    id: 'embarque-seguimiento',
    category: 'Embarques',
    question: '¿Dónde consulto el seguimiento de un embarque?',
    answer: 'Abre Embarques, busca la referencia de la operación y entra al detalle para consultar el estado y las actualizaciones disponibles.',
  },
  {
    id: 'documentos-busqueda',
    category: 'Documentos',
    question: '¿Cómo encuentro un documento de mi operación?',
    answer: 'En Documentos, busca por referencia o filtra por categoría. También puedes abrir la operación correspondiente para ver los archivos asociados.',
  },
];

const categories = [
  { name: 'Cotizaciones', icon: FileText, descriptor: 'Propuestas y estados' },
  { name: 'Aduana', icon: ShieldCheck, descriptor: 'Requisitos de operación' },
  { name: 'Embarques', icon: PackageCheck, descriptor: 'Seguimiento' },
  { name: 'Documentos', icon: FileText, descriptor: 'Archivos de operación' },
];

export function SupportOperations() {
  const [category, setCategory] = useState('Todas');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeNav, setActiveNav] = useState('Soporte');
  const [isOpen, setIsOpen] = useState(true);

  const filtered = useMemo(() => answers.filter((item) => {
    const matchesCategory = category === 'Todas' || item.category === category;
    const normalizedQuery = query.trim().toLocaleLowerCase('es');
    const matchesQuery = !normalizedQuery
      || `${item.question} ${item.category} ${item.answer}`.toLocaleLowerCase('es').includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  }), [category, query]);
  const selected = answers.find((item) => item.id === selectedId);

  const copyAnswer = async () => {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(selected.answer);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="wso-stage">
      {!isOpen && (
        <button type="button" className="wso-reopen" onClick={() => setIsOpen(true)}>
          <img src={logo} alt="" />
          <span>Abrir soporte WiseAI</span>
          <ArrowRight size={16} />
        </button>
      )}
      {isOpen && (
      <section className="wso-widget" aria-label="Soporte logístico WiseAI">
        <header className="wso-header">
          <div className="wso-topline">
            <div className="wso-brand">
              <img src={logo} alt="" className="wso-logo" />
              <div>
                <div className="wso-brand-name">WISEAI</div>
                <div className="wso-brand-caption">LOGÍSTICA · OPERACIONES</div>
              </div>
            </div>
            <button type="button" className="wso-close" aria-label="Cerrar asistente" data-testid="button-close-assistant" onClick={() => setIsOpen(false)}>
              <X size={17} />
            </button>
          </div>
          <div className="wso-assistant">
            <div className="wso-assistant-copy">
              <span className="wso-overline">CENTRO DE AYUDA</span>
              <h1>Soporte de operaciones</h1>
              <p>Stephanie <span className="wso-separator">·</span> Ejecutiva IA de WiseAI</p>
              <span className="wso-hours">César y Edgard · Lun–Vie, 09:00–18:00 · hora CDMX</span>
            </div>
            <span className="wso-portrait" aria-label="Retrato de Stephanie">
              <img src={portrait} alt="" />
              <img src={blinkPortrait} alt="" className="wso-blink" />
              <i className="wso-online" />
            </span>
          </div>
        </header>

        <div className="wso-body">
          <div className="wso-intro">
            <div>
              <span className="wso-kicker">RESPUESTAS GUARDADAS</span>
              <h2>Encuentra el siguiente paso.</h2>
            </div>
            <span className="wso-count-stamp"><strong>06</strong><small>GUÍAS</small></span>
          </div>
          <label className="wso-search">
            <Search size={17} aria-hidden="true" />
            <input
              aria-label="Buscar respuestas"
              data-testid="input-search-answers"
              placeholder="Busca una respuesta o proceso"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && <button type="button" aria-label="Limpiar búsqueda" onClick={() => setQuery('')}><X size={15} /></button>}
          </label>

          <div className="wso-section-title">
            <h3>Áreas de soporte</h3>
            <button type="button" className={category === 'Todas' ? 'wso-all active' : 'wso-all'} onClick={() => setCategory('Todas')}>
              Ver todas <ArrowRight size={13} />
            </button>
          </div>
          <div className="wso-category-grid" role="group" aria-label="Filtrar por área">
            {categories.map(({ name, icon: Icon, descriptor }, index) => (
              <button
                type="button"
                key={name}
                aria-pressed={category === name}
                data-testid={`filter-category-${name.toLowerCase()}`}
                className={`wso-category ${category === name ? 'selected' : ''} wso-category-${index + 1}`}
                onClick={() => setCategory(category === name ? 'Todas' : name)}
              >
                <span className="wso-category-icon"><Icon size={16} strokeWidth={1.8} /></span>
                <span className="wso-category-name">{name}</span>
                <span className="wso-category-desc">{descriptor}</span>
                <span className="wso-category-count">{answers.filter((item) => item.category === name).length.toString().padStart(2, '0')}</span>
              </button>
            ))}
          </div>

          <div className="wso-section-title wso-library-title">
            <h3>{category === 'Todas' ? 'Biblioteca operativa' : category}</h3>
            <span className="wso-result-count">{filtered.length} {filtered.length === 1 ? 'respuesta' : 'respuestas'}</span>
          </div>
          <div className="wso-answer-list" aria-live="polite">
            {filtered.length ? filtered.map((item, index) => (
              <button
                type="button"
                className="wso-answer"
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                data-testid={`open-answer-${item.id}`}
              >
                <span className="wso-answer-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="wso-answer-copy">
                  <span className="wso-answer-category">{item.category}</span>
                  <span className="wso-answer-question">{item.question}</span>
                </span>
                <ArrowRight size={16} className="wso-answer-arrow" />
              </button>
            )) : (
              <div className="wso-empty">
                <Search size={18} />
                <strong>No encontramos esa respuesta</strong>
                <span>Prueba con otro término o elige otra área.</span>
                <button type="button" onClick={() => { setQuery(''); setCategory('Todas'); }}>Limpiar búsqueda</button>
              </div>
            )}
          </div>
          <div className="wso-trust">
            <span className="wso-trust-icon"><ShieldCheck size={15} /></span>
            <p><strong>Conocimiento de tu equipo.</strong> Cada respuesta viene de una guía guardada.</p>
          </div>
        </div>

        <nav className="wso-nav" aria-label="Secciones del asistente WiseAI">
          {[
            { label: 'Inicio', Icon: Home },
            { label: 'Mensajes', Icon: MessageSquare },
            { label: 'Soporte', Icon: CircleHelp },
          ].map(({ label, Icon }) => (
            <button type="button" key={label} className={`wso-nav-item ${activeNav === label ? 'current' : ''}`} onClick={() => setActiveNav(label)}>
              <Icon size={18} strokeWidth={activeNav === label ? 2.2 : 1.7} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {selected && (
          <div className="wso-dialog-scrim" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedId(null);
          }}>
            <section className="wso-answer-detail" role="dialog" aria-modal="true" aria-labelledby="wso-detail-title">
              <div className="wso-detail-top">
                <span className="wso-detail-label">RESPUESTA GUARDADA · {selected.category.toUpperCase()}</span>
                <button type="button" className="wso-detail-close" aria-label="Cerrar respuesta" onClick={() => setSelectedId(null)}><X size={18} /></button>
              </div>
              <h2 id="wso-detail-title">{selected.question}</h2>
              <div className="wso-detail-rule" />
              <p className="wso-detail-answer">{selected.answer}</p>
              <div className="wso-detail-source"><ShieldCheck size={15} /> Respuesta preparada por el equipo de WiseAI</div>
              <div className="wso-detail-actions">
                <button type="button" className="wso-copy-button" onClick={copyAnswer}>{copied ? <Check size={15} /> : <FileText size={15} />}{copied ? 'Copiado' : 'Copiar respuesta'}</button>
                <button type="button" className="wso-back-button" onClick={() => setSelectedId(null)}><ArrowDownLeft size={15} /> Volver</button>
              </div>
            </section>
          </div>
        )}
      </section>
      )}
    </main>
  );
}
