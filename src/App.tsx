import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { BrowserRouter, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  Archive, ArrowDownToLine, ArrowLeftRight, ArrowUpRight, Bell, BookOpen, Building2, CalendarDays,
  CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, FilePlus2, FileSearch, FileText,
  Filter, History, Home as HomeIcon, LogOut, Mail, Menu, MoreHorizontal, Pencil, Plus, RotateCcw, Search,
  Settings, ShieldCheck, Trash2, UserCircle2, Users, X, Eye, Clock3, AlertTriangle, Paperclip, Download, Moon, Sun, EyeOff, Lock, Loader2,
} from 'lucide-react';
import logo from '/assets/sonatrach-logo-.png';

type PageKey = 'home' | 'incoming' | 'outgoing' | 'transmission' | 'search' | 'archive' | 'services' | 'users' | 'history' | 'settings';
type TypeCourrier = 'Arrivée' | 'Départ';
type MailItem = {
  id: number;
  reference: string;
  subject: string;
  sender: string;
  recipient: string;
  service: string;
  date: string;
  priority: 'Normale' | 'Urgente';
  status: 'Nouveau' | 'En cours' | 'Traité' | 'Archivé';
  format: 'Électronique' | 'Papier';
  type: TypeCourrier;
  confidential: boolean;
  observations?: string;
};

const initialMails: MailItem[] = [
  { id: 1, reference: '0048/SG/2026', subject: 'Plan d’action et suivi des recommandations', sender: 'Direction Générale', recipient: 'Direction des Opérations', service: 'Opérations', date: '2026-11-13', priority: 'Urgente', status: 'En cours', format: 'Électronique', type: 'Arrivée', confidential: false },
  { id: 2, reference: '0047/DRH/2026', subject: 'Mise à jour de la situation administrative', sender: 'Direction des Ressources Humaines', recipient: 'Direction Générale', service: 'Ressources humaines', date: '2026-11-12', priority: 'Normale', status: 'Nouveau', format: 'Électronique', type: 'Arrivée', confidential: false },
  { id: 3, reference: '0046/DAJ/2026', subject: 'Avis juridique relatif au marché cadre', sender: 'Direction des Affaires Juridiques', recipient: 'Direction Achats', service: 'Affaires juridiques', date: '2026-11-11', priority: 'Urgente', status: 'Traité', format: 'Papier', type: 'Arrivée', confidential: true },
  { id: 4, reference: '0045/INF/2026', subject: 'Demande de mutation', sender: 'Karim Bensaïd', recipient: 'Direction RH', service: 'Ressources humaines', date: '2026-11-10', priority: 'Normale', status: 'Nouveau', format: 'Papier', type: 'Arrivée', confidential: false },
  { id: 5, reference: '0039/COM/2026', subject: 'Notification de renouvellement du partenariat', sender: 'Sonatrach', recipient: 'Groupe énergétique national', service: 'Commercial', date: '2026-11-09', priority: 'Normale', status: 'Archivé', format: 'Électronique', type: 'Départ', confidential: false },
  { id: 6, reference: '0038/OPR/2026', subject: 'Convocation réunion de coordination', sender: 'Direction des Opérations', recipient: 'Direction Générale', service: 'Opérations', date: '2026-11-08', priority: 'Urgente', status: 'Traité', format: 'Électronique', type: 'Départ', confidential: false },
  { id: 7, reference: '0037/FIN/2026', subject: 'État prévisionnel des engagements', sender: 'Direction Finance', recipient: 'Direction Générale', service: 'Finance', date: '2026-11-07', priority: 'Normale', status: 'En cours', format: 'Électronique', type: 'Départ', confidential: true },
  { id: 8, reference: '0036/HSE/2026', subject: 'Rapport mensuel HSE - octobre 2026', sender: 'Direction HSE', recipient: 'Direction des Opérations', service: 'HSE', date: '2026-11-06', priority: 'Normale', status: 'Archivé', format: 'Papier', type: 'Arrivée', confidential: false },
];

const navItems: { key: PageKey; label: string; icon: typeof HomeIcon }[] = [
  { key: 'home', label: 'Accueil', icon: HomeIcon },
  { key: 'incoming', label: 'Courrier Arrivée', icon: ArrowDownToLine },
  { key: 'outgoing', label: 'Courrier Départ', icon: ArrowUpRight },
  { key: 'transmission', label: 'Transmission', icon: ArrowLeftRight },
  { key: 'search', label: 'Recherche Avancée', icon: FileSearch },
  { key: 'archive', label: 'Archivage', icon: Archive },
  { key: 'services', label: 'Gestion des Départements', icon: Building2 },
  { key: 'users', label: 'Gestion des Utilisateurs', icon: Users },
  { key: 'history', label: 'Historique', icon: History },
  { key: 'settings', label: 'Paramètres', icon: Settings },
];

const normalizeType = (value: string): TypeCourrier => (value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase().startsWith('arriv') ? 'Arrivée' : 'Départ');
const loadMails = (): MailItem[] => {
  try {
    const saved = JSON.parse(localStorage.getItem('courriers-mails-v2') || '');
    return Array.isArray(saved) ? saved.map((m: MailItem) => ({ ...m, type: normalizeType(String(m.type)) })) : initialMails;
  } catch {
    return initialMails;
  }
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<ProtectedApp />} />
      </Routes>
    </BrowserRouter>
  );
}

