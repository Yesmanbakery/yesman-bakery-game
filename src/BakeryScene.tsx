export default function BakeryScene() {
  return (
    <svg className="bakery-art" viewBox="0 0 760 470" role="img" aria-label="Ilustración 3D de una panadería cálida con horno, vitrina y panes">
      <defs>
        <linearGradient id="wall" x2="0" y2="1"><stop stopColor="#f9e8cc"/><stop offset="1" stopColor="#e8c99e"/></linearGradient>
        <linearGradient id="floor" x2="0" y2="1"><stop stopColor="#c99562"/><stop offset="1" stopColor="#93603e"/></linearGradient>
        <linearGradient id="wood" x2="0" y2="1"><stop stopColor="#d9a46e"/><stop offset=".48" stopColor="#a96e45"/><stop offset="1" stopColor="#75452f"/></linearGradient>
        <linearGradient id="cream" x2="0" y2="1"><stop stopColor="#fff8e9"/><stop offset="1" stopColor="#e8d4b6"/></linearGradient>
        <linearGradient id="metal" x2="1" y2="1"><stop stopColor="#6f7775"/><stop offset=".45" stopColor="#303b3b"/><stop offset="1" stopColor="#182324"/></linearGradient>
        <linearGradient id="glass" x2="0" y2="1"><stop stopColor="#f8ffff" stopOpacity=".76"/><stop offset="1" stopColor="#b5d6d0" stopOpacity=".25"/></linearGradient>
        <linearGradient id="bread" x2="0" y2="1"><stop stopColor="#ffd98b"/><stop offset=".55" stopColor="#c77b35"/><stop offset="1" stopColor="#8c4d25"/></linearGradient>
        <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur in="SourceAlpha" stdDeviation="9"/><feOffset dy="9"/><feComponentTransfer><feFuncA type="linear" slope=".25"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="soft"><feGaussianBlur stdDeviation="18"/></filter>
      </defs>
      <rect width="760" height="470" fill="url(#wall)"/>
      <ellipse cx="380" cy="410" rx="340" ry="34" fill="#70452c" opacity=".16" filter="url(#soft)"/>
      <path d="M0 345H760V470H0Z" fill="url(#floor)"/>
      <path d="M0 353H760" stroke="#f3d5ac" strokeWidth="8" opacity=".55"/>
      <path d="M25 25H245V220H25Z" rx="18" fill="#fff4df" filter="url(#shadow)"/>
      <rect x="38" y="38" width="194" height="168" rx="8" fill="#a9c9c4"/>
      <path d="M38 147Q88 105 138 145T232 135V206H38Z" fill="#83a78e"/>
      <path d="M38 169Q98 126 150 169T232 157V206H38Z" fill="#668a70"/>
      <circle cx="190" cy="75" r="23" fill="#ffe4a1"/>
      <path d="M134 38V206M38 122H232" stroke="#fff2d9" strokeWidth="9"/>
      <rect x="300" y="30" width="410" height="10" rx="5" fill="#b78659"/>
      <path d="M355 40V88M650 40V88" stroke="#8d5c3b" strokeWidth="5"/>
      <g filter="url(#shadow)">
        <path d="M318 84Q318 68 334 68H674Q690 68 690 84V138H318Z" fill="#fff4dc"/>
        <path d="M318 84Q318 68 334 68H674Q690 68 690 84V95H318Z" fill="#e3c49a"/>
        <text x="504" y="116" textAnchor="middle" fontFamily="Georgia,serif" fontSize="25" fontWeight="bold" letterSpacing="3" fill="#80543a">YESMAN BAKERY</text>
        <path d="M420 126H588" stroke="#c58d58" strokeWidth="2"/>
        <text x="504" y="133" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="8" letterSpacing="3" fill="#a4744d">FRESH FROM OUR OVEN</text>
      </g>
      <g filter="url(#shadow)">
        <rect x="300" y="178" width="385" height="12" rx="5" fill="#815235"/>
        <rect x="310" y="151" width="365" height="8" rx="4" fill="#d8ad7b"/>
        <g fill="url(#bread)" stroke="#995b2f" strokeWidth="2">
          <path d="M340 151Q343 119 372 122Q400 124 401 151Z"/>
          <path d="M424 151Q425 115 453 119Q482 121 486 151Z"/>
          <path d="M512 151Q516 121 543 124Q570 127 573 151Z"/>
          <path d="M595 151Q598 119 626 122Q652 124 657 151Z"/>
        </g>
        <g stroke="#ffe5a9" strokeWidth="4" strokeLinecap="round"><path d="M357 132l9 9m7-13 8 11m-8-4 8 11M440 132l8 10m9-15 7 12m-8-4 9 11M529 135l8 8m8-12 8 11m-8-4 8 10M610 132l8 10m8-14 8 11"/></g>
      </g>
      <g filter="url(#shadow)">
        <rect x="45" y="235" width="190" height="162" rx="18" fill="url(#wood)" stroke="#75482f" strokeWidth="7"/>
        <rect x="63" y="253" width="154" height="122" rx="12" fill="url(#metal)" stroke="#e5bc87" strokeWidth="6"/>
        <rect x="78" y="269" width="124" height="91" rx="10" fill="#27302e" stroke="#121d1c" strokeWidth="5"/>
        <rect x="87" y="278" width="106" height="72" rx="8" fill="#613e2d"/>
        <ellipse cx="140" cy="342" rx="39" ry="9" fill="#d67d36"/>
        <path d="M115 333Q124 300 141 315Q158 295 169 333Z" fill="#ffbd59"/>
        <path d="M129 321q8-13 14 0m5-2q8-12 13 1" stroke="#fff0b4" strokeWidth="4" fill="none" strokeLinecap="round"/>
        <circle cx="87" cy="246" r="4" fill="#ffe1a8"/><circle cx="193" cy="246" r="4" fill="#ffe1a8"/>
        <circle cx="140" cy="385" r="5" fill="#f3d3a1"/>
      </g>
      <g filter="url(#shadow)">
        <path d="M265 286H718V408H265Z" fill="url(#wood)" stroke="#75482f" strokeWidth="6"/>
        <path d="M245 278Q245 264 261 264H719Q735 264 735 280V302H245Z" fill="#f9ead0" stroke="#bd8d5c" strokeWidth="7"/>
        <path d="M275 282H704V356H275Z" fill="url(#glass)" stroke="#fff9ed" strokeWidth="5"/>
        <path d="M281 340H700" stroke="#fff8e9" strokeWidth="5" opacity=".85"/>
        <path d="M283 302H698" stroke="#ffffff" strokeWidth="3" opacity=".55"/>
        <g fill="url(#bread)" stroke="#a26031" strokeWidth="2">
          <ellipse cx="338" cy="330" rx="31" ry="13"/><ellipse cx="426" cy="330" rx="31" ry="13"/><ellipse cx="516" cy="330" rx="31" ry="13"/><ellipse cx="610" cy="330" rx="31" ry="13"/>
        </g>
        <g stroke="#ffe7b0" strokeWidth="3" strokeLinecap="round"><path d="M324 325l8 7m3-10 8 8m-2-9 8 8M412 325l8 7m3-10 8 8m-2-9 8 8M502 325l8 7m3-10 8 8m-2-9 8 8M596 325l8 7m3-10 8 8m-2-9 8 8"/></g>
        <rect x="282" y="365" width="420" height="33" rx="5" fill="#70442e" opacity=".6"/>
        <text x="492" y="387" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fontWeight="bold" letterSpacing="5" fill="#fff0d4">HECHO CON AMOR</text>
      </g>
      <g filter="url(#shadow)">
        <path d="M20 335Q22 305 48 306Q75 305 79 335L73 375H27Z" fill="#b9794b"/>
        <path d="M26 324Q47 307 72 324L67 339H31Z" fill="#d69b68"/>
        <path d="M48 312Q22 286 31 267Q52 279 52 304Q51 272 72 260Q81 286 58 310" fill="#5f8b62"/>
        <path d="M45 309Q35 278 48 252Q65 278 53 309" fill="#7ca276"/>
      </g>
      <g fill="#fff3dc" opacity=".65"><circle cx="270" cy="220" r="3"/><circle cx="710" cy="218" r="4"/><circle cx="260" cy="55" r="3"/></g>
    </svg>
  );
}
