import { useEffect, useRef, useState } from "react";
import {
  BakeryState,
  buyFlour,
  clearPlayerSession,
  createPlayerSession,
  enqueueProduction,
  fulfillCustomerOrder,
  getBakeryState,
  logoutPlayer,
  updatePlayerProfile,
} from "./lib/api";
import "./telegram-game.css";
import LoadingScreen from "./LoadingScreen";
import BakeryScene from "./BakeryScene";
import MarketplacePanel from "./MarketplacePanel";

type ViewState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; bakery: BakeryState }
  | { status: "logged-out" };

let bootstrapPromise: Promise<BakeryState> | null = null;

function loadPlayerState(): Promise<BakeryState> {
  if (!bootstrapPromise) {
    bootstrapPromise = createPlayerSession().then(() => getBakeryState()).catch((error) => {
      bootstrapPromise = null;
      throw error;
    });
  }
  return bootstrapPromise;
}

function friendlyError(error: unknown): string {
  const code = error instanceof Error ? error.message : "";
  const messages: Record<string, string> = {
    game_server_not_configured: "El servidor del juego todavía no está configurado.",
    telegram_launch_required: "Abre el juego desde su botón dentro de Telegram.",
    telegram_authentication_failed: "Telegram no pudo validar esta sesión. Cierra y vuelve a abrir el juego desde Telegram.",
    player_session_invalid_or_expired: "Tu sesión venció. Vuelve a entrar al juego.",
    player_session_required: "Necesitamos iniciar tu sesión de Telegram.",
    too_many_session_requests: "Has intentado entrar varias veces. Espera un momento y vuelve a intentarlo.",
    too_many_requests: "Hay muchas consultas en este momento. Espera un momento.",
    player_access_blocked: "Esta cuenta no tiene permiso para entrar al juego. Contacta al equipo de soporte.",
    player_unavailable: "Tu cuenta no está disponible en este momento. Vuelve a entrar más tarde.",
    player_profile_unavailable: "No pudimos preparar tu perfil. Inténtalo de nuevo.",
    player_wallet_unavailable: "No pudimos consultar tu billetera del juego. Inténtalo de nuevo.",
    player_inventory_unavailable: "No pudimos preparar tu inventario. Inténtalo de nuevo.",
    player_orders_unavailable: "No pudimos preparar tus primeros pedidos. Inténtalo de nuevo.",
    player_session_unavailable: "No pudimos abrir tu sesión segura. Inténtalo de nuevo.",
    bakery_state_unavailable: "No pudimos cargar el estado de tu panadería. Comprueba tu conexión.",
    bakery_profile_incomplete: "Tu perfil todavía no está completo. Vuelve a cargar el juego.",
    player_profile_update_failed: "No pudimos guardar tu apodo. Inténtalo de nuevo.",
    flour_purchase_unavailable: "No se pudo confirmar la compra de harina. Actualiza el estado antes de volver a intentarlo.",
    production_unavailable: "No se pudo confirmar el lote de producción. Actualiza el estado antes de volver a intentarlo.",
    order_fulfillment_unavailable: "No se pudo confirmar la entrega. Actualiza el estado antes de volver a intentarlo.",
    insufficient_funds: "No tienes monedas suficientes para esta operación.",
    flour_purchase_not_available: "No fue posible comprar esa cantidad de harina.",
    production_not_available: "No hay harina suficiente o la cola de producción está llena.",
    order_not_fulfillable: "Ese pedido todavía no se puede entregar. Comprueba que el pan esté terminado.",
    customer_order_not_found: "Ese pedido ya no está disponible.",
    invalid_display_name: "El apodo debe tener entre 2 y 32 caracteres válidos.",
    secure_random_unavailable: "Este dispositivo no ofrece el generador seguro necesario. Actualiza Telegram e inténtalo de nuevo.",
  };
  return messages[code] ?? "No pudimos completar la operación. Revisa tus recursos e inténtalo de nuevo.";
}

