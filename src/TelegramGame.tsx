import { useEffect, useState } from "react";
import { BakeryState, clearPlayerSession, createPlayerSession, getBakeryState, logoutPlayer } from "./lib/api";
import "./telegram-game.css";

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
  };
  return messages[code] ?? "No pudimos conectar con tu panadería. Inténtalo de nuevo.";
}

export default function TelegramGame() {
  const [view, setView] = useState<ViewState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    loadPlayerState()
      .then((bakery) => { if (active) setView({ status: "ready", bakery }); })
      .catch((error: unknown) => { if (active) setView({ status: "error", message: friendlyError(error) }); });
    return () => { active = false; };
  }, []);

  async function retry() {
    setView({ status: "loading" });
    bootstrapPromise = null;
    clearPlayerSession();
    try {
      const bakery = await loadPlayerState();
      setView({ status: "ready", bakery });
    } catch (error) {
      setView({ status: "error", message: friendlyError(error) });
    }
  }

  async function signOut() {
    try {
      await logoutPlayer();
      setView({ status: "logged-out" });
    } catch {
      setView({ status: "error", message: "No pudimos confirmar el cierre de sesión con el servidor. Inténtalo de nuevo." });
    } finally {
      clearPlayerSession();
      bootstrapPromise = null;
    }
  }

  if (view.status === "loading") {
    return <main className="tg-shell"><div className="tg-brand">🥐 YESMAN <i>BAKERY</i></div><div className="tg-panel"><div className="tg-loader" /><h1>Abriendo tu panadería</h1><p>Estamos preparando tu sesión segura de Telegram.</p></div></main>;
  }

  if (view.status === "error") {
    return <main className="tg-shell"><div className="tg-brand">🥐 YESMAN <i>BAKERY</i></div><div className="tg-panel"><div className="tg-illustration">🧑‍🍳</div><h1>Un momento, panadero</h1><p>{view.message}</p><button className="tg-primary" onClick={retry}>Intentar de nuevo</button></div></main>;
  }

  if (view.status === "logged-out") {
    return <main className="tg-shell"><div className="tg-brand">🥐 YESMAN <i>BAKERY</i></div><div className="tg-panel"><div className="tg-illustration">👋</div><h1>Sesión cerrada</h1><p>Tu cuenta está protegida. Puedes volver a entrar cuando quieras.</p><button className="tg-primary" onClick={retry}>Volver a entrar</button></div></main>;
  }

  const bakery = view.bakery;
  const flourKg = (bakery.inventory.flourGrams / 1000).toLocaleString("es-CO", { maximumFractionDigits: 2 });
  const activeJobs = bakery.production.jobs.filter((job) => job.status === "queued" || job.status === "processing").length;

  return (
    <main className="tg-shell">
      <header className="tg-header">
        <div className="tg-brand">🥐 YESMAN <i>BAKERY</i></div>
        <button className="tg-logout" onClick={signOut}>Salir</button>
      </header>
      <section className="tg-welcome">
        <span className="tg-kicker">TU NEGOCIO, TU HISTORIA</span>
        <h1>¡Bienvenido{bakery.player.displayName ? ", " + bakery.player.displayName : ""}!</h1>
        <p>Tu panadería está lista para seguir creciendo.</p>
      </section>
      <section className="tg-resources" aria-label="Recursos de la panadería">
        <article><span>🪙</span><small>MONEDAS</small><strong>{bakery.wallet.coins.toLocaleString("es-CO")}</strong></article>
        <article><span>🌾</span><small>HARINA</small><strong>{flourKg} kg</strong></article>
        <article><span>🥖</span><small>PAN LISTO</small><strong>{bakery.inventory.breadUnits}</strong></article>
      </section>
      <section className="tg-panel">
        <div className="tg-section-title"><div><span className="tg-kicker">EL OBRADOR</span><h2>Tu producción</h2></div><b>{activeJobs} en proceso</b></div>
        {bakery.production.jobs.length === 0
          ? <p className="tg-empty">Todavía no tienes lotes en producción.</p>
          : bakery.production.jobs.map((job, index) => <div className="tg-list-row" key={String(job.id ?? index)}><span>🥐</span><div><strong>{String(job.recipeCode ?? "Lote de pan")}</strong><small>{String(job.status ?? "pendiente")}</small></div></div>)}
      </section>
      <section className="tg-panel">
        <div className="tg-section-title"><div><span className="tg-kicker">VENTAS</span><h2>Pedidos de clientes</h2></div><b>{bakery.orders.length} abiertos</b></div>
        {bakery.orders.length === 0
          ? <p className="tg-empty">Cuando lleguen pedidos, aparecerán aquí.</p>
          : bakery.orders.map((order) => <div className="tg-list-row" key={order.id}><span>🛍️</span><div><strong>{order.productCode} × {order.quantity}</strong><small>Recompensa: {order.rewardCoins} monedas</small></div></div>)}
      </section>
      <footer className="tg-footer">PROGRESO GUARDADO EN EL SERVIDOR · SESIÓN SEGURA</footer>
    </main>
  );
}
