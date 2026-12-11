import { useState } from 'react';

type Tab = 'panaderia' | 'produccion' | 'inventario';

export default function App() {
  const [tab, setTab] = useState<Tab>('panaderia');
  const [coins, setCoins] = useState(120);
  const [flour, setFlour] = useState(12);
  const [bread, setBread] = useState(0);
  const [message, setMessage] = useState('¡Tu panadería está lista para abrir!');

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
      <header className="topbar">
        <div className="brand-mark">🥐</div>
        <div className="brand-copy"><span className="eyebrow">TU NEGOCIO, TU HISTORIA</span><strong>YESMAN <i>BAKERY</i></strong></div>
        <div className="level-pill"><span>⭐</span><div><small>NIVEL</small><b>01</b></div></div>
      </header>

      <section className="resource-row" aria-label="Recursos">
        <div className="resource"><span className="resource-icon">🪙</span><div><small>MONEDAS</small><b>{coins}</b></div><span className="plus">+</span></div>
        <div className="resource"><span className="resource-icon">🌾</span><div><small>HARINA</small><b>{flour} kg</b></div></div>
      </section>

      <section className="welcome">
        <div><span className="eyebrow">BIENVENIDO A CASA</span><h1>Un día delicioso<br/>comienza aquí.</h1><p>Tu pequeña panadería tiene un gran futuro.</p></div>
        <div className="sun-badge">☀️</div>
      </section>

      <section className="bakery-scene" aria-label="Vista de la panadería">
        <div className="scene-window"><span>☀</span><div className="window-hill hill-one"/><div className="window-hill hill-two"/></div>
        <div className="scene-sign">HORNEADO CON AMOR <span>♥</span></div>
        <div className="shelf shelf-top"><span>🥖</span><span>🥐</span><span>🍞</span></div>
        <div className="oven"><div className="oven-top">OVEN</div><div className="oven-door"><span>🔥</span></div><div className="oven-knobs">●　●</div></div>
        <div className="counter"><div className="counter-top"><span>🥨</span><span>🥯</span><span>🥖</span><span>🥐</span></div><div className="counter-front"><b>YESMAN</b><small>BAKERY & CO.</small></div></div>
        <div className="plant">🪴</div>
        <div className="scene-caption">PANADERÍA · ABIERTA</div>
      </section>

      <div className="status-message" role="status"><span>✦</span>{message}</div>

      <section className="action-panel">
        {tab === 'panaderia' && <>
          <div className="section-heading"><div><span className="eyebrow">TU PANADERÍA</span><h2>¿Qué hacemos hoy?</h2></div><span className="open-tag">● ABIERTA</span></div>
          <div className="action-grid">
            <button className="action-card primary" onClick={() => setTab('produccion')}><span className="action-emoji">👩‍🍳</span><b>Preparar</b><small>Crear productos</small><span className="card-arrow">↗</span></button>
            <button className="action-card" onClick={sellBread}><span className="action-emoji">🛍️</span><b>Vender</b><small>{bread} lotes listos</small><span className="card-arrow">↗</span></button>
          </div>
        </>}
        {tab === 'produccion' && <>
          <div className="section-heading"><div><span className="eyebrow">OBRADOR</span><h2>Producción</h2></div><span className="open-tag">RECETA 01</span></div>
          <div className="recipe-card"><div className="recipe-emoji">🥖</div><div className="recipe-info"><b>Pan de la casa</b><small>Necesitas 2 kg de harina · 1 lote</small><small>Tiempo estimado: 5 minutos</small></div><button className="produce-button" onClick={produceBread}>Preparar</button></div>
          <button className="text-button" onClick={() => setTab('panaderia')}>← Volver a la panadería</button>
        </>}
        {tab === 'inventario' && <>
          <div className="section-heading"><div><span className="eyebrow">DESPENSA</span><h2>Inventario</h2></div><span className="open-tag">EN STOCK</span></div>
          <div className="inventory-row"><span>🌾</span><div><b>Harina de trigo</b><small>Ingrediente básico</small></div><strong>{flour} kg</strong></div>
          <div className="inventory-row"><span>🥖</span><div><b>Pan de la casa</b><small>Producto terminado</small></div><strong>{bread} lotes</strong></div>
          <button className="text-button" onClick={() => setTab('panaderia')}>← Volver a la panadería</button>
        </>}
      </section>

      <nav className="bottom-nav" aria-label="Navegación principal">
        <button className={tab === 'panaderia' ? 'active' : ''} onClick={() => setTab('panaderia')}><span>🏠</span><small>Inicio</small></button>
        <button className={tab === 'produccion' ? 'active' : ''} onClick={() => setTab('produccion')}><span>🥣</span><small>Producción</small></button>
        <button className={tab === 'inventario' ? 'active' : ''} onClick={() => setTab('inventario')}><span>📦</span><small>Inventario</small></button>
      </nav>
      <footer>HECHO CON CARIÑO · YESMAN BAKERY <span>✦</span></footer>
    </main>
  );
}