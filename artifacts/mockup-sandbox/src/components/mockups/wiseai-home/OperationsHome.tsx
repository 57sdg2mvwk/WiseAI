import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowRight, Check, ChevronRight, CircleHelp, FileText, Home, MessageSquare, Search, ShieldCheck, Ship, X } from 'lucide-react';
import './_group.css';
import './OperationsHome.css';

const logo = '/__mockup/images/wiseai/wiseai-logo-mark.png';
const portrait = '/__mockup/images/wiseai/valentina-3d.jpg';
const blinkPortrait = '/__mockup/images/wiseai/valentina-3d-blink.jpg';

const guides = [
  { id: 'cotizacion-compartir', category: 'Cotizaciones', question: '¿Cómo creo y comparto una cotización?', answer: 'Abre Cotizaciones y selecciona Nueva cotización. Completa los datos de la operación, revisa el resumen y usa Compartir para enviar el enlace al cliente.' },
  { id: 'cotizacion-operacion', category: 'Cotizaciones', question: '¿Cómo convierto una cotización aprobada en operación?', answer: 'En Cotizaciones, abre la propuesta aprobada y selecciona Convertir en operación. Revisa los datos antes de confirmar para conservar la información de origen.' },
  { id: 'cotizacion-estado', category: 'Cotizaciones', question: '¿Dónde reviso el estado de una cotización?', answer: 'Ve a Cotizaciones y consulta la columna Estado. Puedes abrir una cotización para ver su actividad y los cambios registrados.' },
  { id: 'aduana-documentos', category: 'Aduana', question: '¿Qué documentos debo preparar para una operación?', answer: 'Los documentos dependen de la ruta y del tipo de mercancía. Revisa la lista de requisitos de la operación y confirma cualquier duda con tu agente aduanal.' },
  { id: 'embarque-seguimiento', category: 'Embarques', question: '¿Dónde consulto el seguimiento de un embarque?', answer: 'Abre Embarques, busca la referencia de la operación y entra al detalle para consultar el estado y las actualizaciones disponibles.' },
  { id: 'documentos-busqueda', category: 'Documentos', question: '¿Cómo encuentro un documento de mi operación?', answer: 'En Documentos, busca por referencia o filtra por categoría. También puedes abrir la operación correspondiente para ver los archivos asociados.' },
];

type Guide = typeof guides[number];

