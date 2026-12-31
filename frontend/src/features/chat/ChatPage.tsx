import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowRight, Banknote, BellOff, Calendar, CalendarCheck, Check, CheckCheck, FileText, FolderPlus,
  Globe, Headphones, MessageSquare, Mic, MonitorUp, MoreVertical, Paperclip, Phone, PhoneCall,
  Pin, Plus, ReceiptText, Search, Send, ShieldCheck, Square, Video,
} from 'lucide-react';
import { contacts as seed, slots, quickActions, Contact, Message } from './chatData';
import './ChatPage.css';

const initials = (n: string) => n.split(' ').map((p) => p[0]).join('');
const Avatar = ({ c }: { c: Contact }) => (
  <span className={`cc-avatar${c.online ? ' is-online' : ''}`}>
    {c.photo ? <img src={c.photo} alt="" /> : initials(c.name)}
  </span>
);

const channels = [
  { icon: Phone, title: 'SIP voice call', note: 'Encrypted line', action: 'Connect' },
  { icon: Video, title: '4K video room', note: 'Ultra-secure', action: 'Launch' },
  { icon: PhoneCall, title: 'VIP callback', note: 'Reply in under 15 min', action: 'Request' },
  { icon: MessageSquare, title: 'WhatsApp VIP', note: 'Verified gateway', action: 'Open app' },
];

type CallKind = 'voice' | 'video' | 'screen';

const toggle = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);

