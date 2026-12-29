import { useEffect, useMemo, useState } from "react";
import BakeryScene from "./BakeryScene";
import BrowserMarketplaceDemo from "./BrowserMarketplaceDemo";
import "./browser-demo.css";

type Save = {
  coins: number; flour: number; bread: number; cookies: number; cookieKits: number; xp: number;
  ovenLevel: number; readyAt: number | null; readyProductCode: "BREAD_HOUSE" | "COOKIES_HOME" | null;
  sold: number; baked: number; cookiesBaked: number; cookieGuideCompleted: boolean; claimedMissions: string[];
};
const KEY = "yesman-bakery-playtest-v2";
const INITIAL: Save = { coins: 120, flour: 12, bread: 0, cookies: 0, cookieKits: 0, xp: 0, ovenLevel: 1, readyAt: null, readyProductCode: null, sold: 0, baked: 0, cookiesBaked: 0, cookieGuideCompleted: false, claimedMissions: [] };
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
function readSave(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return INITIAL;
    const v = JSON.parse(raw) as Partial<Save>;
    const number = (x: unknown, fallback: number) => typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : fallback;
    return {
      coins: number(v.coins, INITIAL.coins), flour: number(v.flour, INITIAL.flour),
      bread: number(v.bread, INITIAL.bread), cookies: number(v.cookies, INITIAL.cookies),
      cookieKits: number(v.cookieKits, INITIAL.cookieKits), xp: number(v.xp, INITIAL.xp),
      ovenLevel: clamp(Math.floor(number(v.ovenLevel, 1)), 1, 2),
      readyAt: typeof v.readyAt === "number" && Number.isFinite(v.readyAt) ? v.readyAt : null,
      readyProductCode: v.readyProductCode === "COOKIES_HOME" ? "COOKIES_HOME" : (typeof v.readyAt === "number" ? "BREAD_HOUSE" : null),
      sold: number(v.sold, 0), baked: number(v.baked, 0), cookiesBaked: number(v.cookiesBaked, 0),
      cookieGuideCompleted: typeof v.cookieGuideCompleted === "boolean" ? v.cookieGuideCompleted : number(v.cookiesBaked, 0) > 0 || number(v.cookies, 0) >= 20 || number(v.cookieKits, 0) > 0,
      claimedMissions: Array.isArray(v.claimedMissions) ? v.claimedMissions.filter((id): id is string => typeof id === "string" && ["first-bake", "three-orders", "oven-upgrade"].includes(id)) : [],
    };
  } catch { return INITIAL; }
}
export default function BrowserBakeryDemo() {
  const [game, setGame] = useState<Save>(readSave);
  const [now, setNow] = useState(Date.now());
  const [tab, setTab] = useState<"home" | "workshop" | "shop" | "sell" | "earn" | "marketplace">("home");
  const [activeNav, setActiveNav] = useState("home");
  const [navTarget, setNavTarget] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<"bread" | "cookies">("bread");
  const [notice, setNotice] = useState("¡Bienvenido! Tu primera panadería está lista.");
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (!navTarget) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(navTarget)?.scrollIntoView({ behavior: "smooth", block: "start" });
      setNavTarget(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [tab, navTarget]);
  function navigate(key: string, nextTab: "home" | "workshop" | "shop" | "sell" | "earn" | "marketplace", target: string) {
    setActiveNav(key);
    setNavTarget(target);
    setTab(nextTab);
  }
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(game)); }
    catch { setNotice("No se pudo guardar en este dispositivo. La demo sigue funcionando."); }
  }, [game]);
  useEffect(() => {
    if (game.readyAt !== null && now >= game.readyAt) {
      const isCookies = game.readyProductCode === "COOKIES_HOME";
      const nextStock = isCookies ? game.cookies + 20 : game.bread + 1;
      const nextBaked = isCookies ? game.cookiesBaked + 1 : game.baked + 1;
      setGame(g => g.readyAt !== null && now >= g.readyAt
        ? { ...g, bread: isCookies ? g.bread : g.bread + 1, cookies: isCookies ? g.cookies + 20 : g.cookies,
            baked: isCookies ? g.baked : g.baked + 1, cookiesBaked: isCookies ? g.cookiesBaked + 1 : g.cookiesBaked,
            xp: g.xp + 5, readyAt: null, readyProductCode: null }
        : g);
      const nextXp = game.xp + 5;
      const levelUp = Math.floor(nextXp / 100) > Math.floor(game.xp / 100);
      const productName = isCookies ? "galletas" : "pan";
      setNotice("¡Producción terminada! +" + (isCookies ? "20 galletas" : "1 pan") + " (inventario: " + nextStock + "), lotes de " + productName + " producidos: " + nextBaked + ", +5 XP (total: " + nextXp + " XP)." + (levelUp ? " ¡Subiste al nivel " + (1 + Math.floor(nextXp / 100)) + "!" : ""));
    }
  }, [now, game.readyAt, game.readyProductCode]);
  const level = 1 + Math.floor(game.xp / 100);
  const xpInLevel = game.xp % 100;
  const remaining = game.readyAt === null ? 0 : Math.max(0, Math.ceil((game.readyAt - now) / 1000));
  const activeRecipe = game.readyAt !== null
    ? (game.readyProductCode === "COOKIES_HOME" ? "cookies" : "bread")
    : selectedRecipe;
  const duration = activeRecipe === "cookies"
    ? (game.ovenLevel > 1 ? 18 : 24)
    : (game.ovenLevel > 1 ? 15 : 20);
  const progress = game.readyAt === null ? 0 : clamp(((duration * 1000 - Math.max(0, game.readyAt - now)) / (duration * 1000)) * 100, 0, 100);
  const cookieProduction = game.readyAt !== null && game.readyProductCode === "COOKIES_HOME";
  const showCookieGuide = !game.cookieGuideCompleted;
  const cookieGuideStep = !showCookieGuide ? "done" : cookieProduction ? "baking"
    : game.cookies >= 20 ? "deliver"
    : game.cookieKits < 1 ? (tab === "home" || tab === "sell" ? "choose" : tab === "workshop" ? "go-shop" : "buy-kit")
    : game.flour < 1 ? (tab === "home" ? "choose" : tab === "workshop" ? "go-shop" : "buy-flour")
    : tab === "shop" ? "return-workshop"
    : "start";
  const guided = (step: string) => cookieGuideStep === step ? " play-guided-action" : "";
  const mission = useMemo(() => [
    { id: "first-bake", label: "Hornea tu primer producto", progress: game.baked > 0 || game.cookiesBaked > 0 || game.bread > 0 || game.cookies > 0 || game.sold > 0 ? 1 : 0, target: 1, done: game.baked > 0 || game.cookiesBaked > 0 || game.bread > 0 || game.cookies > 0 || game.sold > 0, reward: 5 },
    { id: "three-orders", label: "Entrega 3 pedidos", progress: Math.min(game.sold, 3), target: 3, done: game.sold >= 3, reward: 20 },
    { id: "oven-upgrade", label: "Mejora tu horno", progress: game.ovenLevel > 1 ? 1 : 0, target: 1, done: game.ovenLevel > 1, reward: 15 },
  ].map(m => ({ ...m, claimed: game.claimedMissions.includes(m.id) })), [game.bread, game.cookies, game.baked, game.cookiesBaked, game.sold, game.ovenLevel, game.claimedMissions]);

  function openWorkshop(recipe: "bread" | "cookies" = "bread") {
    setSelectedRecipe(recipe);
    setActiveNav("workshop");
    setTab("workshop");
    setNotice(recipe === "cookies"
      ? "Receta de galletas seleccionada. Revisa los ingredientes y comienza cuando estés listo."
      : "Tu obrador está listo. Pulsa Iniciar producción cuando quieras comenzar.");
  }

  function startBake(recipe: "bread" | "cookies" = selectedRecipe) {
    if (game.readyAt !== null) return;
    const isCookies = recipe === "cookies";
    const flourNeeded = isCookies ? 1 : 2;
    const durationSeconds = isCookies ? (game.ovenLevel > 1 ? 18 : 24) : (game.ovenLevel > 1 ? 15 : 20);
    if (game.flour < flourNeeded) { setNotice("Necesitas " + flourNeeded + " kg de harina para esta receta."); setActiveNav("shop"); setTab("shop"); return; }
    if (isCookies && game.cookieKits < 1) { setNotice("Necesitas 1 kit de ingredientes para las galletas. Puedes comprarlo en el almacén."); setTab("shop"); return; }
    if (game.coins < 8) { setNotice("Necesitas 8 monedas para cubrir la operación."); return; }
    setGame(g => ({
      ...g, flour: g.flour - flourNeeded, cookieKits: isCookies ? g.cookieKits - 1 : g.cookieKits,
      coins: g.coins - 8, readyAt: Date.now() + durationSeconds * 1000,
      readyProductCode: isCookies ? "COOKIES_HOME" : "BREAD_HOUSE",
    }));
    setNotice(isCookies
      ? "Galletas en producción: -1 kg de harina (quedan " + (game.flour - 1) + " kg), -1 kit (quedan " + (game.cookieKits - 1) + "), -8 monedas de operación (saldo: " + (game.coins - 8) + "). Lote de 20 galletas: " + durationSeconds + " segundos en esta demo."
      : "Pan en producción: -2 kg de harina (quedan " + (game.flour - 2) + " kg), -8 monedas de operación (saldo: " + (game.coins - 8) + "). El lote tarda " + durationSeconds + " segundos.");
    setActiveNav("workshop");
    setTab("workshop");
  }
  function buyFlour() {
    if (game.coins < 5) { setNotice("Te faltan monedas para comprar harina."); return; }
    setGame(g => ({ ...g, coins: g.coins - 5, flour: g.flour + 1 }));
    setNotice("Compra confirmada: +1 kg de harina (total: " + (game.flour + 1) + " kg). Monedas: -5 (saldo: " + (game.coins - 5) + ").");
  }
  function deliverOrder(product: "bread" | "cookies" = "bread") {
    const isCookies = product === "cookies";
    const quantity = isCookies ? 20 : 1;
    const available = isCookies ? game.cookies : game.bread;
    if (available < quantity) {
      setNotice(isCookies ? "Necesitas 20 galletas listas para entregar el lote." : "Todavía no tienes pan listo para entregar.");
      return;
    }
    setGame(g => ({
      ...g, bread: isCookies ? g.bread : g.bread - 1, cookies: isCookies ? g.cookies - 20 : g.cookies,
      coins: g.coins + 25, xp: g.xp + 10, sold: g.sold + 1,
      cookieGuideCompleted: isCookies ? true : g.cookieGuideCompleted,
    }));
    const nextXp = game.xp + 10;
    const levelUp = Math.floor(nextXp / 100) > Math.floor(game.xp / 100);
    setNotice(isCookies
      ? "¡Lote de galletas entregado! -20 galletas (quedan " + (game.cookies - 20) + "), +25 monedas (saldo: " + (game.coins + 25) + "), +10 XP (total: " + nextXp + " XP)." + (levelUp ? " ¡Subiste al nivel " + (1 + Math.floor(nextXp / 100)) + "!" : "")
      : "¡Pedido de pan entregado! -1 pan (quedan " + (game.bread - 1) + "), +25 monedas (saldo: " + (game.coins + 25) + "), +10 XP (total: " + nextXp + " XP)." + (levelUp ? " ¡Subiste al nivel " + (1 + Math.floor(nextXp / 100)) + "!" : ""));
  }

  function buyCookieKit() {
    if (game.coins < 5) { setNotice("Necesitas 5 monedas para comprar un kit de ingredientes."); return; }
    setGame(g => ({ ...g, coins: g.coins - 5, cookieKits: g.cookieKits + 1 }));
    setNotice("Kit comprado: -5 monedas (saldo: " + (game.coins - 5) + "), +1 kit de ingredientes (total: " + (game.cookieKits + 1) + ").");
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
    <header id="play-home" className="play-header"><div className="play-logo">🥐</div><div className="play-brand"><small>EL COMIENZO DE UN IMPERIO</small><b>DULCE LINAJE <i>M&amp;R</i></b></div><div className="play-level"><small>NIVEL</small><b>{level}</b></div></header>
    {tab==="home" && <>
    <section className="play-wallet" aria-label="Monedas y activos digitales">
      <div><span>🪙</span><small>MONEDAS DEL JUEGO</small><b>{game.coins}</b></div>
      <div className="play-token-card"><span className="play-pan-token">PAN</span><small>TOKEN PAN</small><b>—</b><em>En preparación</em></div>
      <div className="play-token-card"><span>💵</span><small>USDT</small><b>—</b><em>No conectado</em></div>
      <div className="play-token-card"><span>🪙</span><small>GRAM</small><b>—</b><em>No conectado</em></div>
    </section>
    <section className="play-xp"><div><b>Tu progreso</b><strong>{game.xp} XP</strong></div><div className="play-track"><i style={{width: xpInLevel + "%"}}/></div><small>{xpInLevel}/100 XP para el siguiente nivel</small></section>
    </>}
    <section className="play-scene"><div className="play-scene-label"><span>✦ TU PRIMER LOCAL</span><span className="play-open">● ABIERTA</span></div><BakeryScene isBaking={game.readyAt !== null} hasFreshBread={game.bread > 0} deliveredOrders={game.sold} breadCount={game.bread}/><div className="play-scene-caption">HORNEADO FRESCO, TODOS LOS DÍAS</div></section>
    <div className="play-notice" role="status" aria-live="polite" aria-atomic="true">✦ {notice}</div>
    <nav className="play-tabs" aria-label="Navegación principal"><button className={activeNav==="home"?"selected":""} aria-current={activeNav==="home"?"page":undefined} onClick={()=>navigate("home","home","play-home")}><span>🏠</span><small>Panadería</small></button><button className={activeNav==="shop"?"selected":""} aria-current={activeNav==="shop"?"page":undefined} onClick={()=>navigate("shop","shop","play-shop")}><span>🛒</span><small>Tienda</small></button><button className={activeNav==="workshop"?"selected":""} aria-current={activeNav==="workshop"?"page":undefined} onClick={()=>navigate("workshop","workshop","play-workshop")}><span>🍞</span><small>Producir</small></button><button className={activeNav==="sell"?"selected":""} aria-current={activeNav==="sell"?"page":undefined} onClick={()=>navigate("sell","sell","play-home")}><span>🛍️</span><small>Vender</small></button><button className={activeNav==="earn"?"selected":""} aria-current={activeNav==="earn"?"page":undefined} onClick={()=>navigate("earn","earn","play-home")}><span>🎁</span><small>Ganar</small></button><button className={activeNav==="marketplace"?"selected":""} aria-current={activeNav==="marketplace"?"page":undefined} onClick={()=>navigate("marketplace","marketplace","play-marketplace")}><span>🤝</span><small>Mercado</small></button></nav>
    {tab==="sell" && <section id="play-sales" className="play-panel">
      <div className="play-panel-heading"><div><small>VENTAS Y ENTREGAS</small><h2>¡Manos a la masa!</h2></div><span>GESTIÓN</span></div>
      <div className="play-action-grid">
        <button onClick={() => openWorkshop("bread")} className="play-action main-action"><span>🥖</span><b>Preparar pan</b><small>2 kg harina · 8 monedas</small></button>
        <button onClick={() => openWorkshop("cookies")} className={"play-action" + guided("choose")}><span>🍪</span><b>Preparar galletas</b><small>1 kg + 1 kit · 8 monedas</small>{showCookieGuide&&cookieGuideStep==="choose"&&<small className="play-step-hint">SIGUIENTE PASO</small>}</button>
        <button onClick={() => deliverOrder("bread")} className="play-action"><span>🛍️</span><b>Entregar pan</b><small>+25 monedas</small></button>
        <button onClick={() => deliverOrder("cookies")} className={"play-action" + guided("deliver")}><span>📦</span><b>Entregar galletas</b><small>20 unidades · +25 monedas</small>{showCookieGuide&&cookieGuideStep==="deliver"&&<small className="play-step-hint">ENTREGA AQUÍ</small>}</button>
      </div>
    </section>}
    {tab==="earn" && <section id="play-missions" className="play-panel">
      <div className="play-panel-heading"><div><small>PROGRESO Y RECOMPENSAS</small><h2>Misiones del panadero</h2></div><span>OBJETIVOS</span></div>
      <div className="play-delivery-counter">Pedidos entregados en total: <b>{game.sold}</b></div>
      {mission.map((m,i)=><div className="play-mission" key={m.id}><span className={m.done?"mission-done":"mission-icon"}>{m.done?"✓":i===0?"🥖":i===1?"📦":"🔥"}</span><div><b>{m.label}</b><small>Progreso: {m.progress}/{m.target} · Recompensa: {m.reward} XP</small></div>{m.claimed?<strong>COBRADA</strong>:m.done?<button className="mission-claim" onClick={()=>claimMission(m.id)}>COBRAR</button>:<strong>EN CURSO</strong>}</div>)}
    </section>}
    {tab==="workshop" && <section id="play-workshop" className="play-panel">
      <div className="play-panel-heading"><div><small>PRODUCCIÓN ARTESANAL</small><h2>El obrador</h2></div><span>{activeRecipe==="cookies"?"RECETA 02":"RECETA 01"}</span></div><div className="play-stock-grid" aria-label="Productos disponibles"><div><span>🥖</span><small>PAN LISTO</small><b>{game.bread}</b></div><div><span>🍪</span><small>GALLETAS</small><b>{game.cookies}</b></div></div>
      <div className="play-recipe-switch" aria-label="Seleccionar receta">
        <button type="button" className={activeRecipe==="bread"?"selected":""} aria-pressed={activeRecipe==="bread"} disabled={game.readyAt!==null} onClick={()=>setSelectedRecipe("bread")}>🥖 Pan de la casa</button>
        <button type="button" className={activeRecipe==="cookies"?"selected":""} aria-pressed={activeRecipe==="cookies"} disabled={game.readyAt!==null} onClick={()=>setSelectedRecipe("cookies")}>🍪 Galletas caseras</button>
      </div>
      <div className="play-oven"><div className="oven-emoji">{game.readyAt!==null?"🔥":activeRecipe==="cookies"?"🍪":"🥖"}</div><div><b>{activeRecipe==="cookies"?"Galletas caseras":"Pan de la casa"}</b><small>{game.ovenLevel>1?"Horno eficiente":"Horno tradicional"} · {duration} segundos en demo</small></div></div>
      {activeRecipe==="cookies"
        ? <div className="play-recipe-cost"><b>Receta por lote</b><span>20 galletas · 1 kg harina · 1 kit · 8 monedas de operación · 6 min de referencia</span><small>Kit: 5 monedas · Venta del lote: 25 monedas · Resultado recurrente estimado: +7 monedas</small></div>
        : <div className="play-recipe-cost"><b>Receta por lote</b><span>1 pan · 2 kg harina · 8 monedas de operación · 5 min de referencia</span><small>Venta del lote: 25 monedas · Resultado recurrente estimado: +7 monedas</small></div>}
      {game.readyAt!==null
        ? <><div className="play-bake-row"><b>{game.readyProductCode==="COOKIES_HOME"?"Preparando tus galletas…":"Horneando tu pan…"}</b><strong>{remaining}s</strong></div><div className="play-track bake-track" role="progressbar" aria-label="Progreso de producción" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><i style={{width:progress+"%"}}/></div><small className="play-progress-label">{Math.round(progress)}% completado</small></>
        : <button className={"play-primary" + (activeRecipe==="cookies" ? guided("start") : "")} disabled={activeRecipe==="cookies"?(game.flour<1||game.cookieKits<1||game.coins<8):(game.flour<2||game.coins<8)} onClick={()=>startBake(activeRecipe)}> {activeRecipe==="cookies"?"🍪 Iniciar producción de galletas":"🥐 Iniciar producción de pan"}{activeRecipe==="cookies"&&showCookieGuide&&cookieGuideStep==="start"&&<span className="play-step-hint">TOCA AQUÍ</span>}</button>}
      <button className="play-secondary" onClick={()=>{setActiveNav("home");setTab("home");}}>Volver a la panadería</button>
    </section>}
    {tab==="shop" && <section id="play-shop" className="play-panel"><div className="play-panel-heading"><div><small>ABASTECIMIENTO</small><h2>Almacén y equipo</h2></div><span>TIENDA</span></div><div className="play-stock-summary"><span>🌾</span><div><small>HARINA DISPONIBLE</small><b>{game.flour} kg</b></div></div><div className="play-store-item"><span>🌾</span><div><b>Harina de trigo</b><small>1 kg para tus recetas</small></div><button className={showCookieGuide&&cookieGuideStep==="buy-flour" ? "play-guided-action" : ""} aria-label="Comprar 1 kg de harina por 5 monedas" disabled={game.coins<5} onClick={buyFlour}>5 <span className="store-price-coin" aria-hidden="true">🪙</span></button></div>
    <div className="play-store-item"><span>🍪</span><div><b>Kit de ingredientes para galletas</b><small>Azúcar, grasa, huevo, vainilla y sal · En inventario: {game.cookieKits}</small></div><button className={showCookieGuide&&cookieGuideStep==="buy-kit" ? "play-guided-action" : ""} aria-label="Comprar un kit de ingredientes por 5 monedas" disabled={game.coins<5} onClick={buyCookieKit}>5 <span className="store-price-coin" aria-hidden="true">🪙</span></button></div><div className="play-store-item"><span>🔥</span><div><b>Horno eficiente I</b><small>Reduce el tiempo de producción de prueba</small></div><button aria-label={game.ovenLevel>1?"Horno ya comprado":"Mejorar horno por 50 monedas"} disabled={game.ovenLevel>1} onClick={upgradeOven}>{game.ovenLevel>1?"COMPRADO":<>50 <span className="store-price-coin" aria-hidden="true">🪙</span></>}</button></div><div className="play-small-note">Las velocidades y precios de esta demo son valores de prueba; no representan el balance definitivo del juego.</div></section>}
    {tab==="marketplace" && <BrowserMarketplaceDemo coins={game.coins} breadUnits={game.bread} onCoinsChange={next => setGame(current => ({ ...current, coins: next }))} onBreadChange={next => setGame(current => ({ ...current, bread: next }))} />}
    <footer className="play-footer">Bakery Dulce Linaje M&R · HECHO PARA CRECER <span>✦</span><button onClick={()=>setShowReset(true)}>Reiniciar demo</button></footer>
    {showReset && <div className="play-modal-backdrop" role="presentation"><div className="play-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title"><h2 id="reset-title">¿Empezar de nuevo?</h2><p>Se borrará el progreso local de esta demo en este navegador.</p><div><button onClick={()=>setShowReset(false)}>Cancelar</button><button className="confirm-reset" onClick={reset}>Reiniciar</button></div></div></div>}
  </main>;
}