function Login() {
  const navigate = useNavigate();
  const [user, setUser] = useState('admin@sonatrach.dz');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (loading) return; 
    setError('');
    setLoading(true);
    //  à remplacer plus tard par l'appel à l'API PHP
    window.setTimeout(() => {
      if (!user || password !== 'Sonatrach2003') {
        setError('Identifiants incorrects');
        setLoading(false);
        return;
      }
      localStorage.setItem('courriers-auth', 'true');
      navigate('/home');
    }, 900);
  };

  return (
    <main className="login-page">
      <div className="login-bg" aria-hidden="true">
  <span className="login-circle c1" />
  </div>

      <section className="login-card">
        <div className="login-logo"><img src={logo} alt="Logo Sonatrach" /></div>
        <div className="login-heading">
          <h2>Bienvenue</h2>
          <p>Connectez-vous à votre espace courrier.</p>
          <span className="login-accent" />
        </div>

        <form onSubmit={submit} className="login-form">
          <label>Identifiant professionnel
            <div className="field">
              <Mail size={17} />
              <input value={user} onChange={(e) => setUser(e.target.value)} placeholder="nom@sonatrach.dz" autoComplete="username" />
            </div>
          </label>
          <label>Mot de passe
            <div className={`field ${error ? 'invalid' : ''}`}>
              <Lock size={17} />
              <input
                type={show ? 'text' : 'password'} value={password} placeholder="••••••••" autoComplete="current-password"
                onChange={(e) => { setPassword(e.target.value); if (error) setError(''); }}
              />
              <button type="button" className="eye-button" onClick={() => setShow(!show)} title={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          <div className="login-options">
            <label className="checkbox"><input type="checkbox" /> <span>Se souvenir de moi</span></label>
            <button type="button" className="text-button">Mot de passe oublié ?</button>
          </div>
          {error && (
            <div className="login-error" role="alert">
              <AlertTriangle size={18} />
              <div><strong>{error}</strong><span>Vérifiez votre mot de passe puis réessayez.</span></div>
            </div>
          )}
          <button className="login-button" type="submit" disabled={loading}>
            {loading
              ? <><Loader2 size={18} className="login-spin" /> Connexion en cours...</>
              : <>Se connecter <ArrowUpRight size={18} /></>}
          </button>
        </form>
      </section>

      <p className="login-footer">© Sonatrach 2026 · Accès réservé aux collaborateurs autorisés</p>
    </main>
  );
}

function ProtectedApp() {
  const auth = localStorage.getItem('courriers-auth');
  return auth ? <MainLayout /> : <Navigate to="/login" replace />;
}

function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('courriers-theme') === 'dark');
  const [mails, setMails] = useState<MailItem[]>(loadMails);
  const [toast, setToast] = useState('');
  const current = (location.pathname.slice(1) || 'home') as PageKey;
  useEffect(() => {
  setProfileMenu(false);
  setNotifications(false);
}, [location.pathname]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem('courriers-theme', next ? 'dark' : 'light');
  };
  const changeMails = (next: MailItem[]) => { setMails(next); localStorage.setItem('courriers-mails-v2', JSON.stringify(next)); };
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600); };
  const logout = () => { localStorage.removeItem('courriers-auth'); navigate('/login'); };

  return (
    <div className={`app-shell ${dark ? 'dark' : ''}`}>
      <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        <div className="brand">
          <img src={logo} alt="Sonatrach" />
          <div className="brand-text"><strong>SONATRACH</strong><span>Gestion des Courriers</span></div>
          <button className="collapse-button" onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}</button>
        </div>
        <div className="workspace-label">MENU PRINCIPALE</div>
        <nav>
          {navItems.map(({ key, label, icon: Icon }) => (
            <NavLink key={key} to={`/${key}`} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title={label}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card"><ShieldCheck size={17} /><div><strong>Données sécurisées</strong><span>Session active</span></div></div>
          <button className="logout-button" onClick={logout}><LogOut size={18} /><span>Déconnexion</span></button>
        </div>
      </aside>

      <div className="content-shell">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={21} /></button>
          <div className="breadcrumb">
            <strong>GESTION ÉLECTRONIQUE DES COURRIERS</strong><ChevronRight size={12} />
            <span>{navItems.find((item) => item.key === current)?.label || 'Accueil'}</span>
          </div>
          
      <div className="top-actions">
        <button className="icon-button theme-button" onClick={toggleTheme} title={dark ? 'Mode jour' : 'Mode nuit'}>
          {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        <button className="icon-button notification-button" onClick={() => { setNotifications(!notifications); setProfileMenu(false); }}><Bell size={17} /><i /></button>
      <div className="profile-wrap">
       <button className="profile" onClick={() => { setProfileMenu(!profileMenu); setNotifications(false); }}>
      <UserCircle2 size={20} strokeWidth={1.5} className="profile-icon" />
      <div className="profile-copy"><strong>KHADIDJA BELOGBANE</strong><span>Administrateur</span></div>
      <ChevronDown size={17} />
       </button>
    {profileMenu && (
      <>
        <div className="dropdown-backdrop" onClick={() => setProfileMenu(false)} />
        <div className="dropdown-menu profile-menu">
          <button onClick={() => navigate('/settings')}><UserCircle2 size={17} /><div><strong>Mon profil</strong><span>Informations personnelles</span></div></button>
          <button className="danger" onClick={logout}><LogOut size={17} /><div><strong>Déconnexion</strong><span>Fermer la session</span></div></button>
        </div>
      </>
    )}
  </div>
</div>  
          {notifications && (
            <div className="notification-popover">
              <div className="popover-title"><strong>Notifications</strong><span>3 nouvelles</span></div>
              <Notification text="Un courrier urgent vous est assigné" time="Il y a 12 min" />
              <Notification text="Transmission confirmée · 0048/SG/2026" time="Il y a 38 min" />
              <Notification text="Votre rapport mensuel est disponible" time="Hier" />
            </div>
          )}
        </header>

        <main className="page-content">
          <Routes>
            {}
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage mails={mails} onNavigate={navigate} onChange={changeMails} notify={notify} />} />
            {}
            <Route path="/incoming" element={<MailPage key="in" type="Arrivée" mails={mails} onChange={changeMails} notify={notify} />} />
            <Route path="/outgoing" element={<MailPage key="out" type="Départ" mails={mails} onChange={changeMails} notify={notify} />} />
            <Route path="/search" element={<AdvancedSearch mails={mails} />} />
            <Route path="/transmission" element={<Transmission mails={mails} notify={notify} />} />
            <Route path="/archive" element={<ArchivePage mails={mails} onChange={changeMails} notify={notify} />} />
            <Route path="/services" element={<Departments />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </main>
      </div>

      {toast && (
        <div className="toast"><CheckCircle2 size={18} /><span>{toast}</span><button onClick={() => setToast('')}><X size={15} /></button></div>
      )}
    </div>
  );
}

function Notification({ text, time }: { text: string; time: string }) {
  return <div className="notification-item"><span className="notification-dot" /><div><p>{text}</p><small>{time}</small></div></div>;
}

function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-header"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function StatCard({ label, value, trend, icon: Icon, color }: { label: string; value: string; trend: string; icon: typeof Mail; color: string }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}><Icon size={20} /></div>
      <div className="stat-content"><span>{label}</span><strong>{value}</strong><small className={trend.startsWith('+') ? 'positive' : ''}>{trend}</small></div>
      <MoreHorizontal size={18} className="stat-more" />
    </div>
  );
}

