import { type ReactNode, useMemo, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { useListLivechatReplies, useSynthesizeLivechatSpeech, type LivechatReply } from '@workspace/api-client-react';
import { ArrowRight, AudioLines, CircleHelp, Home as HomeIcon, MessageSquare, Pause, Play, Search, ShieldCheck, X } from 'lucide-react';
import valentinaAvatar from './assets/valentina-avatar.jpg';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

const queryClient = new QueryClient();

type Tab = 'inicio' | 'mensajes' | 'ayuda';

type CachedSpeech = { audioBase64: string; contentType: string };
const cacheKey = (reply: LivechatReply) => `wiseai-speech-celeste-v1-${reply.id}`;
const welcomeSpeech: LivechatReply = {
  id: 'valentina-welcome',
  category: 'Asistente',
  question: 'Presentación de Valentina',
  answer: 'Hola, soy Valentina. Puedo orientarte con cotizaciones, aduanas, embarques y documentos.',
};

function readSpeech(reply: LivechatReply): CachedSpeech | null {
  try {
    const value = localStorage.getItem(cacheKey(reply));
    return value ? JSON.parse(value) as CachedSpeech : null;
  } catch {
    return null;
  }
}

function writeSpeech(reply: LivechatReply, speech: CachedSpeech) {
  try {
    localStorage.setItem(cacheKey(reply), JSON.stringify(speech));
  } catch {
    // Quota or privacy settings can disable persistence; playback still works for this visit.
  }
}

function decodeSpeech(speech: CachedSpeech) {
  const binary = atob(speech.audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type: speech.contentType || 'audio/mpeg' });
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="empty-state" data-testid="empty-state-replies">
      <div className="empty-mark"><Search size={19} aria-hidden="true" /></div>
      <h3>{title}</h3>
      <p>{detail}</p>
    </div>
  );
}

