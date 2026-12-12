import { useEffect, useState } from 'react';
import BakeryScene from './BakeryScene';

type Tab = 'panaderia' | 'produccion' | 'inventario';
type GameSave = { coins: number; flour: number; bread: number };
const SAVE_KEY = 'yesman-bakery-prototype-v1';

function loadGame(): GameSave {
  const initial: GameSave = { coins: 120, flour: 12, bread: 0 };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return initial;
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return initial;
    const data = saved as Record<string, unknown>;
    const valid = (value: unknown): value is number =>
      typeof value === 'number' && Number.isFinite(value) && value >= 0;
    if (!valid(data.coins) || !valid(data.flour) || !valid(data.bread)) return initial;
    return { coins: data.coins, flour: data.flour, bread: data.bread };
  } catch {
    return initial;
  }
}

export default function App() {
  const [tab, setTab] = useState<Tab>('panaderia');
  const [savedGame] = useState<GameSave>(loadGame);
  const [coins, setCoins] = useState(savedGame.coins);
  const [flour, setFlour] = useState(savedGame.flour);
  const [bread, setBread] = useState(savedGame.bread);
  const [message, setMessage] = useState('¡Tu panadería está lista para abrir!');

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ coins, flour, bread }));
    } catch {
      setMessage('No se pudo guardar en este dispositivo. Puedes seguir probando.');
    }
  }, [coins, flour, bread]);

  function produceBread() {
    if (flour < 2) {
      setMessage('Te falta harina. Revisa tu inventario.');
      setTab('inventario');
      return;
    }
    setFlour(value => value - 2);
    setBread(value => value + 1);
    setMessage('¡Un lote de pan recién horneado está listo!');
  }

  function sellBread() {
    if (bread < 1) {
      setMessage('Primero prepara un lote de pan.');
      setTab('produccion');
      return;
    }
    setBread(value => value - 1);
    setCoins(value => value + 25);
    setMessage('¡Venta realizada! Has ganado 25 monedas.');
  }

  return (
    <main className="game-shell">
      <aside className="demo-notice" role="note"><strong>DEMO DE NAVEGADOR</strong><span>Usa datos ficticios guardados solo en este dispositivo. Para jugar con tu cuenta, abre la Mini App desde Telegram.</span></aside>
      <header className="topbar">
        <div className="brand-mark">🥐</div>
        <div className="brand-copy"><span className="eyebrow">TU NEGOCIO, TU HISTORIA</span><strong>YESMAN <i>BAKERY</i></strong></div>
        <div className="level-pill"><span>✦</span><div><small>NIVEL</small><b>01</b></div></div>
      </header>

      <section className="resource-row" aria-label="Recursos">
        <div className="resource"><span className="resource-icon">🪙</span><div><small>MONEDAS</small><b>{coins}</b></div><span className="plus">+</span></div>
        <div className="resource"><span className="resource-icon">🌾</span><div><small>HARINA</small><b>{flour} kg</b></div></div>
        <div className="resource"><span className="resource-icon">🥖</span><div><small>PAN LISTO</small><b>{bread} lotes</b></div></div>
      </section>

      <section className="welcome">
        <div><span className="eyebrow">BIENVENIDO A TU SUEÑO</span><h1>Tu panadería,<br/><em>tu gran historia.</em></h1><p>Un lugar hecho para crear cosas deliciosas.</p></div>
        <div className="sun-badge">✦</div>
      </section>

      <section className="bakery-stage" aria-label="Vista principal de la panadería">
        <div className="stage-glow"/>
        <div className="stage-topline"><span>✦ TU LOCAL</span><span className="open-tag"><i/> ABIERTA</span></div>
        <BakeryScene />
        <div className="stage-bottom"><span>HORNEADO FRESCO, TODOS LOS DÍAS</span><b>01 <small>LOCAL</small></b></div>
      </section>

      <div className="status-message" role="status"><span>✦</span>{message}</div>

      <section className="action-panel">
        {tab === 'panaderia' && <>
          <div className="section-heading"><div><span className="eyebrow">TU PRÓXIMO PASO</span><h2>Haz crecer tu negocio</h2></div><span className="section-count">01 / 03</span></div>
          <div className="action-grid">
            <button type="button" className="action-card primary" onClick={() => setTab('produccion')}><span className="action-emoji">👩‍🍳</span><b>Ir a producción</b><small>Prepara pan recién hecho</small><span className="card-arrow">↗</span></button>
            <button type="button" className="action-card" onClick={sellBread}><span className="action-emoji">🛍️</span><b>Vender productos</b><small>{bread} lotes disponibles</small><span className="card-arrow">↗</span></button>
          </div>
        </>}
        {tab === 'produccion' && <>
          <div className="section-heading"><div><span className="eyebrow">EL CORAZÓN DEL NEGOCIO</span><h2>Obrador & producción</h2></div><span className="section-count">RECETA 01</span></div>
          <div className="recipe-card"><div className="recipe-emoji">🥖</div><div className="recipe-info"><b>Pan de la casa</b><small>2 kg de harina · 1 lote</small><small>Tiempo estimado: 5 minutos</small></div><button type="button" className="produce-button" onClick={produceBread}>Preparar</button></div>
          <button type="button" className="text-button" onClick={() => setTab('panaderia')}>← Volver a mi panadería</button>
        </>}
        {tab === 'inventario' && <>
          <div className="section-heading"><div><span className="eyebrow">CONTROL DEL NEGOCIO</span><h2>Tu inventario</h2></div><span className="section-count">EN STOCK</span></div>
          <div className="inventory-row"><span>🌾</span><div><b>Harina de trigo</b><small>Ingrediente básico</small></div><strong>{flour} kg</strong></div>
          <div className="inventory-row"><span>🥖</span><div><b>Pan de la casa</b><small>Producto terminado</small></div><strong>{bread} lotes</strong></div>
          <button type="button" className="text-button" onClick={() => setTab('panaderia')}>← Volver a mi panadería</button>
        </>}
      </section>

      <nav className="bottom-nav" aria-label="Navegación principal">
        <button type="button" className={tab === 'panaderia' ? 'active' : ''} onClick={() => setTab('panaderia')}><span>⌂</span><small>Mi local</small></button>
        <button type="button" className={tab === 'produccion' ? 'active' : ''} onClick={() => setTab('produccion')}><span>♨</span><small>Producción</small></button>
        <button type="button" className={tab === 'inventario' ? 'active' : ''} onClick={() => setTab('inventario')}><span>▤</span><small>Inventario</small></button>
      </nav>
      <footer>UNA HISTORIA QUE SE HORNEA DÍA A DÍA <span>✦</span></footer>
    </main>
  );
}
