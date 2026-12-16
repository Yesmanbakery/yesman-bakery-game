import { useEffect, useState } from "react";
import "./loading-screen.css";

type LoadingScreenProps = { caption?: string };

export default function LoadingScreen({ caption = "Preparando tu panadería..." }: LoadingScreenProps) {
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((value) => Math.min(94, value + Math.max(1, (94 - value) * 0.075)));
    }, 180);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="yb-loading" aria-label="Cargando YESMAN BAKERY">
      <div className="yb-loading-sky" aria-hidden="true">
        <span className="yb-cloud yb-cloud-one" />
        <span className="yb-cloud yb-cloud-two" />
        <span className="yb-spark yb-spark-one">✦</span>
        <span className="yb-spark yb-spark-two">✧</span>
      </div>

      <div className="yb-loading-content">
        <div className="yb-loading-brand" aria-label="YESMAN BAKERY, tu historia comienza aquí">
          <span className="yb-brand-kicker">UN MUNDO RECIÉN HORNEADO</span>
          <h1 className="yb-brand-name">YESMAN <em>BAKERY</em></h1>
          <span className="yb-brand-subtitle">TU HISTORIA COMIENZA AQUÍ</span>
        </div>

        <div className="yb-loading-art" role="img" aria-label="Ilustración de una panadería acogedora">
          <svg viewBox="0 0 520 420" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="yb-wall" x1="0" y1="0" x2="0.9" y2="1"><stop stopColor="#fff5df"/><stop offset="1" stopColor="#e9c99b"/></linearGradient>
              <linearGradient id="yb-roof" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#986044"/><stop offset="1" stopColor="#633c2d"/></linearGradient>
              <linearGradient id="yb-glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c9f5ec"/><stop offset="1" stopColor="#73c7bb"/></linearGradient>
              <linearGradient id="yb-door" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a66d48"/><stop offset="1" stopColor="#70452f"/></linearGradient>
              <linearGradient id="yb-stone" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff2d7"/><stop offset=".55" stopColor="#e8c99c"/><stop offset="1" stopColor="#c99b6a"/></linearGradient>
              <linearGradient id="yb-wood" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c58a5a"/><stop offset=".45" stopColor="#98603f"/><stop offset="1" stopColor="#593827"/></linearGradient>
              <linearGradient id="yb-awning" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#63d2c4"/><stop offset="1" stopColor="#087f78"/></linearGradient>
              <linearGradient id="yb-glassshine" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".8"/><stop offset=".42" stopColor="#fff" stopOpacity=".08"/><stop offset="1" stopColor="#fff" stopOpacity=".28"/></linearGradient>
              <filter id="yb-shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="9"/></filter>
              <filter id="yb-depth" x="-25%" y="-25%" width="150%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur"/><feOffset dy="7" dx="2" result="offset"/><feComponentTransfer><feFuncA type="linear" slope=".28"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <ellipse cx="263" cy="378" rx="194" ry="19" fill="#315b4b" opacity=".2" filter="url(#yb-shadow)"/>
            <path d="M0 374 Q120 345 260 368 Q390 340 520 372 L520 420 0 420Z" fill="#b98a4c"/>
            <path d="M0 383 Q130 356 260 379 Q390 351 520 382 M0 395 Q130 368 260 391 Q390 363 520 394" fill="none" stroke="#e0b96e" strokeWidth="5" opacity=".8"/>
            <g stroke="#b98535" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M28 374 Q30 350 24 337 M45 373 Q48 348 54 335 M485 374 Q480 350 474 338 M502 376 Q499 351 507 339"/>
            </g>
            <g fill="#e5bd61" stroke="#a8752e" strokeWidth="1.5">
              <path d="M19 342 Q10 333 20 327 Q27 333 24 342 Q34 333 40 340 Q35 349 24 347 Q25 358 17 360 Q11 351 19 342Z"/>
              <path d="M48 340 Q40 330 50 325 Q57 331 54 340 Q64 332 70 339 Q65 348 54 345 Q55 357 47 358 Q41 350 48 340Z"/>
              <path d="M468 343 Q459 333 469 327 Q476 333 473 342 Q483 334 489 341 Q484 350 473 347 Q474 359 466 360 Q460 352 468 343Z"/>
              <path d="M496 344 Q488 334 498 329 Q505 335 502 344 Q512 336 518 343 Q513 352 502 349 Q503 361 495 362 Q489 354 496 344Z"/>
            </g>
            <g stroke="#9c6a2e" strokeWidth="2.5" strokeLinecap="round" fill="none">
              <path d="M120 388 Q117 365 110 355 M145 389 Q148 366 156 355 M175 391 Q171 367 166 357 M345 389 Q348 366 356 355 M375 388 Q371 365 365 355 M400 389 Q403 366 411 355"/>
            </g>
            <g fill="#e8c36c" stroke="#b07a31" strokeWidth="1.2">
              <ellipse cx="108" cy="354" rx="4" ry="8" transform="rotate(-35 108 354)"/><ellipse cx="116" cy="359" rx="4" ry="8" transform="rotate(35 116 359)"/>
              <ellipse cx="154" cy="354" rx="4" ry="8" transform="rotate(-35 154 354)"/><ellipse cx="162" cy="359" rx="4" ry="8" transform="rotate(35 162 359)"/>
              <ellipse cx="164" cy="356" rx="4" ry="8" transform="rotate(-35 164 356)"/><ellipse cx="171" cy="362" rx="4" ry="8" transform="rotate(35 171 362)"/>
              <ellipse cx="354" cy="354" rx="4" ry="8" transform="rotate(-35 354 354)"/><ellipse cx="362" cy="359" rx="4" ry="8" transform="rotate(35 362 359)"/>
              <ellipse cx="363" cy="354" rx="4" ry="8" transform="rotate(-35 363 354)"/><ellipse cx="371" cy="359" rx="4" ry="8" transform="rotate(35 371 359)"/>
              <ellipse cx="409" cy="354" rx="4" ry="8" transform="rotate(-35 409 354)"/><ellipse cx="417" cy="359" rx="4" ry="8" transform="rotate(35 417 359)"/>
            </g>
            <g>
              <path d="M67 351 Q70 337 88 337 Q106 337 109 351 L105 382 Q88 391 70 382Z" fill="#e7d1a5" stroke="#a98759" strokeWidth="3"/>
              <path d="M70 351 Q87 359 106 351 M76 342 Q87 348 99 342" fill="none" stroke="#b18b5a" strokeWidth="3" strokeLinecap="round"/>
              <path d="M83 365 Q88 355 93 365 M88 359 V376 M80 366 L96 366" stroke="#b28a4f" strokeWidth="2" fill="none" strokeLinecap="round"/>
              <path d="M411 351 Q414 337 432 337 Q450 337 453 351 L449 382 Q432 391 414 382Z" fill="#e7d1a5" stroke="#a98759" strokeWidth="3"/>
              <path d="M414 351 Q431 359 450 351 M420 342 Q431 348 443 342" fill="none" stroke="#b18b5a" strokeWidth="3" strokeLinecap="round"/>
              <path d="M427 365 Q432 355 437 365 M432 359 V376 M424 366 L440 366" stroke="#b28a4f" strokeWidth="2" fill="none" strokeLinecap="round"/>
            </g>
            <path d="M66 350 L66 174 Q66 157 83 157 L436 157 Q454 157 454 176 L454 350Z" fill="#b8875d" transform="translate(8 7)"/>
            <path d="M66 350 L66 174 Q66 157 83 157 L436 157 Q454 157 454 176 L454 350Z" fill="url(#yb-wall)" stroke="#d2a878" strokeWidth="5" filter="url(#yb-depth)"/>
            <path d="M78 238 H442 M78 247 H442 M78 337 H442" stroke="#c69d70" strokeWidth="3" opacity=".42"/>
            <path d="M88 164 V345 M430 164 V345" stroke="#fff8e8" strokeWidth="4" opacity=".55"/>
            <path d="M42 166 L260 62 478 166 461 191 260 102 58 191Z" fill="#4d3027" transform="translate(0 8)"/>
            <path d="M42 166 L260 62 478 166 461 191 260 102 58 191Z" fill="url(#yb-roof)" stroke="#57382d" strokeWidth="5" strokeLinejoin="round" filter="url(#yb-depth)"/>
            <path d="M75 157 L260 76 445 157 M95 166 L260 93 425 166" fill="none" stroke="#d29a6c" strokeWidth="5" opacity=".75" strokeLinecap="round"/>
            <path d="M125 126 L131 159 M175 103 L180 144 M225 80 L230 123 M295 80 L290 123 M345 103 L340 144 M395 126 L389 159" stroke="#4c3028" strokeWidth="3" opacity=".5"/>
            <path d="M87 171 L260 91 432 171" fill="none" stroke="#c58e60" strokeWidth="7" strokeLinecap="round"/>
            <path d="M51 188 Q260 164 469 188 L459 226 Q260 207 61 226Z" fill="#f7e8c9" stroke="#8d5c40" strokeWidth="4"/>
            <path d="M68 190 L111 185 111 221 76 224Z M153 181 L196 178 196 215 153 218Z M239 177 L281 177 281 212 239 212Z M324 178 L367 181 367 217 324 214Z M410 185 L451 190 444 224 410 220Z" fill="url(#yb-awning)" stroke="#087f78" strokeWidth="2"/>
            <path d="M68 190 L111 185 111 221 76 224Z M153 181 L196 178 196 215 153 218Z M239 177 L281 177 281 212 239 212Z M324 178 L367 181 367 217 324 214Z M410 185 L451 190 444 224 410 220Z" fill="url(#yb-glassshine)" opacity=".22"/>
            <path d="M68 226 Q260 207 459 226" fill="none" stroke="#fff2d6" strokeWidth="8"/>
            <rect x="101" y="244" width="170" height="111" rx="13" fill="#754b36" stroke="#5a3a2c" strokeWidth="5"/>
            <rect x="113" y="255" width="146" height="88" rx="8" fill="url(#yb-glass)" stroke="#f9e9c9" strokeWidth="5"/>
            <path d="M120 260 L177 260 145 337 120 337Z" fill="url(#yb-glassshine)" opacity=".75"/>
            <path d="M251 260 V337" stroke="#fff" strokeWidth="3" opacity=".55"/>
            <path d="M120 321 Q184 301 252 321 L252 337 120 337Z" fill="#a66e42"/>
            <path d="M129 312 Q137 287 154 291 Q169 286 176 312Z M182 311 Q191 278 210 287 Q226 284 236 311Z" fill="#d78c42" stroke="#9a542f" strokeWidth="4"/>
            <path d="M129 299 Q146 284 160 299 M186 297 Q207 278 225 297" fill="none" stroke="#f8d89a" strokeWidth="5" strokeLinecap="round"/>
            <rect x="302" y="237" width="111" height="119" rx="12" fill="url(#yb-door)" stroke="#5a3a2c" strokeWidth="5"/>
            <rect x="314" y="249" width="87" height="65" rx="7" fill="#a8ded4" stroke="#e9d2aa" strokeWidth="5"/>
            <path d="M357 249 V314 M314 281 H401" stroke="#f8e8c9" strokeWidth="4"/>
            <circle cx="389" cy="326" r="5" fill="#e8c477"/>
            <rect x="119" y="115" width="282" height="54" rx="19" fill="#fff8e8" stroke="#8e5a3c" strokeWidth="4"/>
            <rect x="126" y="121" width="268" height="42" rx="14" fill="none" stroke="#dfc49a" strokeWidth="2"/>
            <text x="260" y="149" textAnchor="middle" fontSize="20" fontWeight="900" letterSpacing="1.4" textLength="244" lengthAdjust="spacingAndGlyphs" fill="#75452f">PAN RECIÉN HECHO</text>
            <path d="M38 357 Q260 341 482 357" fill="none" stroke="#f5dfb7" strokeWidth="8" strokeLinecap="round"/>
            <g transform="translate(54 280)"><path d="M0 50 Q-5 10 18 0 Q42 18 31 50Z" fill="#4d9470"/><path d="M22 53 Q24 13 52 8 Q61 35 39 55Z" fill="#75b66e"/><path d="M12 55 L29 78" stroke="#80553a" strokeWidth="6" strokeLinecap="round"/></g>
            <g transform="translate(423 280)"><path d="M0 50 Q-5 10 18 0 Q42 18 31 50Z" fill="#4d9470"/><path d="M22 53 Q24 13 52 8 Q61 35 39 55Z" fill="#75b66e"/><path d="M12 55 L29 78" stroke="#80553a" strokeWidth="6" strokeLinecap="round"/></g>
            <g transform="translate(254 356)"><ellipse cx="0" cy="0" rx="48" ry="9" fill="#5c4030" opacity=".22"/><path d="M-34 -7 Q-30 -35 0 -31 Q30 -35 34 -7Z" fill="#d98b43" stroke="#9b592e" strokeWidth="4"/><path d="M-22 -17 Q-5 -30 15 -18" fill="none" stroke="#f9d99c" strokeWidth="5" strokeLinecap="round"/></g>
          </svg>
          <span className="yb-art-glow" />
        </div>

        <div className="yb-loading-footer">
          <div className="yb-loading-message"><span className="yb-oven-dot" />{caption}</div>
          <div className="yb-progress-track" role="progressbar" aria-label="Preparando el juego" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
            <span style={{ width: progress + "%" }} />
          </div>
          <div className="yb-loading-note"><span>HARINA</span><i>✦</i><span>HORNO</span><i>✦</i><span>ILUSIÓN</span></div>
        </div>
      </div>
    </main>
  );
}