function Home() {
  const [tab, setTab] = useState<Tab>('inicio');
  const [widgetOpen, setWidgetOpen] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [selectedReply, setSelectedReply] = useState<LivechatReply | null>(null);
  const [speechState, setSpeechState] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const { data: replies, isLoading, isError, refetch } = useListLivechatReplies();
  const speechMutation = useSynthesizeLivechatSpeech();

  const categories = useMemo(() => ['Todas', ...Array.from(new Set((replies ?? []).map((item) => item.category))).sort((a, b) => a.localeCompare(b, 'es'))], [replies]);
  const filteredReplies = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('es');
    return (replies ?? []).filter((reply) => {
      const matchesCategory = category === 'Todas' || reply.category === category;
      const matchesSearch = !term || `${reply.question} ${reply.answer} ${reply.category}`.toLocaleLowerCase('es').includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [replies, search, category]);
  const featuredReplies = (replies ?? []).slice(0, 3);

  const chooseReply = (reply: LivechatReply) => {
    audioRef.current?.pause();
    setSpeechState('idle');
    setActiveSpeechId(null);
    setSpeechError('');
    setSelectedReply(reply);
    setTab('mensajes');
  };

  const playReply = async (reply = selectedReply) => {
    if (!reply) return;
    if (speechState === 'playing' && audioRef.current && activeSpeechId === reply.id) {
      audioRef.current.pause();
      setSpeechState('idle');
      setActiveSpeechId(null);
      return;
    }
    audioRef.current?.pause();
    setSpeechState('loading');
    setActiveSpeechId(reply.id);
    setSpeechError('');
    try {
      let speech = readSpeech(reply);
      if (!speech) {
        const response = await speechMutation.mutateAsync({ data: { text: reply.answer } });
        speech = { audioBase64: response.audioBase64, contentType: response.contentType };
        writeSpeech(reply, speech);
      }
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const url = URL.createObjectURL(decodeSpeech(speech));
      objectUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        setSpeechState('idle');
        setActiveSpeechId(null);
      };
      audio.onerror = () => {
        setSpeechState('error');
        setActiveSpeechId(null);
        setSpeechError('No se pudo reproducir el audio. Intenta nuevamente.');
      };
      await audio.play();
      setSpeechState('playing');
    } catch {
      setSpeechState('error');
      setActiveSpeechId(null);
      setSpeechError('No fue posible generar la voz. Revisa tu conexión e inténtalo otra vez.');
    }
  };

  const renderLibrary = (compact = false) => (
    <>
      <div className="search-box">
        <Search size={17} aria-hidden="true" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar preguntas de operaciones..."
          aria-label="Buscar respuestas de ayuda"
          data-testid="input-search-replies"
        />
      </div>
      <div className="category-bar" role="group" aria-label="Filtrar por categoría" data-testid="filter-reply-categories">
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            className={`category-chip ${category === item ? 'active' : ''}`}
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
            data-testid={`filter-category-${item.toLocaleLowerCase('es').replace(/[^a-z0-9]+/g, '-')}`}
          >{item}</button>
        ))}
      </div>
      <div className="library-head">
        <h3 className="subhead">{compact ? 'Respuestas disponibles' : 'Biblioteca de respuestas'}</h3>
        <span className="reply-count" data-testid="text-reply-count">{filteredReplies.length} {filteredReplies.length === 1 ? 'respuesta' : 'respuestas'}</span>
      </div>
      {isLoading ? (
        <div className="reply-grid" aria-label="Cargando respuestas" data-testid="loading-replies">
          {[1, 2, 3, 4].map((item) => <div className="skeleton" key={item} />)}
        </div>
      ) : isError ? (
        <div className="error-box" role="alert" data-testid="error-replies">
          <span>No pudimos cargar la biblioteca de ayuda.</span>
          <button type="button" className="retry-button" onClick={() => void refetch()} data-testid="button-retry-replies">Reintentar</button>
        </div>
      ) : filteredReplies.length ? (
        <div className="reply-grid" data-testid="list-replies">
          {filteredReplies.map((reply) => (
            <button type="button" className="reply-card" key={reply.id} onClick={() => chooseReply(reply)} data-testid={`button-select-reply-${reply.id}`}>
              <span className="reply-category">{reply.category}</span>
              <span className="reply-question">{reply.question}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : (
        <EmptyState title={search || category !== 'Todas' ? 'No encontramos esa respuesta' : 'Aún no hay respuestas guardadas'} detail={search || category !== 'Todas' ? 'Prueba con otra palabra o categoría.' : 'Cuando haya guías disponibles aparecerán aquí.'} />
      )}
    </>
  );

  return (
    <main className="app-shell">
      {widgetOpen ? <section className="livechat" aria-label="WiseAI LiveChat">
        <header className="topbar">
          <div>
            <div className="brand-lockup">
              <div className="brand-mark" aria-hidden="true">W</div>
              <div><div className="brand-name">WISEAI <span style={{ color: '#83bd98' }}>LIVECHAT</span></div><span className="brand-context">Centro de operaciones</span></div>
            </div>
            <div className="assistant-intro">
              <h1>{tab === 'mensajes' ? 'Asistente operativa' : tab === 'ayuda' ? 'Guías operativas y logística' : '¿Cómo podemos ayudarte?'}</h1>
              <p>{tab === 'mensajes' ? 'Respuestas claras, listas para usar.' : 'Información práctica para tu operación logística.'}</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="voice-presence"><span className="online-dot" aria-hidden="true" /><span>Asistente disponible</span></div>
            <img className={`avatar ${speechState === 'playing' ? 'speaking' : ''}`} src={valentinaAvatar} alt="Valentina, asistente operativa" data-testid="img-assistant-portrait" />
            <button type="button" className="widget-close" aria-label="Cerrar chat" onClick={() => setWidgetOpen(false)} data-testid="button-close-widget"><X size={18} aria-hidden="true" /></button>
          </div>
        </header>

        <section className="main-area" aria-live="polite">
          {tab === 'inicio' && (
            <>
              <div className="section-heading">
                <div><span className="eyebrow">Asistencia operativa</span><h2>Hola, ¿qué necesitas resolver?</h2><p>Elige una guía guardada. Sin respuestas improvisadas.</p></div>
              </div>
              <div className="home-grid">
                <article className="welcome-card" data-testid="card-assistant-welcome">
                  <div className="welcome-copy">
                    <span className="eyebrow">Tu apoyo en operaciones</span>
                    <h2>Con gusto te ayudo.</h2>
                    <p>Soy Valentina, asistente operativa colombiana. Encuentra orientación concreta para el día a día de tu logística.</p>
                    <button type="button" className="welcome-voice" onClick={() => void playReply(welcomeSpeech)} disabled={speechState === 'loading'} aria-label="Escuchar presentación de Valentina" data-testid="button-play-welcome">
                      {activeSpeechId === welcomeSpeech.id && speechState === 'playing' ? <Pause size={14} /> : speechState === 'loading' ? <AudioLines size={14} /> : <Play size={13} fill="currentColor" />}
                      <span>{activeSpeechId === welcomeSpeech.id && speechState === 'playing' ? 'Pausar voz' : 'Escuchar a Valentina'}</span>
                    </button>
                  </div>
                  <img src={valentinaAvatar} alt="" className={`portrait-large ${activeSpeechId === welcomeSpeech.id && speechState === 'playing' ? 'speaking' : ''}`} aria-hidden="true" />
                </article>
                <article className="surface quick-card">
                  <div className="quick-title"><h3>Consultas frecuentes</h3><span className="quiet-label">Desde tu biblioteca</span></div>
                  {isLoading ? <div className="prompt-list"><div className="skeleton" /><div className="skeleton" /></div> : isError ? (
                    <div className="error-box" role="alert" data-testid="error-featured-replies"><span>No se pudieron cargar las preguntas.</span><button type="button" className="retry-button" onClick={() => void refetch()} data-testid="button-retry-featured">Reintentar</button></div>
                  ) : featuredReplies.length ? (
                    <div className="prompt-list" data-testid="list-featured-replies">
                      {featuredReplies.map((reply) => <button type="button" className="prompt-row" key={reply.id} onClick={() => chooseReply(reply)} data-testid={`button-featured-reply-${reply.id}`}><span>{reply.question}</span><ArrowRight size={15} className="prompt-arrow" aria-hidden="true" /></button>)}
                    </div>
                  ) : <EmptyState title="Tu biblioteca está lista" detail="Las preguntas guardadas aparecerán aquí." />}
                </article>
              </div>
              <div className="library-head" style={{ marginTop: 25 }}><h3 className="subhead">Explora respuestas guardadas</h3><span className="reply-count">Busca por tema o palabra clave</span></div>
              {renderLibrary(true)}
            </>
          )}

          {tab === 'mensajes' && (
            <div className="message-layout" data-testid="panel-messages">
              <div className="section-heading">
                <div><span className="eyebrow">Mensajes</span><h2>{selectedReply ? 'Respuesta seleccionada' : 'Tus respuestas guardadas'}</h2><p>Selecciona una pregunta de la biblioteca para consultar su respuesta.</p></div>
              </div>
              {selectedReply ? (
                <>
                  <div className="message-meta"><span>WiseAI · Asistencia operativa</span><span>Respuesta guardada</span></div>
                  <div className="day-divider"><span>Guía seleccionada</span></div>
                  <div className="question-bubble" data-testid="text-selected-question"><strong>{selectedReply.question}</strong></div>
                  <article className="message-bubble" data-testid="content-selected-answer">
                    <span className="bubble-label">{selectedReply.category} · Respuesta predefinida</span>
                    <p>{selectedReply.answer}</p>
                    <div className="voice-player">
                      <button type="button" className="play-button" onClick={() => void playReply(selectedReply)} disabled={speechState === 'loading'} aria-label={activeSpeechId === selectedReply.id && speechState === 'playing' ? 'Pausar audio' : speechState === 'loading' ? 'Generando audio' : 'Reproducir respuesta en voz'} data-testid="button-play-answer">
                        {activeSpeechId === selectedReply.id && speechState === 'playing' ? <Pause size={16} /> : speechState === 'loading' ? <AudioLines size={17} /> : <Play size={16} fill="currentColor" />}
                      </button>
                      <div className="voice-label"><strong>{speechState === 'loading' ? 'Preparando voz…' : activeSpeechId === selectedReply.id && speechState === 'playing' ? 'Valentina está hablando' : 'Escuchar respuesta'}</strong><span>{activeSpeechId === selectedReply.id && speechState === 'playing' ? 'Reproducción en curso' : 'Voz femenina · español colombiano'}</span></div>
                      <div className={`waveform ${activeSpeechId === selectedReply.id && speechState === 'playing' ? 'playing' : ''}`} aria-hidden="true">{Array.from({ length: 9 }, (_, index) => <i key={index} style={{ height: `${7 + (index * 7) % 13}px` }} />)}</div>
                    </div>
                    {speechError && <p className="voice-error" role="alert" data-testid="error-speech">{speechError}</p>}
                  </article>
                  <p className="accessibility-note" data-testid="text-voice-disclosure">La voz se genera solo cuando eliges reproducir. El audio se guarda en este navegador para volver a escucharlo sin generar otra solicitud.</p>
                </>
              ) : (
                <div className="surface" style={{ padding: '18px 20px' }}>
                  {renderLibrary(true)}
                </div>
              )}
            </div>
          )}

          {tab === 'ayuda' && (
            <div className="help-panel" data-testid="panel-help">
              <div className="section-heading"><div><span className="eyebrow">Centro de ayuda</span><h2>Guías operativas y logística</h2><p>Respuestas predefinidas para procesos frecuentes.</p></div></div>
              {renderLibrary()}
              <div className="help-note" data-testid="notice-help-content"><strong>Información confiable.</strong> Cada guía corresponde a una respuesta guardada por el equipo. WiseAI LiveChat no redacta respuestas libres. La reproducción de voz es opcional y se solicita únicamente al pulsar reproducir.</div>
              <p className="accessibility-note"><ShieldCheck size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Puedes navegar los filtros y preguntas con el teclado. Los estados de carga, error y reproducción se anuncian a lectores de pantalla.</p>
            </div>
          )}
        </section>

        <nav className="bottom-nav" aria-label="Secciones de WiseAI LiveChat">
          <button type="button" className={`nav-button ${tab === 'inicio' ? 'active' : ''}`} onClick={() => setTab('inicio')} aria-current={tab === 'inicio' ? 'page' : undefined} data-testid="button-tab-inicio"><HomeIcon aria-hidden="true" /><span>INICIO</span></button>
          <button type="button" className={`nav-button ${tab === 'mensajes' ? 'active' : ''}`} onClick={() => setTab('mensajes')} aria-current={tab === 'mensajes' ? 'page' : undefined} data-testid="button-tab-mensajes"><MessageSquare aria-hidden="true" /><span>MENSAJES</span></button>
          <button type="button" className={`nav-button ${tab === 'ayuda' ? 'active' : ''}`} onClick={() => setTab('ayuda')} aria-current={tab === 'ayuda' ? 'page' : undefined} data-testid="button-tab-ayuda"><CircleHelp aria-hidden="true" /><span>AYUDA</span></button>
        </nav>
      </section> : (
        <div className="launcher-wrap">
          <button type="button" className="launcher-button" aria-label="Abrir chat de WiseAI" onClick={() => setWidgetOpen(true)} data-testid="button-open-widget">
            <MessageSquare size={23} aria-hidden="true" />
          </button>
          <span className="launcher-status" aria-hidden="true" />
        </div>
      )}
    </main>
  );
}

function Router() {
  return (
    // Keep a shared shell (sidebar, navbar) outside the boundary so it
    // survives a page crash.
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
