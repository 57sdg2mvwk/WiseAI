import { type ReactNode, useMemo, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { useListLivechatReplies, type LivechatReply } from '@workspace/api-client-react';
import { ArrowRight, Bell, BellRing, Calculator, CircleHelp, FileText, FolderOpen, Home as HomeIcon, MessageSquare, Search, Send, ShieldCheck, Ship, Volume2, VolumeX, X } from 'lucide-react';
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
const operationOrder = ['Cotizaciones', 'Aduana', 'Embarques', 'Documentos'];
const operationIcons = {
  Cotizaciones: Calculator,
  Aduana: ShieldCheck,
  Embarques: Ship,
  Documentos: FolderOpen,
};
const operationSummaries: Record<string, string> = {
  Cotizaciones: 'Crear y compartir',
  Aduana: 'Requisitos aduanales',
  Embarques: 'Seguimiento',
  Documentos: 'Buscar archivos',
};
const soundPreferenceKey = 'wiseai-message-sound';
const browserNotificationPreferenceKey = 'wiseai-browser-notifications';

function readBooleanPreference(key: string, fallback: boolean) {
  if (typeof window === 'undefined') return fallback;
  try {
    const stored = window.localStorage.getItem(key);
    return stored === null ? fallback : stored === 'true';
  } catch {
    return fallback;
  }
}

function saveBooleanPreference(key: string, value: boolean) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Private browsing may block storage; the current session preference still works.
  }
}

function playMessageChime() {
  if (typeof window === 'undefined' || !window.AudioContext) return false;
  try {
    const context = new window.AudioContext();
    const startAt = context.currentTime + 0.02;
    [784, 1046].forEach((frequency, index) => {
      const noteStart = startAt + index * 0.105;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, noteStart);
      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.035, noteStart + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.17);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + 0.18);
    });
    void context.resume().catch(() => { void context.close(); });
    window.setTimeout(() => { void context.close(); }, 450);
    return true;
  } catch {
    return false;
  }
}

