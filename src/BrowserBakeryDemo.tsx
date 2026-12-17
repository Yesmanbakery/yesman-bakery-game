import { useEffect, useMemo, useState } from "react";
import BakeryScene from "./BakeryScene";
import "./browser-demo.css";

type Save = {
  coins: number; flour: number; bread: number; xp: number;
  ovenLevel: number; readyAt: number | null; sold: number; baked: number; claimedMissions: string[];
};
const KEY = "yesman-bakery-playtest-v2";
const INITIAL: Save = { coins: 120, flour: 12, bread: 0, xp: 0, ovenLevel: 1, readyAt: null, sold: 0, baked: 0, claimedMissions: [] };
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
function readSave(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return INITIAL;
    const v = JSON.parse(raw) as Partial<Save>;
    const number = (x: unknown, fallback: number) => typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : fallback;
    return {
      coins: number(v.coins, INITIAL.coins), flour: number(v.flour, INITIAL.flour),
      bread: number(v.bread, INITIAL.bread), xp: number(v.xp, INITIAL.xp),
      ovenLevel: clamp(Math.floor(number(v.ovenLevel, 1)), 1, 2),
      readyAt: typeof v.readyAt === "number" && Number.isFinite(v.readyAt) ? v.readyAt : null,
      sold: number(v.sold, 0), baked: number(v.baked, 0),
      claimedMissions: Array.isArray(v.claimedMissions) ? v.claimedMissions.filter((id): id is string => typeof id === "string" && ["first-bake", "three-orders", "oven-upgrade"].includes(id)) : [],
    };
  } catch { return INITIAL; }
}
export default function BrowserBakeryDemo() {
  const [game, setGame] = useState<Save>(readSave);
  const [now, setNow] = useState(Date.now());
  const [tab, setTab] = useState<"home" | "workshop" | "shop">("home");
  const [notice, setNotice] = useState("¡Bienvenido! Tu primera panadería está lista.");
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(game)); }
    catch { setNotice("No se pudo guardar en este dispositivo. La demo sigue funcionando."); }
  }, [game]);
  useEffect(() => {
    if (game.readyAt !== null && now >= game.readyAt) {
      setGame(g => g.readyAt !== null && now >= g.readyAt ? { ...g, bread: g.bread + 1, baked: g.baked + 1, xp: g.xp + 5, readyAt: null } : g);
      const nextXp = game.xp + 5;
      const levelUp = Math.floor(nextXp / 100) > Math.floor(game.xp / 100);
      setNotice("¡Horneado terminado! +1 pan (inventario: " + (game.bread + 1) + "), producción acumulada: " + (game.baked + 1) + " panes, +5 XP (total: " + nextXp + " XP)." + (levelUp ? " ¡Subiste al nivel " + (1 + Math.floor(nextXp / 100)) + "!" : ""));
    }
  }, [now, game.readyAt]);
  const level = 1 + Math.floor(game.xp / 100);
  const xpInLevel = game.xp % 100;
  const remaining = game.readyAt === null ? 0 : Math.max(0, Math.ceil((game.readyAt - now) / 1000));
  const duration = game.ovenLevel > 1 ? 15 : 20;
  const progress = game.readyAt === null ? 0 : clamp(100 - (remaining / duration) * 100, 0, 100);
  const mission = useMemo(() => [
    { id: "first-bake", label: "Hornea tu primer pan", progress: game.baked > 0 || game.bread > 0 || game.sold > 0 ? 1 : 0, target: 1, done: game.baked > 0 || game.bread > 0 || game.sold > 0, reward: 5 },
    { id: "three-orders", label: "Entrega 3 pedidos", progress: Math.min(game.sold, 3), target: 3, done: game.sold >= 3, reward: 20 },
    { id: "oven-upgrade", label: "Mejora tu horno", progress: game.ovenLevel > 1 ? 1 : 0, target: 1, done: game.ovenLevel > 1, reward: 15 },
  ].map(m => ({ ...m, claimed: game.claimedMissions.includes(m.id) })), [game.bread, game.baked, game.sold, game.ovenLevel, game.claimedMissions]);

  function openWorkshop() {
    setTab("workshop");
    setNotice("Tu obrador está listo. Pulsa Iniciar producción cuando quieras comenzar.");
  }

  function startBake() {
    if (game.readyAt !== null) return;
    if (game.flour < 2) { setNotice("Necesitas 2 kg de harina para preparar un lote."); setTab("shop"); return; }
    if (game.coins < 8) { setNotice("Necesitas 8 monedas para cubrir la operación."); return; }
    setGame(g => ({ ...g, flour: g.flour - 2, coins: g.coins - 8, readyAt: Date.now() + duration * 1000 }));
    setNotice("Producción iniciada: -2 kg de harina (quedan " + (game.flour - 2) + " kg), -8 monedas (saldo: " + (game.coins - 8) + "). El lote tarda " + duration + " segundos.");
    setTab("workshop");
  }
  function buyFlour() {
    if (game.coins < 5) { setNotice("Te faltan monedas para comprar harina."); return; }
    setGame(g => ({ ...g, coins: g.coins - 5, flour: g.flour + 1 }));
    setNotice("Compra confirmada: +1 kg de harina (total: " + (game.flour + 1) + " kg). Monedas: -5 (saldo: " + (game.coins - 5) + ").");
  }
  function deliverOrder() {
    if (game.bread < 1) { setNotice("Todavía no tienes pan listo para entregar."); return; }
    setGame(g => ({ ...g, bread: g.bread - 1, coins: g.coins + 25, xp: g.xp + 10, sold: g.sold + 1 }));
    const nextXp = game.xp + 10;
    const levelUp = Math.floor(nextXp / 100) > Math.floor(game.xp / 100);
    setNotice("¡Pedido entregado! -1 pan (quedan " + (game.bread - 1) + "), +25 monedas (saldo: " + (game.coins + 25) + "), +10 XP (total: " + nextXp + ")." + (levelUp ? " ¡Subiste al nivel " + (1 + Math.floor(nextXp / 100)) + "!" : ""));
  }
  function upgradeOven() {
    if (game.ovenLevel > 1) { setNotice("Tu horno ya tiene la mejora disponible en esta demo."); return; }
    if (game.coins < 50) { setNotice("La mejora cuesta 50 monedas. Sigue atendiendo pedidos."); return; }
    setGame(g => ({ ...g, coins: g.coins - 50, ovenLevel: 2 }));
    setNotice("Mejora comprada: Horno eficiente I. Monedas: -50 (saldo: " + (game.coins - 50) + "). El siguiente lote tardará 15 segundos.");
  }
  function claimMission(id: string) {
    const selectedMission = mission.find(item => item.id === id);
    if (!selectedMission || !selectedMission.done || selectedMission.claimed) return;
    setGame(g => g.claimedMissions.includes(id) ? g : { ...g, xp: g.xp + selectedMission.reward, claimedMissions: [...g.claimedMissions, id] });
    const nextXp = game.xp + selectedMission.reward;
    const levelUp = Math.floor(nextXp / 100) > Math.floor(game.xp / 100);
    setNotice("Misión reclamada: +" + selectedMission.reward + " XP (total: " + nextXp + ")." + (levelUp ? " ¡Subiste al nivel " + (1 + Math.floor(nextXp / 100)) + "!" : ""));
  }
  function reset() {
    setGame(INITIAL); setShowReset(false); setNotice("Partida reiniciada. ¡A construir tu panadería!");
  }
  return <main className="play-shell">
    <div className="play-demo-banner"><b>VERSIÓN DE PRUEBA · DATOS FICTICIOS</b><span>Tu progreso se guarda solo en este navegador. No usa $PAN ni dinero real.</span></div>
    <header className="play-header"><div className="play-logo">🥐</div><div className="play-brand"><small>EL COMIENZO DE UN IMPERIO</small><b>YESMAN <i>BAKERY</i></b></div><div className="play-level"><small>NIVEL</small><b>{level}</b></div></header>
    <section className="play-wallet">
      <div><span>🪙</span><small>MONEDAS</small><b>{game.coins}</b></div>
      <div><span>🌾</span><small>HARINA</small><b>{game.flour} kg</b></div>
      <div><span>🥖</span><small>PAN LISTO</small><b>{game.bread}</b></div>
    </section>
    <section className="play-xp"><div><b>Tu progreso</b><strong>{game.xp} XP</strong></div><div className="play-track"><i style={{width: xpInLevel + "%"}}/></div><small>{xpInLevel}/100 XP para el siguiente nivel</small></section>
    <section className="play-scene"><div className="play-scene-label"><span>✦ TU PRIMER LOCAL</span><span className="play-open">● ABIERTA</span></div><BakeryScene isBaking={game.readyAt !== null} hasFreshBread={game.bread > 0} deliveredOrders={game.sold} breadCount={game.bread}/><div className="play-scene-caption">HORNEADO FRESCO, TODOS LOS DÍAS</div></section>
    <div className="play-notice" role="status" aria-live="polite" aria-atomic="true">✦ {notice}</div>
    <nav className="play-tabs"><button className={tab==="home"?"selected":""} onClick={()=>setTab("home")}>⌂<small>Panadería</small></button><button className={tab==="workshop"?"selected":""} onClick={()=>setTab("workshop")}>♨<small>Obrador</small></button><button className={tab==="shop"?"selected":""} onClick={()=>setTab("shop")}>▧<small>Almacén</small></button></nav>
    {tab==="home" && <section className="play-panel"><div className="play-panel-heading"><div><small>GESTIONA TU NEGOCIO</small><h2>¡Manos a la masa!</h2></div><span>GESTIÓN</span></div><div className="play-action-grid"><button onClick={openWorkshop} className="play-action main-action"><span>👩‍🍳</span><b>Preparar pan</b><small>2 kg harina · 8 monedas</small></button><button onClick={deliverOrder} className="play-action"><span>🛍️</span><b>Entregar pedido</b><small>Recibe 25 monedas</small></button></div><div className="play-subheading"><b>Misiones del panadero</b><small>OBJETIVOS</small></div><div className="play-delivery-counter">Pedidos entregados en total: <b>{game.sold}</b></div>{mission.map((m,i)=><div className="play-mission" key={m.id}><span className={m.done?"mission-done":"mission-icon"}>{m.done?"✓":i===0?"🥖":i===1?"📦":"🔥"}</span><div><b>{m.label}</b><small>Progreso: {m.progress}/{m.target} · Recompensa: {m.reward} XP</small></div>{m.claimed?<strong>COBRADA</strong>:m.done?<button className="mission-claim" onClick={()=>claimMission(m.id)}>COBRAR</button>:<strong>EN CURSO</strong>}</div>)}</section>}
    {tab==="workshop" && <section className="play-panel"><div className="play-panel-heading"><div><small>PRODUCCIÓN ARTESANAL</small><h2>El obrador</h2></div><span>RECETA 01</span></div><div className="play-oven"><div className="oven-emoji">{game.readyAt!==null?"🔥":"🥖"}</div><div><b>Pan de la casa</b><small>{game.ovenLevel>1?"Horno eficiente":"Horno tradicional"} · {duration} segundos en demo</small></div></div>{game.readyAt!==null?<><div className="play-bake-row"><b>Horneando tu pan…</b><strong>{remaining}s</strong></div><div className="play-track bake-track"><i style={{width:progress+"%"}}/></div></>:<button className="play-primary" onClick={startBake}>🥐 Iniciar producción</button>}<button className="play-secondary" onClick={()=>setTab("home")}>Volver a la panadería</button></section>}
    {tab==="shop" && <section className="play-panel"><div className="play-panel-heading"><div><small>ABASTECIMIENTO</small><h2>Almacén y equipo</h2></div><span>TIENDA</span></div><div className="play-store-item"><span>🌾</span><div><b>Harina de trigo</b><small>1 kg para tus recetas</small></div><button aria-label="Comprar 1 kg de harina por 5 monedas" onClick={buyFlour}>5 <span className="store-price-coin" aria-hidden="true">🪙</span></button></div><div className="play-store-item"><span>🔥</span><div><b>Horno eficiente I</b><small>Reduce el tiempo de producción de prueba</small></div><button aria-label={game.ovenLevel>1?"Horno ya comprado":"Mejorar horno por 50 monedas"} disabled={game.ovenLevel>1} onClick={upgradeOven}>{game.ovenLevel>1?"COMPRADO":<>50 <span className="store-price-coin" aria-hidden="true">🪙</span></>}</button></div><div className="play-small-note">Las velocidades y precios de esta demo son valores de prueba; no representan el balance definitivo del juego.</div></section>}
    <footer className="play-footer">YESMAN BAKERY · HECHO PARA CRECER <span>✦</span><button onClick={()=>setShowReset(true)}>Reiniciar demo</button></footer>
    {showReset && <div className="play-modal-backdrop" role="presentation"><div className="play-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title"><h2 id="reset-title">¿Empezar de nuevo?</h2><p>Se borrará el progreso local de esta demo en este navegador.</p><div><button onClick={()=>setShowReset(false)}>Cancelar</button><button className="confirm-reset" onClick={reset}>Reiniciar</button></div></div></div>}
  </main>;
}