// Local preview only: connects your own mic, camera or screen. No remote party yet.
function CallPanel({ kind, name, onEnd }: { kind: CallKind; name: string; onEnd: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let closed = false;
    const request = async () => kind === 'screen'
      ? navigator.mediaDevices.getDisplayMedia({ video: true })
      : navigator.mediaDevices.getUserMedia({ audio: true, video: kind === 'video' });
    request().then((m) => {
      if (closed) return m.getTracks().forEach((t) => t.stop());
      stream.current = m;
      if (video.current) video.current.srcObject = m;
    }).catch(() => setError('Permission denied or device not available.'));
    const timer = setInterval(() => setSeconds((n) => n + 1), 1000);
    return () => { closed = true; clearInterval(timer); stream.current?.getTracks().forEach((t) => t.stop()); };
  }, [kind]);

  const toggleMute = () => {
    stream.current?.getAudioTracks().forEach((t) => { t.enabled = muted; });
    setMuted(!muted);
  };

  return (
    <div className="cc-overlay" role="dialog" aria-label={`${kind} with ${name}`}>
      <div className="cc-call">
        <h3>{kind === 'screen' ? 'Screen share' : `${kind === 'video' ? 'Video' : 'Voice'} call`} with {name}</h3>
        <p>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</p>
        {kind !== 'voice' && <video ref={video} autoPlay muted playsInline />}
        {error && <p role="alert">{error}</p>}
        <div>
          {kind !== 'screen' && <button className="cc-ghost" onClick={toggleMute}>{muted ? 'Unmute' : 'Mute'}</button>}
          <button className="cc-end" onClick={onEnd}>End</button>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [list, setList] = useState(seed);
  const [activeId, setActiveId] = useState(seed[0].id);
  const [archived, setArchived] = useState(false);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [slot, setSlot] = useState(slots[1]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [date, setDate] = useState(today);
  const dateLabel = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const [topic, setTopic] = useState('Capital transfer & FX advisory');
  const [notice, setNotice] = useState('');
  const [call, setCall] = useState<CallKind | null>(null);
  const [typing, setTyping] = useState(false);
  const [finding, setFinding] = useState(false);
  const [term, setTerm] = useState('');
  const [recording, setRecording] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [muted, setMuted] = useState<string[]>([]);
  const [pinned, setPinned] = useState<string[]>([]);
  const [showDetails, setShowDetails] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const lastInStrip = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 6);
  const stripStart = date > lastInStrip ? date : today;

  const active = list.find((c) => c.id === activeId) ?? list[0];
  const visible = list
    .filter((c) => c.archived === archived && `${c.name} ${c.preview}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => Number(pinned.includes(b.id)) - Number(pinned.includes(a.id)));
  
  const open = (id: string) => {
    setActiveId(id);
    setDraft('');
    setList((l) => l.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  const now = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  const add = (id: string, m: Message) =>
    setList((l) => l.map((c) => (c.id === id ? { ...c, preview: m.text, time: 'Just now', messages: [...c.messages, m] } : c)));

  const post = (text: string, file?: Message['file']) => {
    const id = active.id;
    add(id, { from: 'me', time: now(), text, file });
    setTyping(true);
    // Demo reply. Replace with your API or socket call.
    setTimeout(() => {
      add(id, { from: 'them', time: now(), text: 'Received. I will review this and get back to you shortly.' });
      setTyping(false);
    }, 1500);
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    post(text);
    setDraft('');
  };

  const sendFile = (file: Blob, name: string) =>
    post(`Shared ${name}`, { name, size: `${Math.max(1, Math.round(file.size / 1024))} KB`, url: URL.createObjectURL(file) });

  const toggleRecording = async () => {
    if (recording) { recorder.current?.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const parts: Blob[] = [];
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        sendFile(new Blob(parts, { type: rec.mimeType }), 'Voice note');
      };
      rec.start();
      recorder.current = rec;
      setRecording(true);
    } catch {
      setNotice('Microphone permission is needed for voice notes.');
    }
  };

  const menuItems = [
    { label: 'View contact details', run: () => setShowDetails(true) },
    { label: muted.includes(active.id) ? 'Unmute notifications' : 'Mute notifications', run: () => setMuted((m) => toggle(m, active.id)) },
    { label: pinned.includes(active.id) ? 'Unpin conversation' : 'Pin conversation', run: () => setPinned((p) => toggle(p, active.id)) },
  ];

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => { bottom.current?.scrollIntoView({ block: 'nearest' }); }, [active.messages.length, activeId]);

  return (
    <div className="cc">
      <aside className="cc-panel cc-inbox">
        <header className="cc-row">
          <div>
            <h2>Concierge Inboxes</h2>
            <p className="cc-muted">Direct encrypted communications</p>
          </div>
          <button className="cc-round" aria-label="New conversation" onClick={() => { setArchived(false); setQuery(''); }}><Plus size={18} /></button>
        </header>
        <div className="cc-tabs">
          <button className={!archived ? 'on' : ''} onClick={() => setArchived(false)}>Active <b>{list.filter((c) => !c.archived).length}</b></button>
          <button className={archived ? 'on' : ''} onClick={() => setArchived(true)}>Archived</button>
        </div>
        <label className="cc-field">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patron dialogues & threads..." />
        </label>
        <ul>
          {visible.map((c) => (
            <li key={c.id}>
              <button className={`cc-item${c.id === active.id ? ' on' : ''}`} onClick={() => open(c.id)}>
                <Avatar c={c} />
                <span className="cc-item-body">
                  <span className="cc-row"><strong>{c.name} {pinned.includes(c.id) && <Pin size={12} />} {muted.includes(c.id) && <BellOff size={12} />}</strong><small>{c.time}</small></span>
                  <span className="cc-row"><em>{c.tag}</em>{c.unread > 0 && <b>{c.unread}</b>}</span>
                  <span className="cc-row"><span className="cc-preview">{c.preview}</span></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {!visible.length && <p className="cc-muted">No conversations here.</p>}
        <p className="cc-cluster"><span><ShieldCheck size={13} /> Encrypted HSM Cluster</span><small>v4.9.2</small></p>
      </aside>

      <section className="cc-thread">
        <header className="cc-thread-head">
          <Avatar c={active} />
          <div>
            <h3>{active.name} <em>{active.role}</em></h3>
            <p className="cc-muted">● {active.online ? 'Online' : 'Offline'} • 256-bit HSM Encrypted • SLA: &lt; 2 mins</p>
          </div>
          <button className="cc-ghost" onClick={() => setCall('voice')}><Phone size={15} /> Voice call</button>
          <button className="cc-ghost" aria-label="Video call" onClick={() => setCall('video')}><Video size={15} /></button>
          <button className="cc-ghost" aria-label="Share screen" onClick={() => setCall('screen')}><MonitorUp size={15} /></button>
          <button className="cc-ghost" aria-label="Search messages" onClick={() => { setFinding(!finding); setTerm(''); }}><Search size={15} /></button>
          <span className="cc-more" onKeyDown={(e) => e.key === 'Escape' && setMenuOpen(false)}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenuOpen(false); }}>
            <button className="cc-ghost" aria-label="More options" aria-expanded={menuOpen}
              onClick={(e) => { e.currentTarget.focus(); setMenuOpen(!menuOpen); }}><MoreVertical size={15} /></button>
            {menuOpen && (
              <span className="cc-menu">
                {menuItems.map((item) => (
                  <button key={item.label} onClick={() => { item.run(); setMenuOpen(false); }}>{item.label}</button>
                ))}
              </span>
            )}
          </span>
        </header>

        <div className="cc-messages">
          <p className="cc-session"><ShieldCheck size={14} /> <strong>Session Initiated Under HSM Level 4 Dual-Custody Protocol</strong>
            <span>End-to-End Encrypted via Swiss Vault Key #CH-9921 • Sovereign Liaison Station</span>
          </p>
          {finding && <input className="cc-find" autoFocus value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search in this chat" />}
          <p className="cc-date"><span>TODAY, OCTOBER 29, 2025</span></p>
          {active.messages.filter((m) => m.text.toLowerCase().includes(term.toLowerCase())).map((m, i, shown) => (
            <div key={i} className={`cc-msg ${m.from}`}>
              {m.from === 'them' && <Avatar c={active} />}
              <small className="cc-meta"><strong>{m.from === 'me' ? 'Vikramaditya S.' : active.name}</strong> {m.time}</small>
              <p>{m.text}</p>
              {m.file && (
                <div className="cc-file">
                  <FileText size={22} />
                  <span><strong>{m.file.name}</strong><small>{m.file.size}, SHA-256 verified</small></span>
                  {m.file.url ? (
                    <>
                      <a className="cc-ghost" href={m.file.url} target="_blank" rel="noreferrer">Preview</a>
                      <a className="cc-ghost" href={m.file.url} download={m.file.name}>Download</a>
                    </>
                  ) : (
                    <button className="cc-ghost" onClick={() => setNotice('This sample file has no document attached.')}>Preview</button>
                  )}
                </div>
              )}
              {m.from === 'me' && <small className="cc-read"><CheckCheck size={13} /> {i === shown.length - 1 ? 'Delivered' : 'Read'}</small>}
            </div>
          ))}
          {typing && <p className="cc-typing"><i><Headphones size={14} /></i> {active.name} is typing <span>●●●</span></p>}
          <div ref={bottom} />
        </div>

        <footer>
          {notice && <p className="cc-notice" role="status">{notice}</p>}
          <div className="cc-chips">
            {quickActions.map((a, i) => {
              const Icon = [Banknote, Video, ReceiptText][i];
              return <button key={a} className="cc-ghost" onClick={() => (i === 2 ? picker.current?.click() : setDraft(a))}><Icon size={15} /> {a}</button>;
            })}
          </div>
          <form className="cc-composer" onSubmit={send}>
            <textarea
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setDraft('');
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); }
              }}
              placeholder={`Draft secure dispatch to ${active.name} (Encrypted 256-bit)...`}
            />
            <input ref={picker} type="file" hidden onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) sendFile(f, f.name);
              e.target.value = '';
            }} />
            <div className="cc-tools">
              <button type="button" aria-label="Attach file" onClick={() => picker.current?.click()}><Paperclip size={17} /></button>
              <button type="button" aria-label="Add document" onClick={() => picker.current?.click()}><FolderPlus size={17} /></button>
              <button type="button" aria-label={recording ? 'Stop and send' : 'Record voice note'} onClick={toggleRecording}>
                {recording ? <Square size={17} color="#c0392b" /> : <Mic size={17} />}
              </button>
              <small>{recording ? 'Recording...' : 'ESC to discard'}</small>
              <button type="submit" className="cc-gold">Send <Send size={14} /></button>
            </div>
          </form>
        </footer>
      </section>

      <aside className="cc-panel cc-side">
        <header className="cc-row"><h2>Instant Concierge</h2><em className="cc-live">ONLINE 24/7</em></header>
        <p className="cc-muted">Immediate dedicated sovereign liaison routing.</p>
        <div className="cc-grid">
          {channels.map(({ icon: Icon, title, note, action }) => (
            <button key={title} className="cc-card" onClick={() => {
              if (title.startsWith('SIP')) setCall('voice');
              else if (title.startsWith('4K')) setCall('video');
              else if (title === 'VIP callback') setNotice(`Callback request noted (demo). Selected slot: ${dateLabel}, ${slot}.`);
              else window.open('https://wa.me/', '_blank', 'noopener');
            }}>
              <i className={title.startsWith('WhatsApp') ? 'green' : title === 'VIP callback' ? 'light' : ''}><Icon size={17} /></i>
              <strong>{title}</strong><small>{note}</small><span>{action} <ArrowRight size={12} /></span>
            </button>
          ))}
        </div>

        <p className="cc-desks"><Globe size={15} /> Geneva, London & Mumbai Desks Active</p>

        <div className="cc-schedule">
          <div className="cc-row"><h3>Schedule Briefing</h3>
            <span className="cc-pick">
              <Calendar size={18} />
              <input type="date" aria-label="Choose a date" min={iso(today)} value={iso(date)}
                onClick={(e) => {
                  try { e.currentTarget.showPicker(); } catch { /* the field still accepts typing */ }
                }}
                onChange={(e) => {
                  if (!e.target.value) return;
                  const [y, m, d] = e.target.value.split('-').map(Number);
                  const picked = new Date(y, m - 1, d);
                  if (picked >= today) setDate(picked);
                }} />
            </span>
          </div>
          <div className="cc-days">
            {Array.from({ length: 7 }, (_, n) => {
              const d = new Date(stripStart.getFullYear(), stripStart.getMonth(), stripStart.getDate() + n);
              const selected = d.getTime() === date.getTime();
              return (
                <button key={n} type="button" className={selected ? 'on' : ''} aria-pressed={selected} onClick={() => setDate(d)}>
                  <small>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</small>
                  <strong>{d.getDate()}</strong>
                </button>
              );
            })}
          </div>
          <p className="cc-muted">Available slots, {dateLabel}</p>
          <div className="cc-grid">
            {slots.map((s) => (
              <button key={s} className={`cc-slot${s === slot ? ' on' : ''}`} aria-pressed={s === slot} onClick={() => setSlot(s)}>{s} {s === slot && <Check size={12} />}</button>
            ))}
          </div>
          <select aria-label="Briefing topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option>Capital transfer & FX advisory</option>
            <option>Escrow review</option>
            <option>Compliance filing</option>
          </select>
          <button className="cc-gold" onClick={() => setNotice(`Demo only: callback selected for ${dateLabel}, ${slot}.`)}>
            <CalendarCheck size={15} /> Confirm scheduled callback
          </button>
        </div>

        <div className="cc-schedule">
          <div className="cc-profile">
            <Avatar c={list[0]} />
            <div><h3>Elena Vance</h3><strong>Primary Sovereign Custodian</strong><small><b>5.0 ★</b> (142 Escrows Managed)</small></div>
          </div>
          <dl className="cc-facts">
            <dt>Direct extension</dt><dd>EXT #882-VIP</dd>
            <dt>Encrypted Swiss line</dt><dd>+41 22 819 0921</dd>
            <dt>Response verification</dt><dd>Tier-1 guaranteed</dd>
          </dl>
        </div>
      </aside>
      {showDetails && (
        <div className="cc-overlay" role="dialog" aria-label="Contact details">
          <div className="cc-call">
            <Avatar c={active} />
            <h3>{active.name}</h3>
            <p>{active.role} • {active.tag}</p>
            <button className="cc-ghost" onClick={() => setShowDetails(false)}>Close</button>
          </div>
        </div>
      )}
      {call && <CallPanel kind={call} name={active.name} onEnd={() => setCall(null)} />}
    </div>
  );
}