function AssistantPortrait({ className = '', label, testId }: { className?: string; label?: string; testId?: string }) {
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

function OperationAreaSkeletons() {
  return (
    <div className="operation-grid" role="status" aria-label="Cargando procesos logísticos" data-testid="loading-operation-areas">
      {Array.from({ length: 4 }, (_, index) => (
        <div className="operation-skeleton" key={index} aria-hidden="true">
          <span className="operation-skeleton-icon" />
          <span className="operation-skeleton-copy"><i /><i /></span>
          <span className="operation-skeleton-arrow" />
        </div>
      ))}
      <span className="sr-only">Cargando áreas de operación…</span>
    </div>
  );
}

function SupportCategorySkeletons() {
  return (
    <div className="support-category-grid" role="status" aria-label="Cargando categorías de soporte" data-testid="loading-support-categories">
      {Array.from({ length: 4 }, (_, index) => <div className="support-category-skeleton" key={index} aria-hidden="true"><i /><b /><span /></div>)}
      <span className="sr-only">Cargando categorías de soporte…</span>
    </div>
  );
}

function Home() {
  const nextTurnId = useRef(0);
  const [tab, setTab] = useState<Tab>('inicio');
  const [widgetOpen, setWidgetOpen] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(() => typeof window !== 'undefined' && 'AudioContext' in window && readBooleanPreference(soundPreferenceKey, true));
  const [browserNotificationsEnabled, setBrowserNotificationsEnabled] = useState(() => readBooleanPreference(browserNotificationPreferenceKey, false) && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted');
  const [browserNotificationPermission, setBrowserNotificationPermission] = useState<NotificationPermission | 'unsupported'>(() => typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported');
  const [notificationSettingsOpen, setNotificationSettingsOpen] = useState(false);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [newMessageNotice, setNewMessageNotice] = useState<{ id: number; category: string } | null>(null);
  const [browserNotificationError, setBrowserNotificationError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [chatDraft, setChatDraft] = useState('');
  const [chatTurns, setChatTurns] = useState<ChatTurn[]>([]);
  const { data: replies, isLoading, isError, refetch } = useListLivechatReplies();

  const operationAreas = useMemo(() => {
    const counts = new Map<string, number>();
    for (const reply of replies ?? []) counts.set(reply.category, (counts.get(reply.category) ?? 0) + 1);
    return Array.from(counts, ([name, count]) => ({ name, count })).sort((a, b) => {
      const aOrder = operationOrder.indexOf(a.name);
      const bOrder = operationOrder.indexOf(b.name);
      if (aOrder === -1 && bOrder === -1) return a.name.localeCompare(b.name, 'es');
      if (aOrder === -1) return 1;
      if (bOrder === -1) return -1;
      return aOrder - bOrder;
    });
  }, [replies]);
  const filteredReplies = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('es');
    return (replies ?? []).filter((reply) => {
      const matchesCategory = category === 'Todas' || reply.category === category;
      const matchesSearch = !term || `${reply.question} ${reply.answer} ${reply.category}`.toLocaleLowerCase('es').includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [replies, search, category]);
  const featuredReplies = useMemo(() => {
    const seenCategories = new Set<string>();
    return (replies ?? []).filter((reply) => {
      if (seenCategories.has(reply.category)) return false;
      seenCategories.add(reply.category);
      return true;
    }).slice(0, 3);
  }, [replies]);

  const markMessagesRead = () => {
    setUnreadMessageCount(0);
    setNewMessageNotice(null);
  };

  const notifyNewMessage = (reply: LivechatReply | null, turnId: number) => {
    setNewMessageNotice({ id: turnId, category: reply?.category ?? 'Biblioteca operativa' });
    setUnreadMessageCount((count) => count + 1);
    if (soundEnabled) playMessageChime();
    if (browserNotificationsEnabled && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const notification = new Notification('Nueva respuesta de Stephanie', {
          body: 'Tu respuesta de la biblioteca operativa está lista.',
          icon: wiseaiLogoMark,
          tag: `wiseai-message-${turnId}`,
        });
        notification.onclick = () => {
          window.focus();
          setWidgetOpen(true);
          setTab('mensajes');
          markMessagesRead();
          notification.close();
        };
      } catch {
        setBrowserNotificationPermission(Notification.permission);
      }
    }
  };

  const addAssistantTurn = (question: string, reply: LivechatReply | null) => {
    const id = ++nextTurnId.current;
    setChatTurns((turns) => [...turns, { id, question, reply }]);
    notifyNewMessage(reply, id);
  };

  const toggleSound = () => {
    const nextValue = !soundEnabled;
    setSoundEnabled(nextValue);
    saveBooleanPreference(soundPreferenceKey, nextValue);
  };

  const toggleBrowserNotifications = async () => {
    setBrowserNotificationError('');
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserNotificationPermission('unsupported');
      return;
    }
    if (browserNotificationsEnabled) {
      setBrowserNotificationsEnabled(false);
      saveBooleanPreference(browserNotificationPreferenceKey, false);
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setBrowserNotificationPermission(permission);
      const enabled = permission === 'granted';
      setBrowserNotificationsEnabled(enabled);
      saveBooleanPreference(browserNotificationPreferenceKey, enabled);
    } catch {
      setBrowserNotificationError('No se pudo solicitar el permiso. Revisa la configuración del navegador.');
    }
  };

  const chooseReply = (reply: LivechatReply) => {
    addAssistantTurn(reply.question, reply);
    setTab('mensajes');
  };

  const openCategory = (name: string) => {
    setSearch('');
    setCategory(name);
    setTab('ayuda');
  };

  const openLibrary = () => {
    setCategory('Todas');
    setTab('ayuda');
  };

  const sendChatDraft = () => {
    const question = chatDraft.trim();
    if (!question || isLoading || isError) return;
    const reply = findSavedReply(question, replies ?? []);
    addAssistantTurn(question, reply);
    setChatDraft('');
  };

  const renderLibrary = () => (
    <>
      <div className="search-box">
        <Search size={17} aria-hidden="true" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por tema, proceso o guía..."
          aria-label="Buscar guías operativas"
          data-testid="input-search-replies"
        />
      </div>
      <section className="support-processes" aria-labelledby="support-process-title">
        <div className="support-process-head">
          <div><span className="eyebrow">Explora por proceso</span><h3 id="support-process-title">Categorías operativas</h3></div>
          <button type="button" className={`support-view-all ${category === 'Todas' ? 'active' : ''}`} onClick={() => setCategory('Todas')} aria-pressed={category === 'Todas'} data-testid="filter-category-todas">Ver todas <ArrowRight size={13} aria-hidden="true" /></button>
        </div>
        {isLoading ? <SupportCategorySkeletons /> : !isError && operationAreas.length > 0 ? (
          <div className="support-category-grid" role="group" aria-label="Filtrar guías por categoría" data-testid="filter-reply-categories">
            {operationAreas.map(({ name, count }) => {
              const AreaIcon = operationIcons[name as keyof typeof operationIcons] ?? FileText;
              const slug = name.toLocaleLowerCase('es').replace(/[^a-z0-9]+/g, '-');
              return (
                <button
                  type="button"
                  className={`support-category-card ${category === name ? 'active' : ''}`}
                  key={name}
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                  data-testid={`filter-category-${slug}`}
                >
                  <span className="support-category-icon"><AreaIcon size={16} aria-hidden="true" /></span>
                  <strong>{name}</strong>
                  <span className="support-category-count">{count} {count === 1 ? 'guía' : 'guías'}</span>
                  <small>{operationSummaries[name] ?? 'Guías operativas'}</small>
                </button>
              );
            })}
          </div>
        ) : null}
      </section>
      <div className="library-head support-library-head">
        <div><span className="eyebrow">{category === 'Todas' ? 'Biblioteca operativa' : `Proceso · ${category}`}</span><h3 className="subhead">{category === 'Todas' ? 'Guías disponibles' : `Guías de ${category}`}</h3></div>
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
            </div>
          </div>
          <div className="header-actions">
            <div className="assistant-presence"><span className="online-dot" aria-hidden="true" /><span>Asistente disponible</span></div>
            <button
              type="button"
              className={`notification-trigger ${unreadMessageCount ? 'has-unread' : ''}`}
              aria-label={`Preferencias de notificación${unreadMessageCount ? `, ${unreadMessageCount} mensajes nuevos` : ''}`}
              aria-expanded={notificationSettingsOpen}
              aria-controls="notification-settings"
              onClick={() => setNotificationSettingsOpen((open) => !open)}
              data-testid="button-notification-settings"
            >
              {unreadMessageCount ? <BellRing size={15} aria-hidden="true" /> : <Bell size={15} aria-hidden="true" />}
              {unreadMessageCount > 0 && <span className="notification-count">{unreadMessageCount > 9 ? '9+' : unreadMessageCount}</span>}
            </button>
            <AssistantPortrait className="avatar" label="Stephanie, ejecutiva IA de WiseAI" testId="img-assistant-portrait" />
            <button type="button" className="widget-close" aria-label="Minimizar asistente" title="Minimizar asistente" onClick={() => { setNotificationSettingsOpen(false); setWidgetOpen(false); }} data-testid="button-close-widget"><X size={18} aria-hidden="true" /></button>
          </div>
          {notificationSettingsOpen && (
            <div className="notification-settings" id="notification-settings" role="dialog" aria-label="Preferencias de notificación" data-testid="notification-settings">
              <div className="notification-settings-head">
                <div><strong>Avisos de WiseAI</strong><span>Recibe una señal cuando llegue una respuesta.</span></div>
                <button type="button" aria-label="Cerrar preferencias" onClick={() => setNotificationSettingsOpen(false)}><X size={15} aria-hidden="true" /></button>
              </div>
              <div className="notification-option">
                <span className="notification-option-icon"><Volume2 size={15} aria-hidden="true" /></span>
                <span className="notification-option-copy"><strong>Sonido de mensajes</strong><small>{typeof window !== 'undefined' && 'AudioContext' in window ? 'Tono breve, sin voz.' : 'No disponible en este navegador.'}</small></span>
                <button type="button" className={`notification-switch ${soundEnabled ? 'on' : ''}`} role="switch" aria-checked={soundEnabled} aria-label="Sonido de nuevos mensajes" onClick={toggleSound} disabled={typeof window === 'undefined' || !('AudioContext' in window)} data-testid="switch-message-sound"><span /></button>
              </div>
              <div className="notification-option">
                <span className="notification-option-icon"><Bell size={15} aria-hidden="true" /></span>
                <span className="notification-option-copy"><strong>Avisos del navegador</strong><small>
                  {browserNotificationError || (browserNotificationPermission === 'unsupported' ? 'No disponible en este navegador.' :
                    browserNotificationPermission === 'denied' ? 'Permiso bloqueado en el navegador.' :
                      browserNotificationsEnabled ? 'Avisos del sistema activados.' :
                        browserNotificationPermission === 'granted' ? 'Permiso concedido; puedes activarlos.' : 'Solicita permiso al activarlos.')}
                </small></span>
                <button
                  type="button"
                  className={`notification-switch ${browserNotificationsEnabled ? 'on' : ''}`}
                  role="switch"
                  aria-checked={browserNotificationsEnabled}
                  aria-label="Avisos del navegador"
                  onClick={() => void toggleBrowserNotifications()}
                  disabled={browserNotificationPermission === 'unsupported' || browserNotificationPermission === 'denied'}
                  data-testid="switch-browser-notifications"
                ><span /></button>
              </div>
              <p className="notification-settings-note"><VolumeX size={12} aria-hidden="true" /> Puedes desactivar el sonido cuando quieras.</p>
            </div>
          )}
        </header>

        <section className="main-area" aria-live="polite">
          {tab === 'inicio' && (
            <>
              <div className="section-heading">
                <div><span className="eyebrow">Asistencia para tu operación</span><h2>¿Qué necesitas resolver?</h2><p>Encuentra orientación por proceso logístico.</p></div>
              </div>
              <div className="home-grid">
                <article className="welcome-card" data-testid="card-assistant-welcome">
                  <div className="welcome-copy">
                    <span className="eyebrow">Asistente de operaciones</span>
                    <h2>Stephanie te orienta.</h2>
                    <p>Guías prácticas para cotizaciones, aduana, embarques y documentos.</p>
                  </div>
                  <AssistantPortrait className="portrait-large" />
                </article>
              </div>
              <section className="operation-section" aria-labelledby="operation-section-title">
                <div className="operation-section-head">
                  <div><span className="eyebrow">Por proceso</span><h3 id="operation-section-title">¿Dónde necesitas apoyo?</h3></div>
                  <span className="reply-count">{replies?.length ?? 0} guías</span>
                </div>
                {isLoading ? <OperationAreaSkeletons /> : isError ? (
                  <div className="error-box operation-error" role="alert" data-testid="error-operation-areas">
                    <span>No pudimos cargar las guías de operación.</span>
                    <button type="button" className="retry-button" onClick={() => void refetch()} data-testid="button-retry-operation-areas">Reintentar</button>
                  </div>
                ) : operationAreas.length ? (
                  <div className="operation-grid" data-testid="list-operation-areas">
                    {operationAreas.map(({ name, count }) => {
                      const AreaIcon = operationIcons[name as keyof typeof operationIcons] ?? FileText;
                      const slug = name.toLocaleLowerCase('es').replace(/[^a-z0-9]+/g, '-');
                      return (
                        <button type="button" className="operation-card" key={name} onClick={() => openCategory(name)} aria-label={`${name}: ${operationSummaries[name] ?? 'guías disponibles'}, ${count} ${count === 1 ? 'guía guardada' : 'guías guardadas'}`} data-testid={`button-operation-${slug}`}>
                          <span className="operation-icon"><AreaIcon size={15} aria-hidden="true" /></span>
                          <span className="operation-copy"><strong>{name}</strong><small>{operationSummaries[name] ?? 'Guías disponibles'}</small></span>
                          <span className="operation-count" aria-hidden="true">{count}</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState title="Aún no hay guías operativas" detail="Las áreas disponibles aparecerán cuando tu equipo guarde sus respuestas." />
                )}
              </section>
              {!isError && (
                <article className="surface quick-card quick-card--home">
                  <div className="quick-title">
                    <div><h3>Empieza con una guía</h3><span className="quiet-label">Respuestas preparadas por tu equipo</span></div>
                    <button type="button" className="home-library-link" onClick={openLibrary} data-testid="button-open-guide-library">Ver biblioteca <ArrowRight size={13} aria-hidden="true" /></button>
                  </div>
                  {isLoading ? <PromptRowSkeletons /> : featuredReplies.length ? (
                    <div className="prompt-list" data-testid="list-featured-replies">
                      {featuredReplies.slice(0, 2).map((reply) => <button type="button" className="prompt-row" key={reply.id} onClick={() => chooseReply(reply)} data-testid={`button-featured-reply-${reply.id}`}><span className="prompt-copy"><small>{reply.category}</small>{reply.question}</span><ArrowRight size={15} className="prompt-arrow" aria-hidden="true" /></button>)}
                    </div>
                  ) : <EmptyState title="Tu biblioteca está lista" detail="Las guías guardadas aparecerán aquí." />}
                </article>
              )}
            </>
          )}

          {tab === 'mensajes' && (
            <div className="message-layout" data-testid="panel-messages">
              <div className="section-heading">
                <div><span className="eyebrow">Mensajes con Stephanie</span><h2>¿Qué necesitas resolver?</h2><p>Respuestas operativas guardadas por tu equipo.</p></div>
              </div>
              <div className="conversation-meta">
                <AssistantPortrait className="meta-portrait" />
                <div><strong>Stephanie · Ejecutiva IA</strong><span>Biblioteca operativa · Respuestas en texto</span></div>
                <span className="conversation-status"><i /> IA DISPONIBLE</span>
              </div>
              {newMessageNotice && (
                <div className="message-notice" role="status" aria-live="polite" data-testid="message-notification">
                  <span className="message-notice-icon"><BellRing size={15} aria-hidden="true" /></span>
                  <span className="message-notice-copy"><strong>Nueva respuesta de Stephanie</strong><small>{newMessageNotice.category} · {unreadMessageCount > 1 ? `${unreadMessageCount} mensajes sin leer` : 'Ahora'}</small></span>
                  <button type="button" onClick={markMessagesRead} aria-label="Marcar mensajes como leídos" data-testid="button-mark-messages-read">Leído</button>
                </div>
              )}
              <div className="conversation-history" data-testid="chat-transcript" aria-live="polite">
                {chatTurns.length ? chatTurns.map((turn) => (
                  <div className="chat-turn" key={turn.id}>
                    <div className="question-bubble" data-testid={`text-chat-question-${turn.id}`}>{turn.question}</div>
                    <div className="assistant-response">
                      <AssistantPortrait className="assistant-response-avatar" />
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
                    <AssistantPortrait className="chat-welcome-avatar" />
                    <h3>Hola, soy Stephanie.</h3>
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
              <div className="section-heading support-heading"><div><span className="eyebrow">Soporte de operaciones</span><h2>Encuentra una guía</h2><p>Orientación guardada para cada proceso logístico.</p></div></div>
              {renderLibrary()}
              <div className="help-note" data-testid="notice-help-content"><ShieldCheck size={16} aria-hidden="true" /><p><strong>Información preparada por tu equipo.</strong><span>Las respuestas vienen de guías guardadas; si una consulta no coincide, Stephanie lo indicará sin generar información nueva.</span></p></div>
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
          <button type="button" className={`launcher-button ${unreadMessageCount ? 'has-unread' : ''}`} aria-label={`Abrir asistente WiseAI${unreadMessageCount ? `, ${unreadMessageCount} mensajes nuevos` : ''}`} onClick={() => { if (unreadMessageCount) setTab('mensajes'); setWidgetOpen(true); }} data-testid="button-open-widget">
            <img className="launcher-logo" src={wiseaiLogoMark} alt="" aria-hidden="true" />
          </button>
          {unreadMessageCount > 0 ? <span className="launcher-unread-badge" aria-hidden="true">{unreadMessageCount > 9 ? '9+' : unreadMessageCount}</span> : <span className="launcher-status" aria-hidden="true" />}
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
