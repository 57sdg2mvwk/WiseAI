import { type ReactNode, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { useListLivechatReplies, type LivechatReply } from '@workspace/api-client-react';
import { ArrowRight, CircleHelp, Home as HomeIcon, MessageSquare, Search, Send, ShieldCheck, X } from 'lucide-react';
import valentinaAvatar from './assets/valentina-avatar-3d.jpg';
import valentinaAvatarBlink from './assets/valentina-avatar-3d-blink.jpg';
import wiseaiLogoMark from './assets/wiseai-logo-mark.png';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

const queryClient = new QueryClient();

type Tab = 'inicio' | 'mensajes' | 'ayuda';

type ChatTurn = { id: number; question: string; reply: LivechatReply | null };
const chatFallback = 'No encuentro una guía guardada para esa consulta. Prueba con otra palabra o elige una guía operativa.';
const chatStopWords = new Set(['como', 'donde', 'cuando', 'quiero', 'necesito', 'puedes', 'puedo', 'ayuda', 'favor', 'para', 'por', 'con', 'una', 'uno', 'unos', 'unas', 'que', 'del', 'los', 'las', 'el', 'la', 'un', 'mi', 'mis', 'me', 'se', 'es', 'en', 'y', 'o', 'a', 'de']);

function ValentinaPortrait({ className = '', label, testId }: { className?: string; label?: string; testId?: string }) {
  return (
    <span
      className={`valentina-portrait ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-testid={testId}
    >
      <img className="valentina-portrait__open" src={valentinaAvatar} alt="" aria-hidden="true" />
      <img className="valentina-portrait__blink" src={valentinaAvatarBlink} alt="" aria-hidden="true" />
    </span>
  );
}

function searchTokens(value: string) {
  return value.toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2 && !chatStopWords.has(token));
}

function findSavedReply(question: string, replies: LivechatReply[]) {
  const queryTokens = searchTokens(question);
  if (!queryTokens.length) return null;

  let bestMatch: LivechatReply | null = null;
  let bestScore = 0;
  for (const reply of replies) {
    const replyTokens = searchTokens(`${reply.category} ${reply.question}`);
    const score = queryTokens.filter((queryToken) => replyTokens.some((replyToken) => replyToken.startsWith(queryToken) || queryToken.startsWith(replyToken))).length;
    const requiredMatches = queryTokens.length <= 2 ? 1 : Math.ceil(queryTokens.length * 0.45);
    if (score >= requiredMatches && score > bestScore) {
      bestMatch = reply;
      bestScore = score;
    }
  }
  return bestMatch;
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

function ReplyCardSkeletons() {
  return (
    <div className="reply-skeleton-grid" role="status" aria-label="Cargando guías operativas" data-testid="loading-replies">
      {Array.from({ length: 4 }, (_, index) => (
        <div className="reply-skeleton" key={index} aria-hidden="true">
          <span className="skeleton-line skeleton-category" />
          <span className="skeleton-line skeleton-title" />
          <span className="skeleton-line skeleton-description" />
          <span className="skeleton-arrow" />
        </div>
      ))}
      <span className="sr-only">Cargando guías operativas…</span>
    </div>
  );
}

function PromptRowSkeletons() {
  return (
    <div className="prompt-skeleton-list" role="status" aria-label="Cargando accesos operativos" data-testid="loading-featured-replies">
      {Array.from({ length: 2 }, (_, index) => (
        <div className="prompt-skeleton" key={index} aria-hidden="true">
          <span className="skeleton-line skeleton-title" />
          <span className="skeleton-line skeleton-description" />
          <span className="skeleton-arrow" />
        </div>
      ))}
      <span className="sr-only">Cargando accesos operativos…</span>
    </div>
  );
}

function Home() {
  const [tab, setTab] = useState<Tab>('inicio');
  const [widgetOpen, setWidgetOpen] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [chatDraft, setChatDraft] = useState('');
  const [chatTurns, setChatTurns] = useState<ChatTurn[]>([]);
  const { data: replies, isLoading, isError, refetch } = useListLivechatReplies();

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
    setChatTurns((turns) => [...turns, { id: (turns.at(-1)?.id ?? 0) + 1, question: reply.question, reply }]);
    setTab('mensajes');
  };

  const sendChatDraft = () => {
    const question = chatDraft.trim();
    if (!question || isLoading || isError) return;
    const reply = findSavedReply(question, replies ?? []);
    setChatTurns((turns) => [...turns, { id: (turns.at(-1)?.id ?? 0) + 1, question, reply }]);
    setChatDraft('');
  };

  const renderLibrary = (compact = false) => (
    <>
      <div className="search-box">
        <Search size={17} aria-hidden="true" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar guía por tema u operación..."
          aria-label="Buscar guías operativas"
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
        <h3 className="subhead">{compact ? 'Guías disponibles' : 'Biblioteca operativa'}</h3>
        <span className="reply-count" data-testid="text-reply-count">{filteredReplies.length} {filteredReplies.length === 1 ? 'respuesta' : 'respuestas'}</span>
      </div>
      {isLoading ? <ReplyCardSkeletons /> : isError ? (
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
      {widgetOpen ? <section className="livechat" aria-label="Asistente de operaciones WiseAI">
        <header className="topbar">
          <div>
            <div className="brand-lockup">
              <img className="brand-mark" src={wiseaiLogoMark} alt="" aria-hidden="true" />
              <div><div className="brand-name">WISEAI</div><span className="brand-context">Logística · Operaciones</span></div>
            </div>
            <div className="assistant-intro">
              <h1>{tab === 'mensajes' ? 'Conversación operativa' : tab === 'ayuda' ? 'Soporte logístico' : 'Centro de operaciones'}</h1>
              <p>{tab === 'mensajes' ? 'Guías guardadas para tu equipo.' : 'Asistencia práctica para tu operación.'}</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="assistant-presence"><span className="online-dot" aria-hidden="true" /><span>Asistente disponible</span></div>
            <ValentinaPortrait className="avatar" label="Valentina, asistente colombiana de operaciones" testId="img-assistant-portrait" />
            <button type="button" className="widget-close" aria-label="Cerrar asistente" onClick={() => setWidgetOpen(false)} data-testid="button-close-widget"><X size={18} aria-hidden="true" /></button>
          </div>
        </header>

        <section className="main-area" aria-live="polite">
          {tab === 'inicio' && (
            <>
              <div className="section-heading">
                <div><span className="eyebrow">Asistencia logística</span><h2>¿Qué necesitas resolver?</h2><p>Guías operativas guardadas, listas para tu equipo.</p></div>
              </div>
              <div className="home-grid">
                <article className="welcome-card" data-testid="card-assistant-welcome">
                  <div className="welcome-copy">
                    <span className="eyebrow">Asistente WiseAI</span>
                    <h2>Valentina te orienta.</h2>
                    <p>Apoyo para cotizaciones, aduanas, embarques y documentos.</p>
                  </div>
                  <ValentinaPortrait className="portrait-large" />
                </article>
                <article className="surface quick-card">
                  <div className="quick-title"><h3>Accesos operativos</h3><span className="quiet-label">Guías destacadas</span></div>
                  {isLoading ? <PromptRowSkeletons /> : isError ? (
                    <div className="error-box" role="alert" data-testid="error-featured-replies"><span>No se pudieron cargar las preguntas.</span><button type="button" className="retry-button" onClick={() => void refetch()} data-testid="button-retry-featured">Reintentar</button></div>
                  ) : featuredReplies.length ? (
                    <div className="prompt-list" data-testid="list-featured-replies">
                      {featuredReplies.map((reply) => <button type="button" className="prompt-row" key={reply.id} onClick={() => chooseReply(reply)} data-testid={`button-featured-reply-${reply.id}`}><span className="prompt-copy"><small>{reply.category}</small>{reply.question}</span><ArrowRight size={15} className="prompt-arrow" aria-hidden="true" /></button>)}
                    </div>
                  ) : <EmptyState title="Tu biblioteca está lista" detail="Las guías guardadas aparecerán aquí." />}
                </article>
              </div>
              <div className="library-head" style={{ marginTop: 25 }}><h3 className="subhead">Explora guías operativas</h3><span className="reply-count">Busca por tema o proceso</span></div>
              {renderLibrary(true)}
            </>
          )}

          {tab === 'mensajes' && (
            <div className="message-layout" data-testid="panel-messages">
              <div className="section-heading">
                <div><span className="eyebrow">Mensajes con Valentina</span><h2>¿Qué necesitas resolver?</h2><p>Respuestas operativas guardadas por tu equipo.</p></div>
              </div>
              <div className="conversation-meta">
                <ValentinaPortrait className="meta-portrait" />
                <div><strong>Valentina · WiseAI</strong><span>Biblioteca operativa · Respuestas en texto</span></div>
                <span className="conversation-status"><i /> DISPONIBLE</span>
              </div>
              <div className="conversation-history" data-testid="chat-transcript" aria-live="polite">
                {chatTurns.length ? chatTurns.map((turn) => (
                  <div className="chat-turn" key={turn.id}>
                    <div className="question-bubble" data-testid={`text-chat-question-${turn.id}`}>{turn.question}</div>
                    <div className="assistant-response">
                      <ValentinaPortrait className="assistant-response-avatar" />
                      {turn.reply ? (
                        <article className="message-bubble" data-testid={`content-chat-answer-${turn.id}`}>
                          <span className="bubble-label">{turn.reply.category} · Guía guardada</span>
                          <p>{turn.reply.answer}</p>
                        </article>
                      ) : (
                        <article className="message-bubble chat-fallback" data-testid={`content-chat-fallback-${turn.id}`}>
                          <span className="bubble-label">WiseAI · Biblioteca operativa</span>
                          <p>{chatFallback}</p>
                        </article>
                      )}
                    </div>
                  </div>
                )) : (
                  <div className="chat-welcome" data-testid="chat-welcome">
                    <ValentinaPortrait className="chat-welcome-avatar" />
                    <h3>Hola, soy Valentina.</h3>
                    <p>Consulta las guías operativas que tu equipo ya tiene preparadas.</p>
                    {isLoading ? <PromptRowSkeletons /> : isError ? (
                      <div className="error-box" role="alert"><span>No se pudieron cargar las guías.</span><button type="button" className="retry-button" onClick={() => void refetch()} data-testid="button-retry-chat-guides">Reintentar</button></div>
                    ) : (
                      <div className="chat-suggestions" aria-label="Guías sugeridas">
                        {featuredReplies.map((reply) => <button type="button" key={reply.id} onClick={() => chooseReply(reply)} data-testid={`button-chat-suggestion-${reply.id}`}><span><small>{reply.category}</small>{reply.question}</span><ArrowRight size={14} aria-hidden="true" /></button>)}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); sendChatDraft(); }} data-testid="form-chat-composer">
                <input value={chatDraft} onChange={(event) => setChatDraft(event.target.value)} placeholder={isLoading ? 'Cargando guías operativas…' : 'Escribe tu consulta logística…'} aria-label="Escribe tu consulta logística" disabled={isLoading || isError} data-testid="input-chat-question" />
                <button type="submit" aria-label="Enviar consulta" disabled={!chatDraft.trim() || isLoading || isError} data-testid="button-send-chat-question"><Send size={16} aria-hidden="true" /></button>
                <span className="chat-composer-note">Respuestas de la biblioteca WiseAI</span>
              </form>
            </div>
          )}

          {tab === 'ayuda' && (
            <div className="help-panel" data-testid="panel-help">
              <div className="section-heading"><div><span className="eyebrow">Soporte de operaciones</span><h2>Guías para tu operación</h2><p>Procedimientos reutilizables para procesos frecuentes.</p></div></div>
              {renderLibrary()}
              <div className="help-note" data-testid="notice-help-content"><strong>Información preparada por el equipo.</strong> Cada respuesta proviene de una guía guardada; las consultas que no coinciden muestran un aviso sin generar contenido nuevo con IA.</div>
              <p className="accessibility-note"><ShieldCheck size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Puedes navegar los filtros y preguntas con el teclado. Los estados de carga y error se anuncian a lectores de pantalla.</p>
            </div>
          )}
        </section>

        <nav className="bottom-nav" aria-label="Secciones del asistente WiseAI">
          <button type="button" className={`nav-button ${tab === 'inicio' ? 'active' : ''}`} onClick={() => setTab('inicio')} aria-current={tab === 'inicio' ? 'page' : undefined} data-testid="button-tab-inicio"><HomeIcon aria-hidden="true" /><span>INICIO</span></button>
          <button type="button" className={`nav-button ${tab === 'mensajes' ? 'active' : ''}`} onClick={() => setTab('mensajes')} aria-current={tab === 'mensajes' ? 'page' : undefined} data-testid="button-tab-mensajes"><MessageSquare aria-hidden="true" /><span>MENSAJES</span></button>
          <button type="button" className={`nav-button ${tab === 'ayuda' ? 'active' : ''}`} onClick={() => setTab('ayuda')} aria-current={tab === 'ayuda' ? 'page' : undefined} data-testid="button-tab-ayuda"><CircleHelp aria-hidden="true" /><span>SOPORTE</span></button>
        </nav>
      </section> : (
        <div className="launcher-wrap">
          <button type="button" className="launcher-button" aria-label="Abrir asistente WiseAI" onClick={() => setWidgetOpen(true)} data-testid="button-open-widget">
            <img className="launcher-logo" src={wiseaiLogoMark} alt="" aria-hidden="true" />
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
