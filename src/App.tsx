import { useEffect, useRef, useState } from 'react';
import { Orbit, Compass, SlidersHorizontal, Bookmark, Plus, Minus, RotateCcw, Maximize, Minimize, Pause, Play, Camera, X, Check, Trash2, Sparkles, Volume2, VolumeX, Info, Layers, ChevronRight } from 'lucide-react';
import { Planet, type PlanetHandle } from './Planet';
import { readCollection, storageKey, worlds, type World } from './worlds';

type Tab = 'explore' | 'studio' | 'collection';
function MiniPlanet({ world }: { world: World }) { return <span className={`mini-planet ${world.rings ? 'has-rings' : ''}`} style={{ background: `radial-gradient(circle at 30% 25%, ${world.land}, ${world.color} 55%, #080d14 82%)`, '--glow': world.atmosphere } as React.CSSProperties} />; }
export default function App() {
  const [world, setWorld] = useState<World>({ ...worlds[0] });
  const [tab, updateTab] = useState<Tab>('explore');
  function setTab(next: Tab) { updateTab(next); if (window.innerWidth <= 800 && next !== 'explore') requestAnimationFrame(() => document.querySelector('.inspector')?.scrollIntoView({ behavior: 'instant', block: 'start' })); }
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [quality, setQuality] = useState(true);
  const [immersive, setImmersive] = useState(false);
  const [collection, setCollection] = useState<World[]>(readCollection);
  const [toast, setToast] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [sound, setSound] = useState(false);
  const [about, setAbout] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [name, setName] = useState('');
  const planet = useRef<PlanetHandle>(null);
  const audio = useRef<AudioContext | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 4000); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => { const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setImmersive(false); }; window.addEventListener('keydown', escape); return () => window.removeEventListener('keydown', escape); }, []);
  useEffect(() => { if (about || saveOpen) { modal.current?.showModal(); if (saveOpen) modal.current?.querySelector<HTMLInputElement>('#world-name')?.focus(); } else modal.current?.close(); }, [about, saveOpen]);
  useEffect(() => () => { void audio.current?.close(); }, []);
  useEffect(() => { const changed = () => setCollection(readCollection()); window.addEventListener('storage', changed); return () => window.removeEventListener('storage', changed); }, []);
  function select(w: World) { setWorld({ ...w }); planet.current?.reset(); }
  function change<K extends keyof World>(key: K, value: World[K]) { setWorld(current => ({ ...current, [key]: value })); }
  function persist(next: World[]) { try { localStorage.setItem(storageKey, JSON.stringify(next)); setCollection(next); return true; } catch { setToast('Não foi possível salvar. Verifique o armazenamento do navegador.'); return false; } }
  function save() { if (!name.trim()) return; if (collection.length >= 24) { setToast('Sua coleção chegou a 24 mundos. Remova um para continuar.'); return; } const saved = { ...world, id: crypto.randomUUID(), name: name.trim() }; if (persist([...collection, saved])) { setSaveOpen(false); setToast('Mundo salvo na sua coleção.'); } }
  function capture() { const url = planet.current?.capture(); if (!url) { setToast('A captura precisa da visualização 3D ativa.'); return; } const a = document.createElement('a'); a.href = url; a.download = `orbita-${world.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.png`; a.click(); setToast('Captura exportada em PNG.'); }
  async function toggleSound() { try { if (sound) { await audio.current?.suspend(); setSound(false); return; } if (!audio.current) { const context = new AudioContext(); audio.current = context; const gain = context.createGain(); gain.gain.value = .025; gain.connect(context.destination); [55, 82.41, 110, 164.81].forEach((frequency, i) => { const osc = context.createOscillator(); osc.type = 'sine'; osc.frequency.value = frequency; osc.detune.value = i * 3; osc.connect(gain); osc.start(); }); } await audio.current.resume(); setSound(true); } catch { setToast('O áudio não está disponível neste navegador.'); } }
  const modified = !worlds.some(w => JSON.stringify(w) === JSON.stringify(world));
  return <div className={`app ${immersive ? 'immersive' : ''}`}>
    <header className="topbar">
      <a className="brand" href="#" aria-label="Órbita início" onClick={e => { e.preventDefault(); setTab('explore'); }}><Orbit size={30}/><span>órbita<span className="brand-period">.</span></span><small>EXPERIMENTAL LAB</small></a>
      <nav aria-label="Navegação principal">
        <button className={tab === 'explore' ? 'active' : ''} onClick={() => setTab('explore')}><Compass size={16}/>Explorar</button>
        <button className={tab === 'studio' ? 'active' : ''} onClick={() => setTab('studio')}><SlidersHorizontal size={16}/>Estúdio</button>
        <button className={tab === 'collection' ? 'active' : ''} onClick={() => setTab('collection')}><Bookmark size={16}/>Coleção{collection.length > 0 && <span className="count">{collection.length}</span>}</button>
      </nav>
      <button className="icon-button about-button" aria-label="Sobre o Órbita" onClick={() => setAbout(true)}><Info size={19}/></button>
    </header>
    <main>
      <section className="universe" aria-label="Laboratório de mundos">
        <div className="star-dust"/>
        <div className="scene"><Planet ref={planet} world={world} paused={paused} quality={quality} onReady={() => setLoaded(true)}/></div>
        <div className="scene-coordinate">SETOR IMAGINÁRIO <span> / </span> {world.id.length < 15 ? world.id.toUpperCase() : 'CRIAÇÃO PESSOAL'}</div>
        <div className="intro">
          <div className="eyebrow"><span/> UM UNIVERSO DE POSSIBILIDADES</div>
          <h1>Outros mundos.<br/><span>Novos olhares.</span></h1>
          <p>Explore o desconhecido.<br/>Crie o que ainda não existe.</p>
          <button className="primary" onClick={() => setTab('studio')}><SlidersHorizontal size={17}/>Criar meu mundo</button>
          <div className="intro-note"><span className="tiny-orbit">✧</span> A próxima descoberta começa com você.</div>
        </div>
        <div className="planet-label"><span className="label-line"/><span>{world.kind}<strong>{world.name}</strong></span></div>
        {!loaded && <div className="loading" role="status">Preparando seu universo…</div>}
        <div className="scene-bottom"><span><span className="live-dot"/>{paused ? 'ROTAÇÃO PAUSADA' : 'EXPLORAÇÃO LIVRE'}</span><span className="drag-hint">Arraste para orbitar <span>·</span> Explore todos os ângulos</span></div>
        <div className="scene-tools" aria-label="Controles da cena">
          <button className="icon-button" aria-label={paused ? 'Retomar rotação' : 'Pausar rotação'} onClick={() => setPaused(!paused)}>{paused ? <Play size={18}/> : <Pause size={18}/>}</button><span/>
          <button className="icon-button" aria-label="Aproximar" onClick={() => planet.current?.zoom(1)}><Plus size={18}/></button>
          <button className="icon-button" aria-label="Afastar" onClick={() => planet.current?.zoom(-1)}><Minus size={18}/></button>
          <button className="icon-button" aria-label="Restaurar câmera" onClick={() => planet.current?.reset()}><RotateCcw size={17}/></button><span/>
          <button className="icon-button" aria-label="Capturar imagem" onClick={capture}><Camera size={18}/></button>
          <button className="icon-button" aria-label={immersive ? 'Sair do modo imersivo' : 'Modo imersivo'} onClick={() => setImmersive(!immersive)}>{immersive ? <Minimize size={18}/> : <Maximize size={18}/>}</button>
        </div>
      </section>
      <aside className="inspector">
        <div className="inspector-header"><span><span className="live-dot"/> LABORATÓRIO DE MUNDOS</span><Orbit size={18}/></div>
        {tab === 'collection' ? <div className="collection"><div className="eyebrow">SEU ARQUIVO PESSOAL</div><h2>Pequenos universos.</h2><p className="muted">Suas criações, salvas neste navegador.</p>{collection.length === 0 ? <div className="empty"><Bookmark size={32}/><h3>Um espaço para suas ideias.</h3><p>Personalize um planeta no estúdio e salve sua primeira descoberta.</p><button className="secondary" onClick={() => setTab('studio')}>Abrir estúdio</button></div> : <div className="saved-list">{collection.map(w => <div className="saved-world" key={w.id}><button onClick={() => { select(w); setTab('studio'); }}><MiniPlanet world={w}/><span><strong>{w.name}</strong><small>{w.kind}</small></span></button><button className="icon-button" aria-label={`Excluir ${w.name}`} onClick={() => { if (persist(collection.filter(item => item.id !== w.id))) setToast('Mundo removido da coleção.'); }}><Trash2 size={16}/></button></div>)}</div>}</div> : <>
          <div className="world-heading"><div className="eyebrow">{tab === 'studio' ? 'MODO CRIAÇÃO' : 'EM OBSERVAÇÃO'} <span className="pill">{modified ? 'PERSONALIZADO' : 'CONCEITO'}</span></div><h2>{world.name}<span>✦</span></h2><p>{world.description}</p></div>
          <div className="world-stats"><div><span>SUPERFÍCIE</span><strong>{world.water}% <small>oceano</small></strong></div><div><span>ATMOSFERA</span><strong>{world.glow}% <small>intensidade</small></strong></div></div>
          {tab === 'explore' ? <div className="explore-detail"><div className="section-title"><Layers size={16}/><h3>Um mundo nas suas mãos</h3></div><p>Gire o planeta, encontre um novo ângulo ou entre no estúdio para redesenhar sua superfície.</p><div className="feature-line"><span>Superfície procedural</span><Check size={16}/></div><div className="feature-line"><span>Atmosfera em tempo real</span><Check size={16}/></div><div className="feature-line"><span>Infinitas perspectivas</span><Check size={16}/></div><button className="secondary wide" onClick={() => setTab('studio')}>Personalizar planeta<SlidersHorizontal size={16}/></button></div> : <div className="controls"><div className="section-title"><SlidersHorizontal size={16}/><h3>Composição do mundo</h3><button className="text-button" onClick={() => { select(worlds.find(w => w.id === world.id) || worlds[0]); setToast('Configuração inicial restaurada.'); }}>Restaurar</button></div>
            {([{ key: 'water', label: 'Oceanos' }, { key: 'clouds', label: 'Nuvens' }, { key: 'glow', label: 'Atmosfera' }, { key: 'speed', label: 'Rotação' }, { key: 'light', label: 'Posição da luz' }] as const).map(({ key, label }) => <label className="slider-label" key={key}><span>{label}<output>{world[key]}{key === 'speed' ? '' : '%'}</output></span><input aria-label={label} type="range" min="0" max="100" value={world[key]} style={{ '--fill': `${world[key]}%` } as React.CSSProperties} onChange={e => change(key, Number(e.target.value))}/></label>)}
            <div className="palette"><label>Terreno<input aria-label="Cor do terreno" type="color" value={world.land} onChange={e => change('land', e.target.value)}/></label><label>Oceano<input aria-label="Cor do oceano" type="color" value={world.color} onChange={e => change('color', e.target.value)}/></label><label>Atmosfera<input aria-label="Cor da atmosfera" type="color" value={world.atmosphere} onChange={e => change('atmosphere', e.target.value)}/></label></div>
            <div className="toggle-line"><span>Anéis orbitais</span><button role="switch" aria-label="Anéis orbitais" aria-checked={world.rings} className={`switch ${world.rings ? 'on' : ''}`} onClick={() => change('rings', !world.rings)}><span/></button></div>
            <button className="secondary wide randomize" onClick={() => { change('seed', Math.random() * 30); setToast('Uma nova geografia foi descoberta.'); }}><Sparkles size={16}/>Gerar nova geografia</button>
          </div>}
          <button className="save-button" onClick={() => { setName(world.name); setSaveOpen(true); }}><Bookmark size={17}/>Salvar na coleção<Plus size={16}/></button>
          <p className="local-note">Seu universo fica salvo neste dispositivo.</p>
        </>}
      </aside>
      <section className="destinations" aria-label="Mundos para explorar"><div className="destinations-title"><div><span className="eyebrow">ESCOLHA SEU PRÓXIMO DESTINO</span><h2>O desconhecido espera.</h2></div><span className="world-count">4 mundos para descobrir</span></div><div className="world-grid">{worlds.map((w, i) => <button className={`world-card ${world.id === w.id ? 'selected' : ''}`} key={w.id} onClick={() => select(w)} aria-pressed={world.id === w.id}><MiniPlanet world={w}/><span className="card-content"><small>{w.kind}</small><strong>{w.name}</strong><span>{['Oceanos & arquipélagos', 'Fogo & terra', 'Poeira & luz', 'Gelo & silêncio'][i]}</span></span><span className="card-end">{world.id === w.id ? <span className="selected-dot"/> : <ChevronRight size={17}/>}</span></button>)}</div></section>
    </main>
    <footer><span>FEITO DE CURIOSIDADE. MOVIDO PELA IMAGINAÇÃO.</span><div><button onClick={() => setQuality(!quality)}>{quality ? 'Alta qualidade' : 'Modo econômico'}</button><span className="footer-divider"/><button onClick={() => void toggleSound()} aria-pressed={sound}>{sound ? <Volume2 size={15}/> : <VolumeX size={15}/>}Som {sound ? 'ligado' : 'desligado'}</button><span className="footer-divider"/><span>ÓRBITA LAB / 2026</span></div></footer>
    {toast && <div className="toast" role="status"><Check size={17}/>{toast}</div>}
    <dialog ref={modal} onCancel={() => { setAbout(false); setSaveOpen(false); }} onClick={e => { if (e.target === e.currentTarget) { setAbout(false); setSaveOpen(false); } }}><button className="icon-button close-modal" aria-label="Fechar" onClick={() => { setAbout(false); setSaveOpen(false); }}><X size={20}/></button>{saveOpen ? <form onSubmit={e => { e.preventDefault(); save(); }}><Bookmark className="dialog-icon" size={30}/><h2>Uma descoberta sua.</h2><p>Dê um nome a este mundo para encontrá-lo na coleção.</p><label className="name-label" htmlFor="world-name">Nome do mundo</label><input id="world-name" autoFocus value={name} maxLength={32} onChange={e => setName(e.target.value)} required placeholder="Meu novo mundo"/><button className="primary wide" type="submit" disabled={!name.trim()}>Salvar mundo<Check size={17}/></button></form> : <><Orbit className="dialog-icon" size={36}/><h2>Um laboratório de possibilidades.</h2><p>Órbita é uma experiência criativa de Lucas Amorim para explorar mundos imaginários, construída com React, TypeScript e Three.js.</p><p>Os planetas são conceitos artísticos gerados proceduralmente. Os controles não representam uma simulação científica.</p><p>Arraste para orbitar, use + e − para aproximar e pressione Esc para sair do modo imersivo. Suas criações ficam apenas neste navegador.</p><a className="secondary wide" href="https://github.com/LUCASAMR23/Orbita" target="_blank" rel="noreferrer">Explorar o código</a></>}</dialog>
  </div>;
}
