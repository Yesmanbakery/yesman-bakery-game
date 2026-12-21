import { useEffect, useState } from "react";
import {
  BakeryState,
  MarketplaceListing,
  buyMarketplaceListing,
  cancelMarketplaceListing,
  getBakeryState,
  getMarketplaceListings,
  publishMarketplaceListing,
} from "./lib/api";

type Props = {
  walletCoins: number;
  breadUnits: number;
  onBakeryRefresh: (bakery: BakeryState) => void;
};

function marketplaceError(error: unknown): string {
  const code = error instanceof Error ? error.message : "";
  const messages: Record<string, string> = {
    marketplace_unavailable: "El mercado no está disponible en este momento.",
    invalid_marketplace_listing: "Revisa la cantidad y el precio de la publicación.",
    invalid_marketplace_request: "No pudimos validar esa operación.",
    marketplace_action_unavailable: "La publicación cambió o ya no se puede completar.",
    listing_not_found: "Esa publicación ya no está disponible.",
    insufficient_funds: "No tienes monedas suficientes.",
    too_many_requests: "Hay muchas operaciones. Espera un momento.",
    player_session_invalid_or_expired: "Tu sesión venció. Vuelve a entrar al juego.",
  };
  return messages[code] ?? "No pudimos completar la operación. Actualiza el mercado e inténtalo de nuevo.";
}

export default function MarketplacePanel({ walletCoins, breadUnits, onBakeryRefresh }: Props) {
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("20");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadListings() {
    setLoading(true);
    try {
      const result = await getMarketplaceListings();
      setListings(result.listings);
    } catch (error) {
      setNotice(marketplaceError(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadListings();
  }, []);

  async function completeTrade(action: () => Promise<unknown>, success: string) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    let committed = false;
    try {
      await action();
      committed = true;
      const bakery = await getBakeryState();
      onBakeryRefresh(bakery);
      const result = await getMarketplaceListings();
      setListings(result.listings);
      setNotice(success);
    } catch (error) {
      setNotice(committed
        ? "El servidor confirmó la operación, pero no pudimos actualizar todos los datos. No repitas la operación; vuelve a cargar el juego."
        : marketplaceError(error));
    } finally {
      setBusy(false);
    }
  }

  const ownListings = listings.filter((listing) => listing.isMine);
  const activeQuantity = Number(quantity);
  const askingPrice = Number(price);

  return (
    <section className="tg-panel tg-market-panel">
      <div className="tg-section-title">
        <div><span className="tg-kicker">ENTRE PANADEROS</span><h2>Mercado de jugadores</h2></div>
        <b>{ownListings.length} / 5 publicaciones</b>
      </div>
      <p>Compra y vende pan terminado con monedas del juego. No intervienen PAN ni dinero real.</p>

      <div className="tg-market-publish">
        <strong>Publicar pan de tu inventario</strong>
        <div className="tg-market-fields">
          <label>Cantidad
            <input aria-label="Cantidad de pan a publicar" type="number" min="1" max="100"
              value={quantity} onChange={(event) => setQuantity(event.target.value)} disabled={busy} />
          </label>
          <label>Precio total
            <input aria-label="Precio total en monedas" type="number" min="1" max="1000000"
              value={price} onChange={(event) => setPrice(event.target.value)} disabled={busy} />
          </label>
        </div>
        <small>Disponible: {breadUnits.toLocaleString("es-CO")} panes · Máximo 5 publicaciones activas.</small>
        <button className="tg-secondary" disabled={busy || ownListings.length >= 5
          || !Number.isSafeInteger(activeQuantity) || activeQuantity < 1 || activeQuantity > 100
          || activeQuantity > breadUnits || !Number.isSafeInteger(askingPrice) || askingPrice < 1 || askingPrice > 1000000}
          onClick={() => void completeTrade(
            () => publishMarketplaceListing(activeQuantity, askingPrice),
            "Publicación creada. El pan quedó reservado hasta que se venda o canceles.",
          )}>
          Publicar {Number.isSafeInteger(activeQuantity) && activeQuantity > 0 ? activeQuantity : ""} panes
        </button>
      </div>

      <div className="tg-market-listings-heading"><strong>Publicaciones disponibles</strong>
        <button className="tg-market-refresh" onClick={() => void loadListings()} disabled={loading || busy}>Actualizar</button>
      </div>
      {loading ? <p className="tg-empty">Cargando publicaciones…</p>
        : listings.length === 0 ? <p className="tg-empty">Todavía no hay panes publicados por otros jugadores.</p>
        : listings.map((listing) => (
          <article className="tg-market-listing" key={listing.id}>
            <div className="tg-market-listing-icon" aria-hidden="true">🥖</div>
            <div className="tg-market-listing-copy">
              <strong>{listing.quantity.toLocaleString("es-CO")} panes de la casa</strong>
              <small>De {listing.sellerName}{listing.isMine ? " · Tu publicación" : ""}</small>
              <b>{listing.priceCoins.toLocaleString("es-CO")} monedas</b>
            </div>
            {listing.isMine
              ? <button className="tg-secondary" disabled={busy}
                  onClick={() => void completeTrade(
                    () => cancelMarketplaceListing(listing.id),
                    "Publicación cancelada. El pan volvió a tu inventario.",
                  )}>Cancelar</button>
              : <button className="tg-secondary" disabled={busy || walletCoins < listing.priceCoins}
                  onClick={() => void completeTrade(
                    () => buyMarketplaceListing(listing.id),
                    "Compra confirmada. El pan y las monedas ya se actualizaron.",
                  )}>Comprar</button>}
          </article>
        ))}
      {notice && <p className="tg-notice" role="status">{notice}</p>}
      <small className="tg-market-footnote">Las operaciones se confirman en el servidor. Cada lote se vende completo; no hay compras parciales.</small>
    </section>
  );
}