function HomePage({ mails, onNavigate, onChange, notify }: { mails: MailItem[]; onNavigate: (to: string) => void; onChange: (mails: MailItem[]) => void; notify: (message: string) => void }) {
  const [newMenu, setNewMenu] = useState(false);
  const firstName = 'Khadidja'; // À remplacer plus tard par l'utilisateur connecté (API)
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const total = mails.length;
  const incoming = mails.filter((m) => m.type === 'Arrivée').length;
  const outgoing = mails.filter((m) => m.type === 'Départ').length;
  const todo = mails
    .filter((m) => m.status === 'Nouveau' || m.status === 'En cours')
    .sort((a, b) => Number(b.priority === 'Urgente') - Number(a.priority === 'Urgente') || b.date.localeCompare(a.date));

  const markTreated = (mail: MailItem) => {
    onChange(mails.map((m) => (m.id === mail.id ? { ...m, status: 'Traité' } : m)));
    notify(`Le courrier ${mail.reference} a été marqué comme traité`);
  };
  const createMail = (to: string) => { setNewMenu(false); onNavigate(to); };

  const openMail = (mail: MailItem) => onNavigate(`${mail.type === 'Arrivée' ? '/incoming' : '/outgoing'}?view=${mail.id}`);

  return (
    <>
      <PageHeader
        eyebrow="MON ESPACE" title="Accueil" description={`Bonjour ${firstName}, nous sommes le ${today}.`}
        action={
          <div className="header-actions">
            <button className="secondary-button" onClick={() => onNavigate('/search')}><FileSearch size={17} /> Recherche avancée</button>
            <div className="dropdown">
              <button className="primary-button" onClick={() => setNewMenu(!newMenu)}><Plus size={18} /> Nouveau courrier <ChevronDown size={16} /></button>
              {newMenu && (
                <>
                  <div className="dropdown-backdrop" onClick={() => setNewMenu(false)} />
                  <div className="dropdown-menu">
                    <button onClick={() => createMail('/incoming?new=1')}><ArrowDownToLine size={17} /><div><strong>Courrier Arrivée</strong><span>Enregistrer un courrier reçu</span></div></button>
                    <button onClick={() => createMail('/outgoing?new=1')}><ArrowUpRight size={17} /><div><strong>Courrier Départ</strong><span>Enregistrer un courrier envoyé</span></div></button>
                  </div>
                </>
              )}
            </div>
          </div>
        }
      />

      <div className="stats-grid">
        <StatCard label="Total des courriers" value={String(total).padStart(2, '0')} trend="+12,4% ce mois" icon={Mail} color="blue" />
        <StatCard label="Courrier Arrivée" value={String(incoming).padStart(2, '0')} trend="+8,2% ce mois" icon={ArrowDownToLine} color="orange" />
        <StatCard label="Courrier Départ" value={String(outgoing).padStart(2, '0')} trend="+5,6% ce mois" icon={ArrowUpRight} color="sky" />
        <StatCard label="À traiter" value={String(todo.length).padStart(2, '0')} trend="Nécessitent votre attention" icon={Clock3} color="red" />
      </div>

      <div className="lower-grid">
        <section className="panel">
          <div className="panel-header">
            <div><h3>Courriers récents</h3><p>Les dernières correspondances enregistrées</p></div>
            <button className="link-button" onClick={() => onNavigate('/incoming')}>Voir tout <ChevronRight size={15} /></button>
          </div>
          <MailTable mails={mails.slice(0, 5)} compact />
        </section>
        <aside className="panel activity-panel">
          <div className="panel-header"><div><h3>Activité récente</h3><p>Les dernières actions</p></div></div>
          <div className="activity-list">
            <Activity icon={CheckCircle2} color="green" text="Courrier traité" sub="0046/DAJ/2026 · Il y a 18 min" />
            <Activity icon={ArrowLeftRight} color="blue" text="Transmission effectuée" sub="0048/SG/2026 · Il y a 38 min" />
            <Activity icon={FilePlus2} color="orange" text="Nouveau courrier ajouté" sub="0047/DRH/2026 · Il y a 1 h" />
            <Activity icon={Archive} color="gray" text="Courrier archivé" sub="0039/COM/2026 · Hier à 16:42" />
          </div>
        </aside>
      </div>

      <section className="panel home-recent">
        <div className="panel-header">
          <div><h3>À traiter aujourd’hui</h3><p>Courriers urgents ou nouveaux en attente d’une action</p></div>
          <span className="todo-count">{todo.length}</span>
        </div>
        <div className="todo-list">
          {todo.length === 0 && <p className="todo-empty"><CheckCircle2 size={18} /> Tout est à jour, aucun courrier en attente.</p>}
          {todo.slice(0, 5).map((mail) => (
            <div className="todo-item" key={mail.id}>
              <div className="todo-main">
                <strong>{mail.subject}</strong>
                <span>{mail.reference} · {mail.type} · {mail.sender}</span>
              </div>
              <span className={`priority ${mail.priority === 'Urgente' ? 'urgent' : ''}`}>{mail.priority}</span>
              <StatusBadge status={mail.status} />
              <div className="todo-actions">
                <button className="secondary-button" onClick={() => openMail(mail)}><Eye size={15} /> Ouvrir</button>
                <button className="primary-button" onClick={() => markTreated(mail)}><CheckCircle2 size={15} /> Traiter</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Activity({ icon: Icon, color, text, sub }: { icon: typeof CheckCircle2; color: string; text: string; sub: string }) {
  return <div className="activity"><div className={`activity-icon ${color}`}><Icon size={16} /></div><div><strong>{text}</strong><span>{sub}</span></div></div>;
}

function MailPage({ type, mails, onChange, notify }: { type: TypeCourrier; mails: MailItem[]; onChange: (mails: MailItem[]) => void; notify: (message: string) => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const viewId = Number(params.get('view'));

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Tous les statuts');
  const [priority, setPriority] = useState('Toutes les priorités');
  const [selected, setSelected] = useState<MailItem | null>(() => mails.find((m) => m.id === viewId && m.type === type) ?? null);
  const [modal, setModal] = useState<'add' | 'edit' | 'view' | null>(() => (params.get('new') === '1' ? 'add' : selected ? 'view' : null));

  const closeModal = () => {
    setModal(null);
    if (location.search) navigate(location.pathname, { replace: true });
  };

  const filtered = mails.filter((mail) =>
    mail.type === type &&
    `${mail.reference} ${mail.subject} ${mail.sender} ${mail.recipient}`.toLowerCase().includes(query.toLowerCase()) &&
    (status === 'Tous les statuts' || mail.status === status) &&
    (priority === 'Toutes les priorités' || mail.priority === priority)
  );
  const title = type === 'Arrivée' ? 'Courrier Arrivée' : 'Courrier Départ';

  const openEdit = (mail: MailItem) => { setSelected(mail); setModal('edit'); };
  const remove = (mail: MailItem) => {
    if (window.confirm(`Supprimer le courrier ${mail.reference} ?`)) {
      onChange(mails.filter((item) => item.id !== mail.id));
      notify('Le courrier a été supprimé');
    }
  };
  const archive = (mail: MailItem) => {
    onChange(mails.map((item) => (item.id === mail.id ? { ...item, status: 'Archivé' } : item)));
    notify('Le courrier a été archivé');
  };
  const save = (mail: MailItem) => {
    onChange(
      selected
        ? mails.map((item) => (item.id === selected.id ? mail : item))
        : [...mails, { ...mail, id: Math.max(0, ...mails.map((item) => item.id)) + 1 }]
    );
    closeModal();
    notify(selected ? 'Les modifications ont été enregistrées' : 'Le courrier a été ajouté');
  };

  return (
    <>
      <PageHeader
        eyebrow="GESTION DOCUMENTAIRE" title={title}
        description={type === 'Arrivée' ? 'Centralisez les courriers reçus et suivez leur traitement.' : 'Préparez, suivez et archivez vos correspondances sortantes.'}
        action={<button className="primary-button" onClick={() => { setSelected(null); setModal('add'); }}><Plus size={18} /> Nouveau courrier</button>}
      />
      <section className="panel table-panel">
        <div className="table-toolbar">
          <div className="search-field"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher par référence, objet..." /></div>
          <div className="filter-group">
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option>Tous les statuts</option><option>Nouveau</option><option>En cours</option><option>Traité</option><option>Archivé</option>
            </select>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option>Toutes les priorités</option><option>Normale</option><option>Urgente</option>
            </select>
            <button className="filter-button"><Filter size={16} /> Filtres</button>
          </div>
        </div>
        <div className="table-meta">
          <span><strong>{filtered.length}</strong> courrier{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}</span>
          <span className="view-toggle"><button className="active"><ClipboardList size={16} /></button><button><MoreHorizontal size={16} /></button></span>
        </div>
        <MailTable mails={filtered} onView={(mail) => { setSelected(mail); setModal('view'); }} onEdit={openEdit} onDelete={remove} onArchive={archive} outgoing={type === 'Départ'} />
      </section>
      {modal === 'view' && selected && <DetailModal mail={selected} close={closeModal} />}
      {(modal === 'add' || modal === 'edit') && <MailForm type={type} initial={selected} close={closeModal} save={save} />}
    </>
  );
}

function MailTable({ mails, compact = false, onView, onEdit, onDelete, onArchive, outgoing = false }: {
  mails: MailItem[]; compact?: boolean; onView?: (mail: MailItem) => void; onEdit?: (mail: MailItem) => void;
  onDelete?: (mail: MailItem) => void; onArchive?: (mail: MailItem) => void; outgoing?: boolean;
}) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Référence</th><th>Objet</th><th>{outgoing ? 'Destinataire' : 'Expéditeur'}</th>
            <th>{compact ? 'Date' : 'Service'}</th>
            {!compact && <th>Priorité</th>}
            <th>Statut</th>
            {!compact && <th className="actions-col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {mails.map((mail) => (
            <tr key={mail.id}>
              <td>
                <button className="reference-link" onClick={() => onView?.(mail)}>{mail.reference}</button>
                {mail.confidential && <span className="confidential">Confidentiel</span>}
              </td>
              <td><strong className="subject-cell">{mail.subject}</strong></td>
              <td>{outgoing ? mail.recipient : mail.sender}</td>
              <td>{compact ? new Date(mail.date).toLocaleDateString('fr-FR') : mail.service}</td>
              {!compact && <td><span className={`priority ${mail.priority === 'Urgente' ? 'urgent' : ''}`}>{mail.priority}</span></td>}
              <td><StatusBadge status={mail.status} /></td>
              {!compact && (
                <td>
                  <div className="row-actions">
                    <button title="Voir" onClick={() => onView?.(mail)}><Eye size={16} /></button>
                    <button title="Modifier" onClick={() => onEdit?.(mail)}><Pencil size={16} /></button>
                    <button title="Archiver" onClick={() => onArchive?.(mail)}><Archive size={16} /></button>
                    <button title="Supprimer" onClick={() => onDelete?.(mail)} className="danger-icon"><Trash2 size={16} /></button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {mails.length === 0 && (
        <div className="empty-state"><Mail size={25} /><strong>Aucun courrier trouvé</strong><span>Essayez de modifier vos critères de recherche.</span></div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: MailItem['status'] }) {
  return <span className={`status-badge ${status.toLowerCase().replace(' ', '-')}`}><i />{status}</span>;
}

function MailForm({ type, initial, close, save }: { type: TypeCourrier; initial: MailItem | null; close: () => void; save: (mail: MailItem) => void }) {
  const [form, setForm] = useState<MailItem>(
    initial || {
      id: 0, reference: '', subject: '', sender: '', recipient: '', service: 'Opérations',
      date: new Date().toISOString().slice(0, 10), priority: 'Normale', status: 'Nouveau',
      format: 'Électronique', type, confidential: false, observations: '',
    }
  );
  const [error, setError] = useState('');
  const update = (key: keyof MailItem, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }) as MailItem);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.reference || !form.subject || !form.sender || !form.recipient) {
      setError('Veuillez renseigner tous les champs obligatoires.');
      return;
    }
    save(form);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal large-modal">
        <div className="modal-header">
          <div>
            <p className="eyebrow">{initial ? 'MODIFICATION' : 'NOUVEL ENREGISTREMENT'}</p>
            <h2>{initial ? 'Modifier le courrier' : `Nouveau courrier ${type.toLowerCase()}`}</h2>
          </div>
          <button className="icon-button" onClick={close}><X size={19} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label>Référence *<input value={form.reference} onChange={(e) => update('reference', e.target.value)} placeholder="Ex. 0049/SG/2026" /></label>
            <label>Type de courrier
              <select value={form.type} onChange={(e) => update('type', e.target.value)}><option>Arrivée</option><option>Départ</option></select>
            </label>
            <label className="span-2">Objet / sujet *<input value={form.subject} onChange={(e) => update('subject', e.target.value)} placeholder="Objet de la correspondance" /></label>
            <label>Expéditeur *<input value={form.sender} onChange={(e) => update('sender', e.target.value)} placeholder="Nom ou organisme" /></label>
            <label>Destinataire *<input value={form.recipient} onChange={(e) => update('recipient', e.target.value)} placeholder="Service destinataire" /></label>
            <label>Service responsable
              <select value={form.service} onChange={(e) => update('service', e.target.value)}>
                <option>Opérations</option><option>Ressources humaines</option><option>Finance</option>
                <option>Affaires juridiques</option><option>Commercial</option><option>HSE</option>
              </select>
            </label>
            <label>Date de correspondance<input type="date" value={form.date} onChange={(e) => update('date', e.target.value)} /></label>
            <label>Priorité
              <select value={form.priority} onChange={(e) => update('priority', e.target.value)}><option>Normale</option><option>Urgente</option></select>
            </label>
            <label>Format
              <select value={form.format} onChange={(e) => update('format', e.target.value)}><option>Électronique</option><option>Papier</option></select>
            </label>
            <label className="span-2">Observations
              <textarea value={form.observations || ''} onChange={(e) => update('observations', e.target.value)} placeholder="Ajoutez une note ou une observation..."></textarea>
            </label>
            <label className="upload-area span-2">
              <Paperclip size={19} />
              <span><strong>Ajouter une pièce jointe</strong><small>PDF, DOC, DOCX, JPG ou PNG · 10 Mo maximum</small></span>
              <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" />
            </label>
          </div>
          {error && <div className="form-error"><AlertTriangle size={16} />{error}</div>}
          <div className="modal-footer">
            <button type="button" className="secondary-button" onClick={close}>Annuler</button>
            <button className="primary-button" type="submit"><CheckCircle2 size={17} /> Enregistrer</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DetailModal({ mail, close }: { mail: MailItem; close: () => void }) {
  return (
    <div className="modal-backdrop">
      <div className="modal detail-modal">
        <div className="modal-header">
          <div><p className="eyebrow">FICHE COURRIER</p><h2>{mail.reference}</h2></div>
          <button className="icon-button" onClick={close}><X size={19} /></button>
        </div>
        <div className="detail-subject">
          <StatusBadge status={mail.status} />
          <span className={`priority ${mail.priority === 'Urgente' ? 'urgent' : ''}`}>{mail.priority}</span>
          <h3>{mail.subject}</h3>
        </div>
        <div className="detail-grid">
          <div><span>Type</span><strong>Courrier {mail.type}</strong></div>
          <div><span>Expéditeur</span><strong>{mail.sender}</strong></div>
          <div><span>Destinataire</span><strong>{mail.recipient}</strong></div>
          <div><span>Service</span><strong>{mail.service}</strong></div>
          <div><span>Date</span><strong>{new Date(mail.date).toLocaleDateString('fr-FR')}</strong></div>
          <div><span>Format</span><strong>{mail.format}</strong></div>
          <div><span>Confidentialité</span><strong>{mail.confidential ? 'Confidentiel' : 'Non confidentiel'}</strong></div>
        </div>
        <div className="detail-note">
          <FileText size={18} />
          <p>{mail.observations || 'Ce courrier est prêt à être traité par le service responsable. Aucune observation supplémentaire n’a été ajoutée.'}</p>
        </div>
        <div className="modal-footer">
          <button className="secondary-button" onClick={close}>Fermer</button>
          <button className="primary-button"><Download size={17} /> Exporter la fiche</button>
        </div>
      </div>
    </div>
  );
}

function AdvancedSearch({ mails }: { mails: MailItem[] }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('Tous');
  const [priority, setPriority] = useState('Toutes');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const results = mails.filter((mail) =>
    `${mail.reference} ${mail.subject} ${mail.sender} ${mail.recipient} ${mail.service}`.toLowerCase().includes(query.toLowerCase()) &&
    (type === 'Tous' || mail.type === type) &&
    (priority === 'Toutes' || mail.priority === priority) &&
    (!from || mail.date >= from) &&
    (!to || mail.date <= to)
  );

  return (
    <>
      <PageHeader eyebrow="EXPLORATION" title="Recherche avancée" description="Retrouvez rapidement une correspondance dans l’ensemble du registre." />
      <section className="panel advanced-panel">
        <div className="advanced-fields">
          <label>Référence ou mot-clé<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex. SG/2026, contrat..." /></label>
          <label>Type de courrier
            <select value={type} onChange={(e) => setType(e.target.value)}><option>Tous</option><option>Arrivée</option><option>Départ</option></select>
          </label>
          <label>Priorité
            <select value={priority} onChange={(e) => setPriority(e.target.value)}><option>Toutes</option><option>Normale</option><option>Urgente</option></select>
          </label>
           <label>Date de début<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label>Date de fin<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
          <button className="primary-button"><Search size={17} /> Rechercher</button>
        </div>
      </section>
      <section className="panel table-panel">
        <div className="panel-header">
          <div><h3>Résultats de recherche</h3><p>{results.length} résultat{results.length > 1 ? 's' : ''}</p></div>
          <button className="secondary-button"><Download size={16} /> Exporter</button>
        </div>
        <MailTable mails={results} outgoing={type === 'Départ'} />
      </section>
    </>
  );
}

function Transmission({ mails, notify }: { mails: MailItem[]; notify: (message: string) => void }) {
  const [selected, setSelected] = useState('');
  const [target, setTarget] = useState('Direction Générale');
  const [sent, setSent] = useState(false);
  const active = mails.filter((mail) => mail.status === 'En cours' || mail.status === 'Nouveau');
  const send = () => {
    if (!selected) return;
    setSent(true);
    notify('Transmission envoyée avec succès');
  };

  return (
    <>
      <PageHeader eyebrow="CIRCUIT DU COURRIER" title="Transmission des courriers" description="Orientez chaque correspondance vers le bon service et suivez son traitement." />
      <div className="transmission-layout">
        <section className="panel transmission-form">
          <div className="panel-header">
            <div><h3>Nouvelle transmission</h3><p>Assignez un courrier à un service.</p></div>
            <ArrowLeftRight className="section-icon" size={21} />
          </div>
          <label>Courrier à transmettre
            <select value={selected} onChange={(e) => { setSelected(e.target.value); setSent(false); }}>
              <option value="">Sélectionner une correspondance</option>
              {active.map((mail) => <option key={mail.id} value={mail.reference}>{mail.reference} · {mail.subject}</option>)}
            </select>
          </label>
          <label>Service destinataire
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              <option>Direction Générale</option><option>Direction des Opérations</option><option>Direction RH</option>
              <option>Direction Finance</option><option>Direction Juridique</option>
            </select>
          </label>
          <label>Observations<textarea placeholder="Instructions pour le service destinataire..."></textarea></label>
          <button className="primary-button full" onClick={send}><ArrowLeftRight size={17} /> Envoyer la transmission</button>
          {sent && <div className="success-box"><CheckCircle2 size={17} /> Transmission enregistrée et envoyée.</div>}
        </section>
        <section className="panel">
          <div className="panel-header">
            <div><h3>Suivi des transmissions</h3><p>Derniers mouvements interservices</p></div>
            <button className="icon-button"><MoreHorizontal size={18} /></button>
          </div>
          <div className="timeline">
            <TimelineItem refNo="0048/SG/2026" text="Assigné à la Direction des Opérations" status="En cours" time="Aujourd’hui, 09:42" color="orange" />
            <TimelineItem refNo="0047/DRH/2026" text="Reçu par la Direction Générale" status="Nouveau" time="Hier, 16:18" color="blue" />
            <TimelineItem refNo="0046/DAJ/2026" text="Traitement finalisé par la Direction Achats" status="Traité" time="11 nov. 2026, 14:05" color="green" />
            <TimelineItem refNo="0042/COM/2026" text="Transmission vers le service Commercial" status="Traité" time="09 nov. 2026, 11:32" color="gray" />
          </div>
        </section>
      </div>
    </>
  );
}

function TimelineItem({ refNo, text, status, time, color }: { refNo: string; text: string; status: string; time: string; color: string }) {
  return (
    <div className="timeline-item">
      <div className={`timeline-dot ${color}`} />
      <div>
        <div className="timeline-top"><strong>{refNo}</strong><span className={`status-badge ${status.toLowerCase().replace(' ', '-')}`}><i />{status}</span></div>
        <p>{text}</p><small>{time}</small>
      </div>
    </div>
  );
}

function ArchivePage({ mails, onChange, notify }: { mails: MailItem[]; onChange: (mails: MailItem[]) => void; notify: (message: string) => void }) {
  const archived = mails.filter((mail) => mail.status === 'Archivé');
  const [query, setQuery] = useState('');
  const results = archived.filter((mail) => `${mail.reference} ${mail.subject}`.toLowerCase().includes(query.toLowerCase()));
  const restore = (mail: MailItem) => {
    onChange(mails.map((item) => (item.id === mail.id ? { ...item, status: 'Traité' } : item)));
    notify('Le courrier a été restauré');
  };

  return (
    <>
      <PageHeader eyebrow="CONSERVATION" title="Archivage" description="Conservez vos correspondances et retrouvez-les à tout moment." action={<button className="secondary-button"><Download size={17} /> Exporter l’archive</button>} />
      <div className="archive-summary">
        <div><Archive size={22} /><span>Courriers archivés</span><strong>{archived.length}</strong></div>
        <div><CalendarDays size={22} /><span>Dernier archivage</span><strong>Aujourd’hui</strong></div>
        <div><ShieldCheck size={22} /><span>Conservation</span><strong>Conforme</strong></div>
      </div>
      <section className="panel table-panel">
        <div className="table-toolbar">
          <div className="search-field"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher dans les archives..." /></div>
          <button className="filter-button"><Filter size={16} /> Filtrer par période</button>
        </div>
        <div className="table-meta"><span><strong>{results.length}</strong> éléments archivés</span></div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Référence</th><th>Objet</th><th>Type</th><th>Date d’origine</th><th>Date d’archivage</th><th>Action</th></tr></thead>
            <tbody>
              {results.map((mail) => (
                <tr key={mail.id}>
                  <td><button className="reference-link">{mail.reference}</button></td>
                  <td><strong className="subject-cell">{mail.subject}</strong></td>
                  <td>{mail.type}</td>
                  <td>{new Date(mail.date).toLocaleDateString('fr-FR')}</td>
                  <td>14 nov. 2026</td>
                  <td>
                    <div className="row-actions">
                      <button onClick={() => restore(mail)} title="Restaurer"><RotateCcw size={16} /></button>
                      <button title="Consulter"><Eye size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Departments() {
  const departments = [
    { name: 'Sous-Direction Approvisionnements et Moyens', code: 'APM', members: 40, mails: 48, color: 'green' },
    { name: 'Département Informatique et Systèmes d’Information ', code: 'INF', members: 12, mails: 15, color: 'navy' },
    { name: 'Département Approvisionnements et Transport', code: 'APT', members: 11, mails: 52, color: 'orange' },
    { name: 'Département Moyens Generaux ', code: 'MOG', members: 34, mails: 86, color: 'blue' },
    { name: 'Département Technique', code: 'TEC', members: 15, mails: 25, color: 'sky' },
    { name: 'Sous-Direction Administration et Finances', code: 'ADF', members: 40, mails: 48, color: 'navy' },
    { name: 'Département Finances', code: 'FIN', members: 16, mails: 27, color: 'green' },
    { name: 'Département juridiques', code: 'JUR', members: 9, mails: 19, color: 'gray' },
    { name: 'Département Ressources Humaines', code: 'RHU', members: 18, mails: 42, color: 'orange' },
    { name: 'Sous-Direction Santé', code: 'SNT', members: 30, mails: 53, color: 'blue' },
    { name: 'Département Pharmacie et Equipement Médical', code: 'PEM', members: 16, mails: 61, color: 'sky' },
    { name: 'Département Médecine Sociale', code: 'MDS', members: 14, mails: 36, color: 'gray' },
    { name: 'Département Médecine du Travail ', code: 'MDT', members: 13, mails: 42, color: 'orange' },
    { name: 'Cellule Tiers Payant ', code: 'TIP', members: 8, mails: 12, color: 'sky' },
    { name: 'Sous-Direction Œuvres Sociales', code: 'OSL', members: 22, mails: 39, color: 'navy' },
    { name: 'Département Action et Protection Sociales', code: 'APS', members: 9, mails: 8, color: 'green' },
    { name: 'Département Sport et Loisirs', code: 'SPL', members: 19, mails: 48, color: 'blue' },
    { name: 'Département Enfance', code: 'ENF', members: 12, mails: 24, color: 'orange' },
    { name: 'Département Hygiène, Sécurité et Environnement', code: 'HSE', members: 14, mails: 31, color: 'sky' },
    { name: 'Département Passation des Marchés ', code: 'PSC', members: 13, mails: 31, color: 'green' },
    { name: 'Département Contrôle Interne ', code: 'CRI', members: 7, mails: 17, color: 'navy' },
    { name: 'Assistant Surete Interne d’Etablissement ', code: 'SIE', members: 10, mails: 13, color: 'orange' },
    { name: 'Région Alger', code: 'ALG', members: 90, mails: 123, color: 'gray' },
    { name: 'Centre Nautique', code: 'NTQ', members: 24, mails: 47, color: 'blue' },

  ];
  return (
    <>
      <PageHeader eyebrow="RÉFÉRENTIEL" title="Départements et Services" description="Organisez  les équipes qui reçoivent et traitent vos correspondances." action={<button className="primary-button"><Plus size={18} /> Ajouter un département</button>} />
      <div className="service-grid">
        {departments.map((department) => (
          <div className="service-card" key={department.code}>
            <div className={`service-avatar ${department.color}`}>{department.code}</div>
            <div className="service-title"><h3>{department.name}</h3><span>Département actif</span></div>
            <button className="icon-button"><MoreHorizontal size={18} /></button>
            <div className="service-stats">
              <div><strong>{department.members}</strong><span>Collaborateurs</span></div>
              <div><strong>{department.mails}</strong><span>Courriers ce mois</span></div>
            </div>
            <div className="service-footer"><span><Users size={14} /> Équipe disponible</span><ChevronRight size={16} /></div>
          </div>
        ))}
      </div>
    </>
  );
}

function UsersPage() {
  const users = [
    { name: 'Khadidja BELOGBANE', email: 'khadidja.belogbane@sonatrach.dz', role: 'Administrateur', service: 'Informatique et Systèmes d’Information ', initials: 'KB', status: 'Actif' },
    { name: 'Nadia Belkacem', email: 'nadia.belkacem@sonatrach.dz', role: 'Agent courrier', service: 'Secrétariat', initials: 'NB', status: 'Actif' },
    { name: 'Sofiane Khelifa', email: 'sofiane.khelifa@sonatrach.dz', role: 'Manager de service', service: 'Ressources humaines', initials: 'SK', status: 'Actif' },
    { name: 'Lamia Saïdi', email: 'lamia.saidi@sonatrach.dz', role: 'Agent courrier', service: 'Finance', initials: 'LS', status: 'En attente' },
  ];
  return (
    <>
      <PageHeader eyebrow="ADMINISTRATION" title="Utilisateurs" description="Gérez les accès et les rôles de votre espace de travail." action={<button className="primary-button"><Plus size={18} /> Inviter un utilisateur</button>} />
      <section className="panel table-panel">
        <div className="table-toolbar">
          <div className="search-field"><Search size={17} /><input placeholder="Rechercher un utilisateur..." /></div>
          <button className="filter-button"><Filter size={16} /> Tous les rôles</button>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Utilisateur</th><th>Rôle</th><th>Service</th><th>Statut</th><th>Dernière activité</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.email}>
                  <td><div className="user-cell"><div className="avatar small">{user.initials}</div><div><strong>{user.name}</strong><span>{user.email}</span></div></div></td>
                  <td><span className="role-badge">{user.role}</span></td>
                  <td>{user.service}</td>
                  <td><span className={`active-status ${user.status === 'Actif' ? '' : 'pending'}`}><i />{user.status}</span></td>
                  <td>Il y a 24 min</td>
                  <td><div className="row-actions"><button><Pencil size={16} /></button><button><MoreHorizontal size={16} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function HistoryPage() {
  const rows = [
    ['14 nov. 2026', 'Khadidja Belogbane', 'a archivé le courrier', '0039/COM/2026', '09:48'],
    ['14 nov. 2026', 'Nadia Belkacem', 'a transmis le courrier', '0048/SG/2026', '09:42'],
    ['14 nov. 2026', 'Khadidja Belogbane', 'a modifié le courrier', '0047/DRH/2026', '09:16'],
    ['13 nov. 2026', 'Sofiane Khelifa', 'a ajouté une observation sur', '0046/DAJ/2026', '16:21'],
    ['13 nov. 2026', 'Nadia Belkacem', 'a créé le courrier', '0048/SG/2026', '15:03'],
  ];
  return (
    <>
      <PageHeader eyebrow="TRAÇABILITÉ" title="Historique des activités" description="Consultez l’ensemble des actions réalisées dans l’application." action={<button className="secondary-button"><Download size={17} /> Exporter l’historique</button>} />
      <section className="panel history-panel">
        <div className="history-toolbar">
          <div className="date-pill"><CalendarDays size={16} /> 01 nov. — 14 nov. 2026 <ChevronDown size={15} /></div>
          <button className="filter-button"><Filter size={16} /> Filtrer les actions</button>
        </div>
        {rows.map(([date, name, action, ref, time], index) => (
          <div className="history-row" key={`${ref}-${index}`}>
            <div className="history-date"><strong>{date}</strong><span>{time}</span></div>
            <div className={`history-action ${index === 0 ? 'green' : index === 1 ? 'blue' : 'orange'}`}><History size={17} /></div>
            <div>
              <p><strong>{name}</strong> {action} <button className="reference-link">{ref}</button></p>
              <span>Depuis l’espace de gestion des courriers</span>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

function SettingsPage() {
  return (
    <>
      <PageHeader eyebrow="CONFIGURATION" title="Paramètres" description="Personnalisez votre espace de gestion et vos préférences." />
      <div className="settings-layout">
        <section className="panel settings-nav">
          <button className="selected"><UserCircle2 size={18} /> Mon profil</button>
          <button><Bell size={18} /> Notifications</button>
          <button><ShieldCheck size={18} /> Sécurité</button>
          <button><BookOpen size={18} /> Préférences d’affichage</button>
        </section>
        <section className="panel settings-content">
          <div className="panel-header">
            <div><h3>Informations personnelles</h3><p>Ces informations sont visibles par les membres de votre organisation.</p></div>
            <button className="secondary-button"><Pencil size={16} /> Modifier</button>
          </div>
          <div className="profile-banner">
            <div className="avatar large">KB</div>
            <div><h3>Khadidja Belogbane</h3><p>Administrateur · Département Informatique</p><span>Membre depuis janvier 2024</span></div>
          </div>
          <div className="settings-fields">
            <div><span>Adresse e-mail</span><strong>khadidja.belogbane@sonatrach.dz</strong></div>
  
            <div><span>Langue de l’interface</span><strong>Français (France)</strong></div>
            <div><span>Fuseau horaire</span><strong>Afrique / Alger</strong></div>
          </div>
        </section>
      </div>
    </>
  );
}

export default App;