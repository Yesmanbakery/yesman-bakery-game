import React, { type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { hasError: boolean };

export default class GameErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Deliberately avoid sending player data or session details to browser logs.
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="tg-shell">
          <div className="tg-brand">🥐 YESMAN <i>BAKERY</i></div>
          <section className="tg-panel tg-crash-panel" role="alert" aria-live="assertive">
            <div className="tg-illustration">🧑‍🍳</div>
            <h1>Necesitamos volver a abrir el obrador</h1>
            <p>Ocurrió un problema inesperado al mostrar el juego. Tu progreso guardado en el servidor no se borra por este error.</p>
            <button className="tg-primary" onClick={() => window.location.reload()}>
              Recargar el juego
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
