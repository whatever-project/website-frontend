"use client";

export function TownScene({ night }: { night: boolean }) {
  return (
    <div className={`town-scene ${night ? "is-night" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="town-svg">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="sky-stop-1" />
            <stop offset=".48" className="sky-stop-2" />
            <stop offset=".78" className="sky-stop-3" />
            <stop offset="1" className="sky-stop-4" />
          </linearGradient>
          <linearGradient id="mountain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#71849b" />
            <stop offset="1" stopColor="#495f66" />
          </linearGradient>
          <linearGradient id="square" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#aa9c83" />
            <stop offset="1" stopColor="#665c50" />
          </linearGradient>
          <linearGradient id="roofRed" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#93513f" /><stop offset="1" stopColor="#56372f" />
          </linearGradient>
          <linearGradient id="roofBlue" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#526d78" /><stop offset="1" stopColor="#334951" />
          </linearGradient>
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#d4f0e7" /><stop offset="1" stopColor="#5796a2" />
          </linearGradient>
          <radialGradient id="sunGlow">
            <stop stopColor="#fff4c4" stopOpacity=".9" /><stop offset="1" stopColor="#fff4c4" stopOpacity="0" />
          </radialGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="10" /></filter>
          <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="12" stdDeviation="8" floodColor="#26322f" floodOpacity=".32" /></filter>
          <pattern id="cobbles" width="78" height="40" patternUnits="userSpaceOnUse" patternTransform="skewX(-18)">
            <path d="M0 1h78M0 39h78M39 0v40" stroke="#4d4941" strokeOpacity=".26" strokeWidth="2" fill="none" />
            <path d="M4 6h28M46 28h24" stroke="#e1d1af" strokeOpacity=".2" strokeWidth="3" strokeLinecap="round" />
          </pattern>
        </defs>

        <rect width="1600" height="1000" fill="url(#sky)" />
        <g className="stars" fill="#fff5cf">
          <circle cx="130" cy="100" r="2"/><circle cx="270" cy="165" r="1.5"/><circle cx="430" cy="82" r="2"/><circle cx="610" cy="150" r="1.3"/><circle cx="790" cy="65" r="2"/><circle cx="970" cy="125" r="1.4"/><circle cx="1150" cy="75" r="2"/><circle cx="1370" cy="150" r="1.6"/><circle cx="1500" cy="62" r="1.2"/>
        </g>
        <g className="sun-moon">
          <circle cx="1260" cy="180" r="100" fill="url(#sunGlow)" />
          <circle cx="1260" cy="180" r="38" fill="#ffed9b" className="sun-disc" />
          <path d="M1281 133a46 46 0 1 0 24 77 40 40 0 1 1-24-77" fill="#f4e7c6" className="moon-disc" />
        </g>

        <g className="cloud cloud-a" fill="#f4efe3" opacity=".68">
          <ellipse cx="270" cy="190" rx="130" ry="28"/><ellipse cx="225" cy="173" rx="66" ry="42"/><ellipse cx="307" cy="162" rx="76" ry="53"/><ellipse cx="370" cy="190" rx="72" ry="25"/>
        </g>
        <g className="cloud cloud-b" fill="#e7e7df" opacity=".48">
          <ellipse cx="1010" cy="285" rx="145" ry="24"/><ellipse cx="948" cy="265" rx="70" ry="38"/><ellipse cx="1050" cy="250" rx="90" ry="45"/><ellipse cx="1130" cy="281" rx="66" ry="22"/>
        </g>
        <g className="cloud cloud-c" fill="#fff3dc" opacity=".35" filter="url(#soft)">
          <ellipse cx="500" cy="330" rx="190" ry="27"/><ellipse cx="1340" cy="370" rx="170" ry="25"/>
        </g>

        <path d="M0 460 140 318l74 70 150-178 108 138 135-128 140 162 152-208 126 160 160-115 135 153 120-110 160 146v162H0z" fill="url(#mountain)" opacity=".66" />
        <path d="m0 481 182-96 138 51 170-98 185 99 198-87 177 91 205-102 145 70 200-61v226H0z" fill="#526c64" opacity=".7" />
        <g fill="#d8dfd1" opacity=".52">
          <path d="m350 227-36 80 48-26 40 21z"/><path d="m845 174-46 91 51-29 47 23z"/><path d="m1240 219-40 65 43-20 35 17z"/>
        </g>

        <g opacity=".75" fill="#314f49">
          <path d="M0 480c100-45 195-24 285 16 113-50 231-55 344 2 112-57 230-51 327 0 128-51 248-48 344 4 120-43 220-36 300-4v144H0z" />
          <g fill="#769078"><circle cx="80" cy="464" r="44"/><circle cx="190" cy="482" r="50"/><circle cx="1440" cy="465" r="56"/><circle cx="1530" cy="480" r="50"/></g>
        </g>

        <path d="M0 570C390 530 1210 530 1600 570v430H0z" fill="url(#square)" />
        <path d="M0 610C480 570 1120 570 1600 610v390H0z" fill="url(#cobbles)" opacity=".85" />
        <path d="M695 585 520 1000h580L902 585z" fill="#d2bfa0" opacity=".18" />

        {/* Left guild roofs */}
        <g filter="url(#shadow)">
          <path d="M0 390 170 300l188 91-20 28H0z" fill="url(#roofRed)" />
          <path d="M18 404h305v234H18z" fill="#c7ae87" />
          <path d="M35 420h270v205H35z" fill="#dbc39b" />
          <g stroke="#624536" strokeWidth="13"><path d="M40 414v220M300 414v220M30 472h280M30 560h280M170 412v220"/><path d="m42 475 125 82m0-82L42 557m134-82 121 82m0-82-121 82" strokeWidth="7"/></g>
          <g className="window-light" fill="#f6ce73" stroke="#4e392f" strokeWidth="7">
            <rect x="64" y="438" width="54" height="48" rx="4"/><rect x="218" y="438" width="54" height="48" rx="4"/>
          </g>
          <path d="M134 515h75v123h-75z" fill="#513c32"/><path d="M144 529h55v109h-55z" fill="#76513a" />
          <path d="M74 584h58v38H74z" fill="#4b6570" stroke="#49382d" strokeWidth="7" />
          <path d="M14 392 170 312l166 82" stroke="#d08455" strokeWidth="8" fill="none" opacity=".55" />
          <path d="M55 366v-89h48v62" fill="#6b4638"/><path d="M49 276h60v15H49z" fill="#49382f"/>
          <g className="chimney-smoke" fill="#e6e1d4" opacity=".35"><ellipse cx="83" cy="251" rx="24" ry="14"/><ellipse cx="91" cy="224" rx="32" ry="18"/><ellipse cx="75" cy="193" rx="39" ry="20"/></g>
        </g>

        {/* Gate and wall */}
        <g filter="url(#shadow)">
          <path d="M345 455h240v171H345z" fill="#9e927c" />
          <path d="M330 455h270v-38h-42v-31h-45v31h-72v-31h-45v31h-66z" fill="#b0a38a" />
          <path d="M418 626v-85c0-78 97-78 97 0v85z" fill="#3b403b" />
          <path d="M430 626v-80c0-60 73-60 73 0v80z" fill="#526057" />
          <g stroke="#726957" strokeWidth="4" opacity=".7"><path d="M346 486h73m101 0h65M346 521h68m106 0h65M346 560h63m111 0h65M346 599h65"/></g>
          <path d="M368 446v-80h46v80" fill="#817663"/><path d="m360 368 31-54 32 54z" fill="url(#roofBlue)"/>
        </g>

        {/* Clock tower */}
        <g filter="url(#shadow)">
          <path d="M716 224h177v374H716z" fill="#c2ad86" />
          <path d="M695 242h219l-38-58H735z" fill="#8d7d68" />
          <path d="m730 184 74-127 82 127z" fill="url(#roofBlue)" />
          <path d="M790 58V25m-18 16h36" stroke="#514c42" strokeWidth="7" strokeLinecap="round" />
          <path d="M742 266h124v132H742z" fill="#9a886d" />
          <circle cx="804" cy="324" r="49" fill="#eee0b4" stroke="#5a4939" strokeWidth="9" />
          <g stroke="#70553a" strokeWidth="4"><path d="M804 280v10m0 68v10m-44-44h10m68 0h10"/></g>
          <path d="M804 324v-29m0 29 25 14" stroke="#4d3d32" strokeWidth="6" strokeLinecap="round" />
          <circle cx="804" cy="324" r="6" fill="#9b493c" />
          <path d="M754 439h100v159H754z" fill="#b8a17e" />
          <g className="window-light" fill="#f5cd71" stroke="#5b4837" strokeWidth="7"><path d="M778 468v-19c0-35 52-35 52 0v19z"/><path d="M778 544v-19c0-35 52-35 52 0v19z"/></g>
          <path d="M706 596h197v28H706z" fill="#776b58" />
          <path d="M736 220h136M733 407h143" stroke="#e0c89b" strokeWidth="9" />
        </g>

        {/* Right hall */}
        <g filter="url(#shadow)">
          <path d="M1080 405 1260 278l221 127-22 31h-364z" fill="url(#roofRed)" />
          <path d="M1110 422h334v222h-334z" fill="#d2bb94" />
          <path d="M1140 442h270v183h-270z" fill="#c4a77f" />
          <path d="M1232 347h64v297h-64z" fill="#9c8769" />
          <path d="m1200 361 64-102 68 102z" fill="#4a626b" />
          <path d="M1264 258v-43" stroke="#4e463a" strokeWidth="6"/><path d="m1267 216 62 20-62 22z" fill="#9f493e" className="flag"/>
          <g className="window-light" fill="#f4c86c" stroke="#594637" strokeWidth="7"><path d="M1155 513v-36c0-40 62-40 62 0v36z"/><path d="M1321 513v-36c0-40 62-40 62 0v36z"/></g>
          <path d="M1213 644v-84c0-65 102-65 102 0v84z" fill="#514238" />
          <path d="M1230 644v-77c0-46 68-46 68 0v77z" fill="#77513c" />
          <path d="M1100 422h354M1094 637h364" stroke="#796750" strokeWidth="12" />
        </g>

        {/* Side trees */}
        <g filter="url(#shadow)">
          <path d="M1000 638c8-96 3-160-18-222h34c22 82 27 145 22 222z" fill="#584a36" />
          <g fill="#49684d"><circle cx="984" cy="390" r="69"/><circle cx="939" cy="425" r="57"/><circle cx="1033" cy="431" r="66"/><circle cx="1007" cy="346" r="56"/></g>
          <g fill="#789164" opacity=".85"><circle cx="960" cy="370" r="36"/><circle cx="1030" cy="378" r="41"/><circle cx="989" cy="324" r="30"/></g>
          <path d="M1480 652c-2-85 9-147 34-211h30c-21 75-26 142-21 211z" fill="#594a38"/>
          <g fill="#3f624d"><circle cx="1535" cy="394" r="76"/><circle cx="1478" cy="428" r="61"/><circle cx="1580" cy="446" r="66"/></g>
        </g>

        {/* Market stalls */}
        <g filter="url(#shadow)">
          <path d="M534 520h154l24 70H510z" fill="#e5d0a0"/><path d="M534 520h38l-10 70h-52zm77 0h38l10 70h-49zm77 0 24 70h-43l-9-70z" fill="#a74e42"/>
          <path d="M524 588v80m174-80v80" stroke="#5a4232" strokeWidth="9"/><path d="M501 649h206v22H501z" fill="#6d4a32"/>
          <g fill="#d69d42"><circle cx="555" cy="640" r="11"/><circle cx="580" cy="642" r="13"/><circle cx="615" cy="640" r="10"/></g>
          <path d="M934 548h133l21 60H915z" fill="#e4ce9e"/><path d="M934 548h33l-9 60h-43zm66 0h33l9 60h-46zm67 0 21 60h-38l-9-60z" fill="#526e76"/>
          <path d="M925 608v68m151-68v68" stroke="#574334" strokeWidth="8"/><path d="M905 659h190v20H905z" fill="#6a4b35"/>
        </g>

        {/* Fountain */}
        <g filter="url(#shadow)">
          <ellipse cx="805" cy="770" rx="198" ry="55" fill="#4c514a" opacity=".35"/>
          <path d="M626 713v55c0 69 358 69 358 0v-55z" fill="#817c6c" />
          <ellipse cx="805" cy="711" rx="179" ry="55" fill="#b0a68e" />
          <ellipse cx="805" cy="709" rx="151" ry="38" fill="url(#water)" />
          <path d="M760 696h90l-14-101h-62z" fill="#9c9581" />
          <ellipse cx="805" cy="596" rx="54" ry="18" fill="#c0b69b" />
          <path d="M782 586c-25 49-20 76-4 105m49-105c25 49 20 76 4 105" stroke="#bfe2dc" strokeWidth="8" strokeLinecap="round" fill="none" className="fountain-water"/>
          <path d="M796 586c-7-78-4-110 9-141 13 31 16 63 9 141z" fill="#bfe2dc" opacity=".85" className="fountain-jet"/>
          <circle cx="805" cy="442" r="11" fill="#e9d28c" />
          <path d="M656 747c55 35 245 43 307-3" stroke="#d0c3a4" strokeWidth="7" fill="none" opacity=".65"/>
        </g>

        {/* Café foreground */}
        <g opacity=".95">
          <path d="M0 806h360l80 194H0z" fill="#55473c"/>
          <path d="M0 806h360v24H0z" fill="#7d6045"/>
          <ellipse cx="321" cy="827" rx="150" ry="41" fill="#9b7652"/><path d="M260 852h120l45 148H214z" fill="#5b4738"/>
          <path d="M110 812h85v17h-85z" fill="#d5c5a4"/><path d="M120 829h65v49h-65z" fill="#ede0bd"/>
        </g>

        {/* Floating lanterns */}
        <g className="floating-lantern lantern-a" filter="url(#shadow)">
          <path d="M442 255h34l8 47-16 19h-19l-15-19z" fill="#e5a94d"/><path d="M444 270h36m-31-15v-18" stroke="#674834" strokeWidth="4"/><path d="M451 282h16v18h-16z" fill="#fff0ad"/>
        </g>
        <g className="floating-lantern lantern-b" filter="url(#shadow)">
          <path d="M1128 218h29l7 39-13 17h-17l-13-17z" fill="#d78d45"/><path d="M1130 231h31m-26-13v-17" stroke="#674834" strokeWidth="4"/><path d="M1138 239h13v16h-13z" fill="#ffed9b"/>
        </g>
        <g className="floating-lantern lantern-c">
          <path d="M1372 318h24l6 33-12 14h-13l-11-14z" fill="#e5a94d"/><path d="M1378 330h11v14h-11z" fill="#fff0ad"/>
        </g>

        <path d="M0 968c260-40 456-18 664 22 280-55 568-61 936-7v17H0z" fill="#313d36" opacity=".5"/>
      </svg>
      <div className="scene-vignette" />
    </div>
  );
}