function formatRemaining(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function productionStatusLabel(status: unknown): string {
  if (status === "queued") return "En espera";
  if (status === "processing") return "En el horno";
  if (status === "completed") return "Listo para entregar";
  return "Estado pendiente";
}

function productLabel(productCode: unknown): string {
  const code = String(productCode ?? "").toUpperCase();
  if (code === "BREAD_HOUSE") return "pan";
  if (code === "COOKIES_HOME") return "galletas";
  return code.replace(/_/g, " ").toLowerCase() || "producto";
}

export default function TelegramGame() {
  const [view, setView] = useState<ViewState>({ status: "loading" });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [clockNow, setClockNow] = useState(() => Date.now());
  const [activeNav, setActiveNav] = useState("bakery");
  const [deliveredOrders, setDeliveredOrders] = useState(0);
  const previousBakeryRef = useRef<BakeryState | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let active = true;
    loadPlayerState()
      .then((bakery) => {
        if (active) {
          previousBakeryRef.current = bakery;
          setDisplayName(bakery.player.displayName ?? "");
          setView({ status: "ready", bakery });
        }
      })
      .catch((error: unknown) => {
        if (active) setView({ status: "error", message: friendlyError(error) });
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (view.status !== "ready") return;
    const targets = [
      ["bakery", "tg-nav-bakery"],
      ["shop", "tg-nav-shop"],
      ["produce", "tg-nav-produce"],
      ["sell", "tg-nav-sell"],
      ["earn", "tg-nav-earn"],
      ["marketplace", "tg-marketplace"],
    ] as const;
    const elements = targets.flatMap(([key, id]) => {
      const element = document.getElementById(id);
      return element instanceof HTMLElement ? [{ key, element }] : [];
    });
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) {
        const match = elements.find((item) => item.element === visible.target);
        if (match) setActiveNav(match.key);
      }
    }, { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    elements.forEach(({ element }) => observer.observe(element));
    return () => observer.disconnect();
  }, [view.status]);

  function goToSection(key: string, id: string) {
    setActiveNav(key);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Refresh server-authoritative production and order state while the game is open.
  useEffect(() => {
    if (view.status !== "ready" || busy) return;
    let active = true;
    const interval = window.setInterval(() => {
      getBakeryState()
        .then((bakery) => {
          if (!active) return;
          const previous = previousBakeryRef.current;
          const newlyCompleted = previous
            ? bakery.production.jobs.filter((job) => job.status === "completed" && !previous.production.jobs.some((oldJob) => oldJob.id === job.id && oldJob.status === "completed"))
            : [];
          if (newlyCompleted.length > 0 && previous) {
            const xpDelta = bakery.progress.totalXp - previous.progress.totalXp;
            const parts = [`${newlyCompleted.length} lote${newlyCompleted.length === 1 ? "" : "s"} terminado${newlyCompleted.length === 1 ? "" : "s"}`];
            const completedProductCodes = [...new Set(newlyCompleted.map((job) =>
              String(job.outputItemCode ?? job.recipeCode ?? "BREAD_HOUSE"),
            ))];
            for (const productCode of completedProductCodes) {
              const quantity = bakery.inventory.items[productCode]?.quantity
                ?? (productCode === "BREAD_HOUSE" ? bakery.inventory.breadUnits : 0);
              const previousQuantity = previous.inventory.items[productCode]?.quantity
                ?? (productCode === "BREAD_HOUSE" ? previous.inventory.breadUnits : 0);
              const delta = quantity - previousQuantity;
              if (delta !== 0) {
                parts.push(`${delta > 0 ? "+" : ""}${delta} ${productLabel(productCode)} (inventario: ${quantity})`);
              }
            }
            if (xpDelta !== 0) parts.push(`${xpDelta > 0 ? "+" : ""}${xpDelta} XP (total: ${bakery.progress.totalXp} XP)`);
            const activeBefore = previous.production.jobs.filter((job) => job.status === "queued" || job.status === "processing").length;
            const activeAfter = bakery.production.jobs.filter((job) => job.status === "queued" || job.status === "processing").length;
            if (activeAfter !== activeBefore) parts.push(`Lotes activos: ${activeAfter.toLocaleString("es-CO")}`);
            if (bakery.orders.length !== previous.orders.length) parts.push(`Pedidos abiertos: ${bakery.orders.length.toLocaleString("es-CO")}`);
            if (bakery.progress.level > previous.progress.level) parts.push(`¡Subiste al nivel ${bakery.progress.level}!`);
            setNotice(`¡Producción terminada! ${parts.join("; ")}.`);
          }
          previousBakeryRef.current = bakery;
          setView({ status: "ready", bakery });
        })
        .catch((error: unknown) => {
          if (!active) return;
          if (error instanceof Error && (error.message === "player_session_invalid_or_expired" || error.message === "player_session_required")) {
            clearPlayerSession();
            bootstrapPromise = null;
            setView({ status: "error", message: "Tu sesión ya no está activa. Vuelve a cargar para iniciar una sesión segura de Telegram." });
          }
        });
    }, 30_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [view.status, busy]);

  async function retry() {
    setView({ status: "loading" });
    try {
      let bakery: BakeryState;
      try {
        bakery = await getBakeryState();
      } catch (error) {
        const code = error instanceof Error ? error.message : "";
        if (code !== "player_session_required" && code !== "player_session_invalid_or_expired") {
          throw error;
        }
        clearPlayerSession();
        bootstrapPromise = null;
        bakery = await loadPlayerState();
      }
      previousBakeryRef.current = bakery;
      setDisplayName(bakery.player.displayName ?? "");
      setView({ status: "ready", bakery });
    } catch (error) {
      setView({ status: "error", message: friendlyError(error) });
    }
  }

  async function refreshAfter(action: () => Promise<unknown>, successMessage: string) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    let actionCompleted = false;
    try {
      await action();
      actionCompleted = true;
      const previous = view.status === "ready" ? view.bakery : null;
      const bakery = await getBakeryState();
      previousBakeryRef.current = bakery;
      setDisplayName(bakery.player.displayName ?? "");
      setView({ status: "ready", bakery });
      const changes: string[] = [];
      if (previous) {
        const coinDelta = bakery.wallet.coins - previous.wallet.coins;
        const flourDelta = (bakery.inventory.flourGrams - previous.inventory.flourGrams) / 1000;
        const xpDelta = bakery.progress.totalXp - previous.progress.totalXp;
        const signed = (value: number) => `${value > 0 ? "+" : ""}${value.toLocaleString("es-CO", { maximumFractionDigits: 2 })}`;
        if (coinDelta !== 0) changes.push(`${signed(coinDelta)} monedas (saldo: ${bakery.wallet.coins.toLocaleString("es-CO")})`);
        if (flourDelta !== 0) changes.push(`${signed(flourDelta)} kg de harina (total: ${(bakery.inventory.flourGrams / 1000).toLocaleString("es-CO", { maximumFractionDigits: 2 })} kg)`);
        const itemCodes = new Set([
          ...Object.keys(previous.inventory.items),
          ...Object.keys(bakery.inventory.items),
        ]);
        for (const itemCode of itemCodes) {
          const currentItem = bakery.inventory.items[itemCode];
          const previousItem = previous.inventory.items[itemCode];
          if ((currentItem?.unit ?? previousItem?.unit) !== "units") continue;
          const quantity = currentItem?.quantity ?? 0;
          const delta = quantity - (previousItem?.quantity ?? 0);
          if (delta !== 0) {
            changes.push(`${signed(delta)} ${productLabel(itemCode)} (inventario: ${quantity})`);
          }
        }
        if (xpDelta !== 0) changes.push(`${signed(xpDelta)} XP (total: ${bakery.progress.totalXp.toLocaleString("es-CO")} XP)`);
        const activeBefore = previous.production.jobs.filter((job) => job.status === "queued" || job.status === "processing").length;
        const activeAfter = bakery.production.jobs.filter((job) => job.status === "queued" || job.status === "processing").length;
        if (activeAfter !== activeBefore) changes.push(`Lotes activos: ${activeAfter.toLocaleString("es-CO")}`);
        if (bakery.orders.length !== previous.orders.length) changes.push(`Pedidos abiertos: ${bakery.orders.length.toLocaleString("es-CO")}`);
        if (bakery.progress.level > previous.progress.level) changes.push(`¡Subiste al nivel ${bakery.progress.level}!`);
      }
      setNotice(changes.length > 0 ? `${successMessage} ${changes.join("; ")}.` : successMessage);
    } catch (error) {
      if (actionCompleted) {
        // The server accepted the mutation. Force a fresh authenticated load
        // instead of inviting the player to repeat a potentially paid action.
        setView({ status: "error", message: "La operación se realizó, pero no pudimos actualizar la pantalla. Vuelve a cargar para consultar el saldo confirmado; no repitas la operación." });
      } else {
        if (error instanceof Error && (error.message === "player_session_invalid_or_expired" || error.message === "player_session_required")) {
          clearPlayerSession();
          bootstrapPromise = null;
          setView({ status: "error", message: "Tu sesión ya no está activa. Vuelve a cargar para iniciar una sesión segura de Telegram." });
        } else {
          setNotice(friendlyError(error));
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (busy) return;
    setBusy(true);
    try {
      await logoutPlayer();
      setView({ status: "logged-out" });
    } catch {
      setView({ status: "error", message: "No pudimos confirmar el cierre de sesión con el servidor. Inténtalo de nuevo." });
    } finally {
      clearPlayerSession();
      bootstrapPromise = null;
      setBusy(false);
    }
  }

  if (view.status === "loading") {
    return <LoadingScreen caption="Preparando tu sesión segura de Telegram..." />;
  }

  if (view.status === "error") {
    return <main className="tg-shell"><div className="tg-brand">🥐 DULCE LINAJE <i>M&amp;R</i></div><div className="tg-panel"><div className="tg-illustration">🧑‍🍳</div><h1>Un momento, panadero</h1><p>{view.message}</p><button className="tg-primary" onClick={retry}>Intentar de nuevo</button></div></main>;
  }

  if (view.status === "logged-out") {
    return <main className="tg-shell"><div className="tg-brand">🥐 DULCE LINAJE <i>M&amp;R</i></div><div className="tg-panel"><div className="tg-illustration">👋</div><h1>Sesión cerrada</h1><p>Tu cuenta está protegida. Puedes volver a entrar cuando quieras.</p><button className="tg-primary" onClick={retry}>Volver a entrar</button></div></main>;
  }

  const bakery = view.bakery;
  const flourKg = (bakery.inventory.flourGrams / 1000).toLocaleString("es-CO", { maximumFractionDigits: 2 });
  const activeJobs = bakery.production.jobs.filter((job) => job.status === "queued" || job.status === "processing").length;
  const completedJobs = bakery.production.jobs.filter((job) => job.status === "completed" && typeof job.id === "string");

  return (
    <main className="tg-shell">
      <header className="tg-header">
        <div className="tg-brand">🥐 DULCE LINAJE <i>M&amp;R</i></div>
        <button className="tg-logout" onClick={signOut} disabled={busy}>Salir</button>
      </header>
      <nav className="tg-main-nav" aria-label="Navegación principal">
        <button type="button" className={activeNav === "bakery" ? "active" : ""} aria-current={activeNav === "bakery" ? "page" : undefined} onClick={() => goToSection("bakery", "tg-nav-bakery")}><span aria-hidden="true">🏠</span><small>Panadería</small></button>
        <button type="button" className={activeNav === "shop" ? "active" : ""} aria-current={activeNav === "shop" ? "page" : undefined} onClick={() => goToSection("shop", "tg-nav-shop")}><span aria-hidden="true">🛒</span><small>Tienda</small></button>
        <button type="button" className={activeNav === "produce" ? "active" : ""} aria-current={activeNav === "produce" ? "page" : undefined} onClick={() => goToSection("produce", "tg-nav-produce")}><span aria-hidden="true">🍞</span><small>Producir</small></button>
        <button type="button" className={activeNav === "sell" ? "active" : ""} aria-current={activeNav === "sell" ? "page" : undefined} onClick={() => goToSection("sell", "tg-nav-sell")}><span aria-hidden="true">🛍️</span><small>Vender</small></button>
        <button type="button" className={activeNav === "earn" ? "active" : ""} aria-current={activeNav === "earn" ? "page" : undefined} onClick={() => goToSection("earn", "tg-nav-earn")}><span aria-hidden="true">🎁</span><small>Ganar</small></button>
        <button type="button" className={activeNav === "marketplace" ? "active" : ""} aria-current={activeNav === "marketplace" ? "page" : undefined} onClick={() => goToSection("marketplace", "tg-marketplace")}><span aria-hidden="true">🤝</span><small>Mercado</small></button>
      </nav>
      <section id="tg-nav-bakery" className="tg-scene-panel" aria-label="Vista tridimensional de tu panadería">
        <div className="tg-scene-heading"><span className="tg-kicker">ASÍ VA TU NEGOCIO</span><strong>Panadería 3D</strong></div>
        <div className="tg-scene-stage">
          <BakeryScene
            isBaking={activeJobs > 0}
            hasFreshBread={bakery.inventory.breadUnits > 0}
            breadCount={bakery.inventory.breadUnits}
            deliveredOrders={deliveredOrders}
          />
        </div>
      </section>
      <section className="tg-welcome">
        <span className="tg-kicker">TU NEGOCIO, TU HISTORIA</span>
        <h1>¡Bienvenido{bakery.player.displayName ? ", " + bakery.player.displayName : ""}!</h1>
        <p>Tu panadería está lista para seguir creciendo.</p>
      </section>
      <section className="tg-resources" aria-label="Monedas y activos digitales">
        <article><span className="tg-coin-icon" aria-hidden="true">🪙</span><small>MONEDAS DEL JUEGO</small><strong>{bakery.wallet.coins.toLocaleString("es-CO")}</strong></article>
        <article className="tg-token-card"><span className="tg-pan-token-mark">PAN</span><small>TOKEN PAN</small><strong>—</strong><em>En preparación</em></article>
        <article className="tg-token-card"><span>💵</span><small>USDT</small><strong>—</strong><em>No conectado</em></article>
        <article className="tg-token-card"><span>🪙</span><small>GRAM</small><strong>—</strong><em>No conectado</em></article>
      </section>
      <section className="tg-panel tg-wallet-actions" aria-label="Conexión de wallet e invitaciones">
        <div className="tg-section-title"><div><span className="tg-kicker">ACTIVOS DIGITALES</span><h2>Tu wallet</h2></div></div>
        <button className="tg-secondary" type="button" disabled aria-disabled="true">🔐 Verificar wallet (opcional) · Próximamente</button>
        <p className="tg-empty">Telegram ya identifica tu sesión de juego. Una wallet TON podrá vincularse opcionalmente para demostrar que controlas esa dirección; no demuestra por sí sola que seas una persona única. No requiere pagos ni transferencias. Nunca compartas tu frase de recuperación.</p>
      </section>

      <section id="tg-nav-earn" className="tg-panel tg-progress-panel" aria-label="Progreso y recompensas de la panadería">
        <div className="tg-progress-heading">
          <div><span className="tg-kicker">TU PROGRESO</span><h2>Nivel {bakery.progress.level}</h2></div>
          <strong>{bakery.progress.totalXp.toLocaleString("es-CO")} XP</strong>
        </div>
        <div className="tg-xp-track" role="progressbar" aria-label="Experiencia para el siguiente nivel" aria-valuemin={0} aria-valuemax={bakery.progress.xpForNextLevel} aria-valuenow={bakery.progress.xpIntoLevel}>
          <div className="tg-xp-fill" style={{ width: `${Math.min(100, (bakery.progress.xpIntoLevel / bakery.progress.xpForNextLevel) * 100)}%` }} />
        </div>
        <p>{bakery.progress.xpIntoLevel} / {bakery.progress.xpForNextLevel} XP · Faltan {bakery.progress.xpForNextLevel - bakery.progress.xpIntoLevel} XP para el siguiente nivel.</p>
      </section>

      <section className="tg-panel">
        <div className="tg-section-title"><div><span className="tg-kicker">TU PERFIL</span><h2>Nombre de panadero</h2></div></div>
        <form className="tg-action-form" onSubmit={(event) => { event.preventDefault(); void refreshAfter(() => updatePlayerProfile(displayName), "Apodo actualizado."); }}>
          <input aria-label="Apodo" value={displayName} onChange={(event) => setDisplayName(event.target.value)} minLength={2} maxLength={32} placeholder="Escribe tu apodo" disabled={busy} />
          <button className="tg-secondary" type="submit" disabled={busy || displayName.trim().length < 2}>Guardar</button>
        </form>
      </section>

      <section className="tg-panel tg-invite-panel" aria-label="Invitar amigos y socios">
        <div className="tg-section-title"><div><span className="tg-kicker">CRECEMOS EN COMUNIDAD</span><h2>Invita a tus amigos</h2></div><span>🤝</span></div>
        <p>Comparte la versión de prueba de Bakery Dulce Linaje M&R. Este enlace permite conocer el juego; todavía no registra referidos ni comisiones.</p>
        <a className="tg-secondary tg-invite-link" href="https://t.me/share/url?url=https%3A%2F%2Fproject-8wr0u-git-fix-telegram-resource-fe-696347-yesman-bakery.vercel.app&text=Conoce%20Bakery%20Dulce%20Linaje%20M%26R%2C%20nuestro%20juego%20de%20panader%C3%ADa%20en%20versi%C3%B3n%20de%20prueba." target="_blank" rel="noopener noreferrer">Abrir enlace para compartir</a>
      </section>

      <section id="tg-nav-shop" className="tg-panel">
        <div className="tg-section-title"><div><span className="tg-kicker">ABASTECIMIENTO</span><h2>Comprar harina</h2></div><b>5 monedas / kg</b></div>
        <div className="tg-stock-summary"><span>🌾</span><div><small>HARINA DISPONIBLE</small><strong>{flourKg} kg</strong></div></div>
        <p>La harina se descuenta de tus monedas y se acredita en tu inventario al confirmar el servidor.</p>
        <div className="tg-action-buttons">
          <button className="tg-secondary" aria-label="Comprar 1 kg de harina por 5 monedas" disabled={busy || bakery.wallet.coins < 5} onClick={() => void refreshAfter(() => buyFlour(1), "Compraste 1 kg de harina.")}>+1 kg · 5 <span className="tg-coin-icon" aria-hidden="true">🪙</span></button>
          <button className="tg-secondary" aria-label="Comprar 5 kg de harina por 25 monedas" disabled={busy || bakery.wallet.coins < 25} onClick={() => void refreshAfter(() => buyFlour(5), "Compraste 5 kg de harina.")}>+5 kg · 25 <span className="tg-coin-icon" aria-hidden="true">🪙</span></button>
        </div>
      </section>

      <section id="tg-nav-produce" className="tg-panel">
        <div className="tg-section-title"><div><span className="tg-kicker">EL OBRADOR</span><h2>Tu producción</h2></div><b>{activeJobs} en cola</b></div>
        <div className="tg-stock-grid" aria-label="Productos disponibles"><article><span>🥖</span><small>PAN LISTO</small><strong>{bakery.inventory.breadUnits}</strong></article><article><span>🍪</span><small>GALLETAS</small><strong>{bakery.inventory.items["COOKIES_HOME"]?.quantity ?? 0}</strong></article></div>
        <p>Un lote de pan consume 2 kg de harina y 8 monedas. La preparación tarda 5 minutos de tiempo real.</p>
        <button className="tg-primary" disabled={busy || bakery.inventory.flourGrams < 2000 || bakery.wallet.coins < 8 || activeJobs >= 6} onClick={() => void refreshAfter(() => enqueueProduction(), "Lote añadido a producción.")}>🥐 Preparar un lote</button>
        {bakery.production.jobs.length === 0
          ? <p className="tg-empty">Todavía no tienes lotes en producción.</p>
          : bakery.production.jobs.map((job, index) => {
            const status = String(job.status ?? "pending");
            const startedAt = Date.parse(String(job.startedAt ?? ""));
            const readyAt = Date.parse(String(job.readyAt ?? ""));
            const hasTiming = Number.isFinite(startedAt) && Number.isFinite(readyAt) && readyAt > startedAt;
            const progress = status === "completed" ? 100 : hasTiming
              ? Math.max(0, Math.min(100, ((clockNow - startedAt) / (readyAt - startedAt)) * 100))
              : 0;
            const remaining = hasTiming ? Math.max(0, readyAt - clockNow) : 0;
            return (
              <div className="tg-production-job" key={String(job.id ?? index)}>
                <div className="tg-list-row">
                  <span>🥐</span>
                  <div className="tg-job-copy">
                    <strong>Lote de {productLabel(job.outputItemCode ?? job.recipeCode ?? "BREAD_HOUSE")}</strong>
                    <small>{productionStatusLabel(status)}{status === "queued" && job.queuePosition ? ` · Puesto ${String(job.queuePosition)}` : ""}</small>
                  </div>
                  {status === "processing" && hasTiming && <b className="tg-countdown">{formatRemaining(remaining)}</b>}
                  {status === "completed" && <b className="tg-ready-label">¡Listo!</b>}
                </div>
                {status === "processing" && hasTiming && (
                  <div className="tg-progress-track" role="progressbar" aria-label="Progreso de producción" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
                    <div className="tg-progress-fill" style={{ width: `${progress}%` }} />
                  </div>
                )}
              </div>
            );
          })}
      </section>

      <section id="tg-nav-sell" className="tg-panel">
        <div className="tg-section-title"><div><span className="tg-kicker">VENTAS</span><h2>Pedidos de clientes</h2></div><b>{bakery.orders.length} abiertos</b></div>
        <button className="tg-secondary" type="button" onClick={() => document.getElementById("tg-marketplace")?.scrollIntoView({ behavior: "smooth", block: "start" })}>🛍️ Abrir mercado entre jugadores</button>
        {bakery.orders.length === 0
          ? <p className="tg-empty">Cuando lleguen pedidos, aparecerán aquí.</p>
          : bakery.orders.map((order) => (
            <div className="tg-order" key={order.id}>
              <div className="tg-list-row"><span>🛍️</span><div><strong>{order.productCode} × {order.quantity}</strong><small>Recompensa: {order.rewardCoins} monedas</small></div></div>
              {completedJobs.filter((job) =>
                String(job.outputItemCode ?? job.recipeCode ?? "BREAD_HOUSE") === order.productCode,
              ).length > 0 && <div className="tg-order-actions">{completedJobs
                .filter((job) => String(job.outputItemCode ?? job.recipeCode ?? "BREAD_HOUSE") === order.productCode)
                .map((job) => {
                  const availableQuantity = bakery.inventory.items[order.productCode]?.quantity
                    ?? (order.productCode === "BREAD_HOUSE" ? bakery.inventory.breadUnits : 0);
                  return <button className="tg-secondary" key={String(job.id)} disabled={busy || availableQuantity < order.quantity} onClick={() => void refreshAfter(async () => { await fulfillCustomerOrder(order.id, String(job.id)); setDeliveredOrders((count) => count + 1); }, "Pedido entregado. Recibiste tus monedas.")}>Entregar {productLabel(order.productCode)} con lote terminado</button>;
                })}</div>}
            </div>
          ))}
        {bakery.orders.length > 0 && completedJobs.every((job) =>
          !bakery.orders.some((order) => String(job.outputItemCode ?? job.recipeCode ?? "BREAD_HOUSE") === order.productCode),
        ) && <p className="tg-empty">Termina un lote del mismo producto del pedido para poder entregarlo.</p>}
      </section>

      <div id="tg-marketplace">
      <MarketplacePanel
        walletCoins={bakery.wallet.coins}
        breadUnits={bakery.inventory.breadUnits}
        onBakeryRefresh={(nextBakery) => {
          previousBakeryRef.current = nextBakery;
          setDisplayName(nextBakery.player.displayName ?? "");
          setView({ status: "ready", bakery: nextBakery });
        }}
      />
      </div>

      {notice && <p className="tg-notice" role="status">{notice}</p>}
      <footer className="tg-footer">PROGRESO GUARDADO EN EL SERVIDOR · SESIÓN SEGURA</footer>
    </main>
  );
}