export function OperationsHome() {
  const [tab, setTab] = useState<'inicio' | 'mensajes' | 'soporte'>('inicio');
  const [category, setCategory] = useState('Todas');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Guide | null>(null);
  const categories = ['Todas', 'Cotizaciones', 'Aduana', 'Embarques', 'Documentos'];
  const filtered = useMemo(() => guides.filter((guide) => {
    const matchesCategory = category === 'Todas' || guide.category === category;
    const term = search.trim().toLocaleLowerCase('es');
    return matchesCategory && (!term || `${guide.question} ${guide.answer} ${guide.category}`.toLocaleLowerCase('es').includes(term));
  }), [category, search]);

  const openGuide = (guide: Guide) => {
    setSelected(guide);
    setTab('mensajes');
  };

  return (
    <main className="wo-stage">
      <section className="wo-widget" aria-label="Asistente de operaciones WiseAI">
        <header className="wo-header">
          <div className="wo-brand">
            <img src={logo} alt="" aria-hidden="true" />
            <div><strong>WISEAI</strong><span>LOGÍSTICA · OPERACIONES</span></div>
          </div>
          <div className="wo-tools">
            <div className="wo-presence"><i /> IA DISPONIBLE</div>
            <div className="wo-avatar" aria-label="Stephanie, ejecutiva IA de WiseAI">
              <img src={portrait} alt="" /><img className="wo-blink" src={blinkPortrait} alt="" />
            </div>
            <button className="wo-close" type="button" aria-label="Cerrar asistente"><X size={15} /></button>
          </div>
          <div className="wo-heading">
            <span className="wo-context"><ShieldCheck size={11} /> GUÍAS DE TU EQUIPO</span>
            <h1>{tab === 'mensajes' ? 'Orientación operativa' : tab === 'soporte' ? 'Soporte logístico' : 'Centro de operaciones'}</h1>
            <p>Stephanie · Ejecutiva IA de WiseAI</p>
            <div className="wo-hours">César y Edgard · Lun–Vie, 09:00–18:00 · hora CDMX</div>
          </div>
        </header>

        <div className="wo-content" key={tab}>
          {tab === 'inicio' && (
            <>
              <div className="wo-welcome">
                <div className="wo-welcome-copy">
                  <span>STEPHANIE · EJECUTIVA IA</span>
                  <h2>¿Qué necesitas resolver?</h2>
                  <p>Consulta guías guardadas por tu equipo, organizadas por proceso.</p>
                  <div className="wo-welcome-tags"><span>Texto guardado</span><span>Pasos claros</span></div>
                </div>
                <div className="wo-portrait"><img src={portrait} alt="" /><img className="wo-blink" src={blinkPortrait} alt="" /></div>
                <div className="wo-orbit" />
              </div>

              <div className="wo-sectionline">
                <div><small>ACCESO DIRECTO</small><h2>Por dónde empezar</h2></div>
                <span>4 áreas</span>
              </div>
              <div className="wo-categories">
                {[
                  { name: 'Cotizaciones', count: '03', icon: <FileText size={16} />, note: 'Crear · compartir · revisar' },
                  { name: 'Aduana', count: '01', icon: <ShieldCheck size={16} />, note: 'Requisitos de operación' },
                  { name: 'Embarques', count: '01', icon: <Ship size={16} />, note: 'Seguimiento y actualizaciones' },
                  { name: 'Documentos', count: '01', icon: <FileText size={16} />, note: 'Buscar archivos asociados' },
                ].map((item) => (
                  <button className="wo-category" key={item.name} onClick={() => { setCategory(item.name); setTab('soporte'); }}>
                    <span className="wo-category-icon">{item.icon}</span>
                    <span className="wo-category-copy"><strong>{item.name}</strong><small>{item.note}</small></span>
                    <span className="wo-count">{item.count}</span><ChevronRight size={15} className="wo-chevron" />
                  </button>
                ))}
              </div>
              <div className="wo-featured">
                <div className="wo-featured-heading"><div><small>RECOMENDADA</small><strong>Una guía para empezar</strong></div><span>01 / 06</span></div>
                <button className="wo-featured-row" onClick={() => openGuide(guides[0])}>
                  <span><b>COTIZACIONES</b><strong>¿Cómo creo y comparto una cotización?</strong></span><ArrowRight size={16} />
                </button>
              </div>
              <div className="wo-note"><span className="wo-note-mark"><Check size={12} /></span><p><strong>Información de referencia del equipo.</strong> Para requisitos aduanales, confirma cualquier duda con tu agente aduanal.</p></div>
            </>
          )}

          {tab === 'mensajes' && (
            <div className="wo-message-view">
              <div className="wo-thread-head">
                <div className="wo-thread-avatar"><img src={portrait} alt="" /><img className="wo-blink" src={blinkPortrait} alt="" /></div>
                <div><strong>Stephanie</strong><span>Ejecutiva IA · respuesta en texto</span></div>
                <span className="wo-saved"><Check size={11} /> GUARDADA</span>
              </div>
              {selected ? (
                <div className="wo-thread">
                  <div className="wo-date">GUÍA OPERATIVA · {selected.category.toUpperCase()}</div>
                  <div className="wo-question">{selected.question}</div>
                  <article className="wo-answer"><span>ORIENTACIÓN</span><p>{selected.answer}</p></article>
                  <button className="wo-backlink" onClick={() => { setSelected(null); setTab('inicio'); }}><ArrowDownLeft size={14} /> Volver a Inicio</button>
                </div>
              ) : (
                <div className="wo-message-empty">
                  <div className="wo-empty-mark"><MessageSquare size={19} /></div>
                  <h2>Orientación lista para consultar</h2>
                  <p>Elige una guía guardada para ver sus pasos aquí. Las respuestas provienen de la biblioteca de tu equipo.</p>
                  <div className="wo-message-suggestions">
                    {guides.slice(0, 3).map((guide) => <button key={guide.id} onClick={() => setSelected(guide)}><span><small>{guide.category}</small>{guide.question}</span><ArrowRight size={14} /></button>)}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'soporte' && (
            <>
              <div className="wo-support-intro"><span>BASE DE CONOCIMIENTO</span><h2>Encuentra una guía</h2><p>Respuestas guardadas para procesos habituales.</p></div>
              <label className="wo-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar tema u operación" /></label>
              <div className="wo-filter" aria-label="Filtrar guías">
                {categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}
              </div>
              <div className="wo-result-title"><strong>Guías disponibles</strong><span>{filtered.length} {filtered.length === 1 ? 'guía' : 'guías'}</span></div>
              <div className="wo-guide-list">
                {filtered.length ? filtered.map((guide) => <button className="wo-guide" key={guide.id} onClick={() => openGuide(guide)}><small>{guide.category}</small><strong>{guide.question}</strong><ArrowRight size={14} /></button>) : <div className="wo-no-results"><Search size={18} /><strong>No encontramos esa guía</strong><span>Prueba con otro tema o categoría.</span></div>}
              </div>
              <div className="wo-support-foot"><CircleHelp size={14} /><span>Consulta las guías guardadas por el equipo.</span></div>
            </>
          )}
        </div>

        <nav className="wo-nav" aria-label="Navegación del asistente">
          <button className={tab === 'inicio' ? 'active' : ''} onClick={() => { setTab('inicio'); setSelected(null); }}><Home size={17} /><span>Inicio</span></button>
          <button className={tab === 'mensajes' ? 'active' : ''} onClick={() => setTab('mensajes')}><MessageSquare size={17} /><span>Mensajes</span>{selected && <i />}</button>
          <button className={tab === 'soporte' ? 'active' : ''} onClick={() => setTab('soporte')}><CircleHelp size={17} /><span>Soporte</span></button>
        </nav>
      </section>
    </main>
  );
}
