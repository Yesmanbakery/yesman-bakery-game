import { useState } from "react";

type Currency = "COIN" | "USDT" | "GRAM" | "PAN";
type TokenCurrency = Exclude<Currency, "COIN">;
type Listing = { id: string; title: string; seller: string; quantity: number; price: number; currency: Currency; mine: boolean };

const labels: Record<Currency, string> = { COIN: "Monedas", USDT: "USDT", GRAM: "GRAM", PAN: "PAN" };
const initialListings: Listing[] = [
  { id: "demo-usdt-1", title: "Lote de pan artesanal", seller: "Panadero del Valle", quantity: 2, price: 18, currency: "COIN", mine: false },
  { id: "demo-gram-1", title: "Caja de galletas", seller: "Horno Dorado", quantity: 1, price: 4, currency: "GRAM", mine: false },
  { id: "demo-usdt-2", title: "Pan especial", seller: "La Espiga", quantity: 1, price: 2, currency: "USDT", mine: false },
  { id: "demo-pan-1", title: "Combo de panadería", seller: "Mercado de prueba", quantity: 3, price: 12, currency: "PAN", mine: false },
];

type Props = {
  coins: number;
  breadUnits: number;
  onCoinsChange: (next: number) => void;
  onBreadChange: (next: number) => void;
};

export default function BrowserMarketplaceDemo({ coins, breadUnits, onCoinsChange, onBreadChange }: Props) {
  const [currency, setCurrency] = useState<Currency | "ALL">("ALL");
  const [balances, setBalances] = useState<Record<TokenCurrency, number>>({ USDT: 25, GRAM: 100, PAN: 250 });
  const [sellerCredits, setSellerCredits] = useState<Record<Currency, number>>({ COIN: 0, USDT: 0, GRAM: 0, PAN: 0 });
  const [listings, setListings] = useState<Listing[]>(initialListings);
  const [price, setPrice] = useState("10");
  const [notice, setNotice] = useState("Mercado de prueba: todos los saldos y pagos son ficticios.");
  const [busyId, setBusyId] = useState<string | null>(null);

  const balance = (asset: Currency) => asset === "COIN" ? coins : balances[asset];
  function buy(listing: Listing) {
    if (busyId) return;
    if (listing.mine) { setNotice("No puedes comprar tu propia publicación."); return; }
    if (balance(listing.currency) < listing.price) { setNotice("Saldo ficticio insuficiente para esta compra."); return; }
    setBusyId(listing.id);
    if (listing.currency === "COIN") onCoinsChange(coins - listing.price);
    else setBalances(current => ({ ...current, [listing.currency as TokenCurrency]: current[listing.currency as TokenCurrency] - listing.price }));
    setSellerCredits(current => ({ ...current, [listing.currency]: current[listing.currency] + listing.price }));
    onBreadChange(breadUnits + listing.quantity);
    setListings(current => current.filter(item => item.id !== listing.id));
    setNotice("Compra simulada: -" + listing.price + " " + labels[listing.currency] + " (tu saldo: " + (balance(listing.currency) - listing.price) + "); +" + listing.quantity + " panes (inventario: " + (breadUnits + listing.quantity) + "). Vendedor acreditado: +" + (sellerCredits[listing.currency] + listing.price) + " " + labels[listing.currency] + ".");
    setBusyId(null);
  }
  function publish() {
    const asking = Number(price);
    if (!Number.isSafeInteger(asking) || asking < 1 || asking > 100000) { setNotice("Escribe un precio válido."); return; }
    if (breadUnits < 1) { setNotice("Necesitas al menos 1 pan disponible para publicar."); return; }
    onBreadChange(breadUnits - 1);
    setListings(current => [{ id: "mine-" + Date.now(), title: "Pan de la casa", seller: "Tu panadería", quantity: 1, price: asking, currency: currency === "ALL" ? "COIN" : currency, mine: true }, ...current]);
    setNotice("Publicación de prueba creada: -1 pan reservado (inventario: " + (breadUnits - 1) + ").");
  }
  function cancel(listing: Listing) {
    setListings(current => current.filter(item => item.id !== listing.id));
    onBreadChange(breadUnits + listing.quantity);
    setNotice("Publicación cancelada: +" + listing.quantity + " pan devuelto al inventario (total: " + (breadUnits + listing.quantity) + ").");
  }

  const visible = listings.filter(item => currency === "ALL" || item.currency === currency);
  return <section id="play-marketplace" className="play-panel play-marketplace-demo">
    <div className="play-panel-heading"><div><small>INTERCAMBIO ENTRE JUGADORES</small><h2>Marketplace</h2></div><span>DEMO</span></div>
    <div className="play-small-note">Entorno de simulación. USDT, GRAM y PAN no son activos reales aquí; no hay conexión de billeteras ni transferencias.</div>
    <div className="play-market-balances">
      <div><small>MONEDAS</small><b>{coins.toLocaleString("es-CO")}</b></div>
      <div><small>USDT · FICTICIO</small><b>{balances.USDT}</b></div>
      <div><small>GRAM · FICTICIO</small><b>{balances.GRAM}</b></div>
      <div><small>PAN · FICTICIO</small><b>{balances.PAN}</b></div>
    </div>
    <div className="play-small-note">Créditos ficticios acumulados por vendedores: {(["COIN", "USDT", "GRAM", "PAN"] as const).map(asset => labels[asset] + " " + sellerCredits[asset]).join(" · ")}.</div>
    <div className="play-market-publish">
      <b>Publicar 1 pan de tu inventario</b>
      <small>Disponible: {breadUnits} panes · La publicación reserva el producto.</small>
      <label>Precio total en la moneda seleccionada
        <input type="number" min="1" max="100000" value={price} onChange={event => setPrice(event.target.value)} />
      </label>
      <button className="play-secondary" disabled={breadUnits < 1} onClick={publish}>Publicar producto</button>
    </div>
    <div className="play-market-filters" aria-label="Filtrar publicaciones">
      {(["ALL", "COIN", "USDT", "GRAM", "PAN"] as const).map(asset => <button key={asset} className={currency === asset ? "selected" : ""} onClick={() => setCurrency(asset)}>{asset === "ALL" ? "Todas" : labels[asset]}</button>)}
    </div>
    <div className="play-market-listings">
      {visible.length === 0 ? <p className="play-small-note">No hay publicaciones en esta categoría.</p> : visible.map(item => <article className="play-market-listing" key={item.id}>
        <span aria-hidden="true">🥖</span><div><b>{item.title}</b><small>{item.quantity} unidad(es) · {item.seller}</small><strong>{item.price} {labels[item.currency]}</strong></div>
        {item.mine ? <button className="play-secondary" onClick={() => cancel(item)}>Cancelar</button> : <button className="play-secondary" disabled={balance(item.currency) < item.price || busyId !== null} onClick={() => buy(item)}>Comprar</button>}
      </article>)}
    </div>
    <p className="play-notice" role="status" aria-live="polite">✦ {notice}</p>
    <div className="play-small-note">La demo permite probar filtros, publicación, reserva, compra y cancelación con datos locales. No representa el sistema definitivo de liquidación ni altera saldos reales.</div>
  </section>;
}
