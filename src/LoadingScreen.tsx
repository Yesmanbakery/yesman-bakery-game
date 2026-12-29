import { useEffect, useState } from "react";
import "./loading-screen.css";
import BakeryLoading3D from "./BakeryLoading3D";

type LoadingScreenProps = { caption?: string; complete?: boolean };

export default function LoadingScreen({ caption = "Preparando tu panadería...", complete = false }: LoadingScreenProps) {
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    if (complete) {
      setProgress(100);
      return;
    }
    const timer = window.setInterval(() => {
      setProgress((value) => Math.min(92, value + 2));
    }, 100);
    return () => window.clearInterval(timer);
  }, [complete]);

  return (
    <main className="yb-loading" aria-label="Cargando Bakery Dulce Linaje M&R">
      <div className="yb-loading-sky" aria-hidden="true">
        <span className="yb-cloud yb-cloud-one" />
        <span className="yb-cloud yb-cloud-two" />
        <span className="yb-spark yb-spark-one">✦</span>
        <span className="yb-spark yb-spark-two">✧</span>
      </div>

      <div className="yb-loading-content">
        <div className="yb-loading-brand" aria-label="Bakery Dulce Linaje M&R, tu historia comienza aquí">
          <span className="yb-brand-kicker">UN MUNDO RECIÉN HORNEADO</span>
          <h1 className="yb-brand-name">DULCE LINAJE <em>M&amp;R</em></h1>
          <span className="yb-brand-subtitle">TU HISTORIA COMIENZA AQUÍ</span>
        </div>

        <BakeryLoading3D />

        <div className="yb-loading-footer">
          <div className="yb-loading-message"><span className="yb-oven-dot" />{caption}</div>
          <div className="yb-progress-track" role="progressbar" aria-label="Preparando el juego" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
            <span className="yb-progress-fill" style={{ width: progress + "%" }} />
            <strong className="yb-progress-label">{Math.round(progress)}%</strong>
          </div>
          <div className="yb-loading-note"><span>HARINA</span><i>✦</i><span>HORNO</span><i>✦</i><span>ILUSIÓN</span></div>
        </div>
      </div>
    </main>
  );
}
