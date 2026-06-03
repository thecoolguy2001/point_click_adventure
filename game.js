/* =========================================================
   BLACKWOOD MANOR — game engine
   Vanilla JS. SVG rooms, inventory, item combining,
   a darkness gate, and a typewriter narrator.
   ========================================================= */
(() => {
  "use strict";

  /* ---------------------------------------------------------
     STATE
     --------------------------------------------------------- */
  const state = {
    room: "foyer",
    inventory: [],          // item ids
    held: null,             // item id currently selected to "use"
    flags: {
      paintingMoved: false,
      bookPulled: false,
      drawerUnlocked: false,
      rugMoved: false,
    },
  };

  const has = (id) => state.inventory.includes(id);

  /* ---------------------------------------------------------
     ITEMS  (icon = small inline svg)
     --------------------------------------------------------- */
  const ITEMS = {
    matches: {
      name: "Box of Matches",
      icon: `<svg viewBox="0 0 40 40"><rect x="9" y="14" width="22" height="20" rx="2" fill="#7a2b22" stroke="#3a140f"/><rect x="9" y="14" width="22" height="6" fill="#e0c9a0"/><g stroke="#c9a35a" stroke-width="2"><line x1="14" y1="6" x2="14" y2="15"/><line x1="20" y1="5" x2="20" y2="15"/><line x1="26" y1="6" x2="26" y2="15"/></g><circle cx="14" cy="6" r="2.4" fill="#cf3b1c"/><circle cx="20" cy="5" r="2.4" fill="#cf3b1c"/><circle cx="26" cy="6" r="2.4" fill="#cf3b1c"/></svg>`,
    },
    candle: {
      name: "Brass Candlestick",
      icon: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="35" rx="11" ry="3" fill="#9a7b32"/><rect x="18" y="20" width="4" height="14" fill="#c79a3e"/><path d="M11 33h18l-3-4H14z" fill="#b78c34"/><rect x="18" y="8" width="4" height="13" rx="1.5" fill="#efe2c0"/></svg>`,
    },
    candleLit: {
      name: "Lit Candle",
      icon: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="35" rx="11" ry="3" fill="#9a7b32"/><rect x="18" y="20" width="4" height="14" fill="#c79a3e"/><path d="M11 33h18l-3-4H14z" fill="#b78c34"/><rect x="18" y="9" width="4" height="12" rx="1.5" fill="#efe2c0"/><path d="M20 1c3 4 3 7 0 9-3-2-3-5 0-9z" fill="#ffd874"/><circle cx="20" cy="5" r="7" fill="rgba(255,200,90,.25)"/></svg>`,
    },
    brassKey: {
      name: "Small Brass Key",
      icon: `<svg viewBox="0 0 40 40"><g fill="none" stroke="#d8b24a" stroke-width="3"><circle cx="12" cy="14" r="6"/><path d="M16 18l12 12"/></g><path d="M26 28l5 5M30 24l4 4" stroke="#d8b24a" stroke-width="3"/></svg>`,
    },
    rustyKey: {
      name: "Rusty Iron Key",
      icon: `<svg viewBox="0 0 40 40"><g fill="none" stroke="#9c6b46" stroke-width="3.5"><circle cx="13" cy="13" r="7"/><path d="M18 18l13 13"/></g><path d="M28 28l5 5M32 24l4 4" stroke="#9c6b46" stroke-width="3.5"/></svg>`,
    },
  };

  /* ---------------------------------------------------------
     SVG SCENE HELPERS
     --------------------------------------------------------- */
  // a transparent, generously-sized hit area sitting over art
  const hit = (id, label, x, y, w, h) =>
    `<rect class="hotspot" data-id="${id}" data-label="${label}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="transparent"/>`;

  const VIEW = `viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice"`;

  const cobweb = (x, y, s) => `
    <g transform="translate(${x},${y}) scale(${s})" stroke="rgba(220,220,230,.18)" stroke-width="1" fill="none">
      <path d="M0 0 L60 8 M0 0 L46 34 M0 0 L20 56 M0 0 L2 64"/>
      <path d="M14 4 Q26 18 10 28 M28 6 Q40 26 18 40 M40 9 Q50 34 26 50"/>
    </g>`;

  /* ----- FOYER ----- */
  function sceneFoyer() {
    const matchesVisible = state.flags.paintingMoved && !has("matches");
    return `<svg ${VIEW} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#15121d"/><stop offset="1" stop-color="#0b0912"/>
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#241a12"/><stop offset="1" stop-color="#0d0a07"/>
        </linearGradient>
        <radialGradient id="hall" cx="50%" cy="44%" r="60%">
          <stop offset="0" stop-color="rgba(248,193,90,.16)"/><stop offset="100%" stop-color="transparent"/>
        </radialGradient>
        <linearGradient id="door" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3a2817"/><stop offset="1" stop-color="#1c130b"/>
        </linearGradient>
      </defs>

      <rect width="1000" height="430" fill="url(#wall)"/>
      <rect y="430" width="1000" height="170" fill="url(#floor)"/>
      <rect width="1000" height="600" fill="url(#hall)"/>
      <!-- floor planks -->
      <g stroke="#0a0805" stroke-width="2" opacity=".6">
        <line x1="0" y1="470" x2="1000" y2="470"/><line x1="0" y1="520" x2="1000" y2="520"/>
        <line x1="380" y1="430" x2="320" y2="600"/><line x1="620" y1="430" x2="680" y2="600"/>
      </g>
      <!-- wainscot -->
      <rect y="360" width="1000" height="70" fill="#1c1626"/>
      <line x1="0" y1="360" x2="1000" y2="360" stroke="#2c2336" stroke-width="2"/>

      <!-- chandelier -->
      <g>
        <line x1="500" y1="0" x2="500" y2="40" stroke="#2a2030" stroke-width="3"/>
        <ellipse cx="500" cy="52" rx="56" ry="10" fill="none" stroke="#3a2c1a" stroke-width="3"/>
        ${[440,470,500,530,560].map(cx => `
          <g class="flame"><path d="M${cx} 40 q4 -8 0 -14 q-4 6 0 14z" fill="#ffd874"/></g>
          <circle cx="${cx}" cy="40" r="16" fill="rgba(255,200,90,.16)"/>`).join("")}
      </g>

      ${cobweb(0, 60, 1.5)}
      <g transform="translate(1000,60) scale(-1.5,1.5)">${cobweb(0, 0, 1)}</g>

      <!-- PORTRAIT (left wall) -->
      <g transform="${state.flags.paintingMoved ? "rotate(-14 150 150)" : ""}">
        <rect x="92" y="96" width="116" height="150" rx="4" fill="#0c0a07" stroke="#6b4f24" stroke-width="6"/>
        <rect x="104" y="108" width="92" height="126" fill="#241d2a"/>
        <ellipse cx="150" cy="150" rx="26" ry="32" fill="#3a3140"/>
        <ellipse cx="150" cy="200" rx="34" ry="26" fill="#1b1622"/>
        <circle cx="141" cy="146" r="3" fill="#0a0a0a"/><circle cx="159" cy="146" r="3" fill="#0a0a0a"/>
        <path d="M140 168 q10 8 20 0" stroke="#0a0a0a" fill="none" stroke-width="2"/>
      </g>
      ${state.flags.paintingMoved ? `<rect x="150" y="120" width="60" height="86" fill="#050405" stroke="#241a10" stroke-width="3"/>` : ""}
      ${matchesVisible ? `
        <g transform="translate(160,150)">
          <rect x="0" y="0" width="40" height="26" rx="2" fill="#7a2b22" stroke="#3a140f"/>
          <rect x="0" y="0" width="40" height="8" fill="#e0c9a0"/>
        </g>` : ""}
      ${hit("painting", state.flags.paintingMoved ? "Crooked portrait" : "Examine portrait", 88, 92, 124, 158)}
      ${matchesVisible ? hit("matches", "Take the matches", 152, 144, 52, 40) : ""}

      <!-- GRAND DOOR -->
      <g>
        <path d="M392 430 V210 a108 108 0 0 1 216 0 V430 Z" fill="url(#door)" stroke="#0a0805" stroke-width="4"/>
        <path d="M404 430 V214 a96 96 0 0 1 192 0 V430" fill="none" stroke="#5a4327" stroke-width="2" opacity=".6"/>
        <rect x="430" y="250" width="64" height="160" rx="4" fill="#0f0a06" stroke="#5a4327" stroke-width="2"/>
        <rect x="506" y="250" width="64" height="160" rx="4" fill="#0f0a06" stroke="#5a4327" stroke-width="2"/>
        <circle cx="500" cy="150" r="6" fill="#5a4327"/>
        <!-- iron knocker -->
        <circle cx="500" cy="200" r="20" fill="none" stroke="#3c3026" stroke-width="6"/>
        <!-- keyhole -->
        <g transform="translate(560,330)"><circle r="7" fill="#000"/><rect x="-3" y="4" width="6" height="14" fill="#000"/><circle r="9" fill="none" stroke="#6b5230" stroke-width="2"/></g>
      </g>
      ${hit("frontDoor", "The front door", 392, 110, 216, 320)}

      <!-- ARCHWAY to study (right) -->
      <g>
        <path d="M812 430 V250 a64 64 0 0 1 128 0 V430 Z" fill="#040305" stroke="#241a10" stroke-width="4"/>
        <path d="M824 430 V252 a52 52 0 0 1 104 0 V430" fill="none" stroke="#322617" stroke-width="2"/>
        <text x="876" y="350" text-anchor="middle" font-family="IM Fell English SC" font-size="15" fill="#3a4f33" opacity=".5">east</text>
      </g>
      ${hit("goStudy", "Go east, to the study", 812, 188, 128, 242)}
    </svg>`;
  }

  /* ----- STUDY ----- */
  function sceneStudy() {
    const keyVisible = state.flags.bookPulled && !has("brassKey");
    const candleHere = state.flags.drawerUnlocked && !has("candle") && !has("candleLit");
    return `<svg ${VIEW} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="swall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#181320"/><stop offset="1" stop-color="#0c0a11"/></linearGradient>
        <linearGradient id="sfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26190f"/><stop offset="1" stop-color="#0c0805"/></linearGradient>
        <radialGradient id="moon" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="rgba(150,180,210,.5)"/><stop offset="100%" stop-color="rgba(30,40,60,0)"/></radialGradient>
        <radialGradient id="sglow" cx="62%" cy="50%" r="55%"><stop offset="0" stop-color="rgba(248,193,90,.14)"/><stop offset="100%" stop-color="transparent"/></radialGradient>
      </defs>
      <rect width="1000" height="440" fill="url(#swall)"/>
      <rect y="440" width="1000" height="160" fill="url(#sfloor)"/>
      <rect width="1000" height="600" fill="url(#sglow)"/>

      <!-- moonlit window (right) -->
      <g>
        <rect x="760" y="60" width="170" height="250" rx="8" fill="#0a0c12" stroke="#2a2333" stroke-width="6"/>
        <rect x="772" y="72" width="146" height="226" fill="url(#moon)"/>
        <circle cx="845" cy="140" r="34" fill="#cdd6e0" opacity=".7"/>
        <line x1="845" y1="72" x2="845" y2="298" stroke="#2a2333" stroke-width="5"/>
        <line x1="772" y1="170" x2="918" y2="170" stroke="#2a2333" stroke-width="5"/>
        <polygon points="772,298 918,298 998,440 700,440" fill="rgba(150,180,210,.06)"/>
      </g>

      <!-- BOOKSHELF (left) -->
      <g>
        <rect x="60" y="70" width="240" height="370" fill="#1a120a" stroke="#0a0805" stroke-width="4"/>
        ${[90,170,250,330].map(y => `<line x1="64" y1="${y}" x2="296" y2="${y}" stroke="#0a0805" stroke-width="6"/>`).join("")}
        ${// rows of books
          [96,176,256,336].map((y,row) =>
            Array.from({length:9}).map((_,i)=>{
              const colors=["#5a2330","#3a4a2a","#2a3a55","#5a431f","#43243a"];
              const c=colors[(i+row)%colors.length];
              const x=70+i*25; const h=64-((i*7+row*3)%10);
              return `<rect x="${x}" y="${y+ (64-h)}" width="20" height="${h}" fill="${c}" stroke="#0a0805"/>`;
            }).join("")
          ).join("")}
        <!-- loose book sticks out -->
        ${!state.flags.bookPulled ? `<rect x="196" y="100" width="34" height="58" fill="#7a2330" stroke="#ffd874" stroke-width="1.5"/>` : `<rect x="200" y="100" width="20" height="58" fill="#3a121a" stroke="#0a0805"/>`}
      </g>
      ${!state.flags.bookPulled ? hit("looseBook","Pull the protruding book",192,96,42,64) : ""}
      ${hit("bookshelf","Bookshelf",60,70,240,370)}

      <!-- fallen brass key on the floor -->
      ${keyVisible ? `<g transform="translate(150,470) rotate(18)">
          <circle cx="6" cy="6" r="7" fill="none" stroke="#d8b24a" stroke-width="3"/>
          <path d="M11 10 L30 22" stroke="#d8b24a" stroke-width="3"/>
          <path d="M26 19 l5 3 M29 16 l4 3" stroke="#d8b24a" stroke-width="3"/>
        </g>` : ""}
      ${keyVisible ? hit("brassKey","Take the brass key",138,458,52,40) : ""}

      <!-- DESK (centre-right) -->
      <g>
        <rect x="430" y="300" width="300" height="40" rx="4" fill="#3a2817" stroke="#0a0805" stroke-width="3"/>
        <rect x="450" y="340" width="90" height="100" fill="#2c1d10" stroke="#0a0805" stroke-width="3"/>
        <rect x="620" y="340" width="90" height="100" fill="#2c1d10" stroke="#0a0805" stroke-width="3"/>
        <!-- drawer -->
        <rect x="540" y="340" width="80" height="46" fill="${state.flags.drawerUnlocked ? "#0c0805" : "#241710"}" stroke="#0a0805" stroke-width="3"/>
        ${state.flags.drawerUnlocked
          ? `<rect x="540" y="318" width="80" height="24" fill="#1a1009" stroke="#0a0805" stroke-width="2"/>`
          : `<circle cx="580" cy="363" r="4" fill="#000" stroke="#6b5230" stroke-width="1.5"/><circle cx="556" cy="363" r="3" fill="#caa24e"/><circle cx="604" cy="363" r="3" fill="#caa24e"/>`}
        ${candleHere ? `<g transform="translate(566,300)"><ellipse cx="0" cy="20" rx="12" ry="3" fill="#9a7b32"/><rect x="-2" y="6" width="4" height="14" fill="#c79a3e"/><rect x="-2" y="-6" width="4" height="13" fill="#efe2c0"/></g>` : ""}
        <!-- inkwell + quill -->
        <rect x="470" y="284" width="20" height="18" fill="#0d0a14"/>
        <line x1="486" y1="288" x2="512" y2="262" stroke="#b8a06a" stroke-width="2"/>
      </g>
      ${hit("drawer","Desk drawer",538,332,84,56)}
      ${candleHere ? hit("candle","Take the candlestick",560,296,40,30) : ""}

      <!-- RUG / TRAPDOOR -->
      ${!state.flags.rugMoved
        ? `<ellipse cx="430" cy="520" rx="150" ry="46" fill="#4a1f24" stroke="#6b2a30" stroke-width="3"/><ellipse cx="430" cy="520" rx="120" ry="34" fill="none" stroke="#caa24e" stroke-width="2" opacity=".5"/>`
        : `<g><rect x="330" y="486" width="200" height="80" rx="4" fill="#1a120a" stroke="#0a0805" stroke-width="4"/><line x1="430" y1="486" x2="430" y2="566" stroke="#0a0805" stroke-width="3"/><circle cx="500" cy="526" r="8" fill="none" stroke="#3c3026" stroke-width="4"/><ellipse cx="200" cy="540" rx="80" ry="26" fill="#3a181c" transform="rotate(-8 200 540)"/></g>`}
      ${!state.flags.rugMoved ? hit("rug","Moth-eaten rug",282,478,296,86) : hit("trapdoor","Open the trapdoor",330,486,200,80)}

      <!-- ARCHWAY back to foyer (far left edge) -->
      <g><path d="M0 440 V250 a40 40 0 0 1 40 0 V440 Z" fill="#040305" stroke="#241a10" stroke-width="4"/></g>
      ${hit("goFoyer","Back to the foyer",0,250,52,190)}
    </svg>`;
  }

  /* ----- CELLAR ----- */
  function sceneCellar() {
    const lit = has("candleLit");
    if (!lit) {
      return `<svg ${VIEW} xmlns="http://www.w3.org/2000/svg">
        <rect width="1000" height="600" fill="#020203"/>
        <radialGradient id="faint" cx="50%" cy="40%" r="55%"><stop offset="0" stop-color="rgba(150,180,210,.05)"/><stop offset="100%" stop-color="transparent"/></radialGradient>
        <rect width="1000" height="600" fill="url(#faint)"/>
        <!-- faint stairwell light from above -->
        <polygon points="820,0 1000,0 1000,260 880,260" fill="rgba(140,160,190,.05)"/>
        <text x="500" y="300" text-anchor="middle" font-family="IM Fell English" font-style="italic" font-size="22" fill="#3a4250">It is pitch black down here&#8230;</text>
        ${hit("stairsUp","Climb the stairs",840,0,160,300)}
        ${hit("darkness","Feel around in the dark",0,0,1000,600)}
      </svg>`;
    }
    const keyVisible = !has("rustyKey");
    return `<svg ${VIEW} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cstone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1820"/><stop offset="1" stop-color="#0a090d"/></linearGradient>
        <radialGradient id="cglow" cx="50%" cy="46%" r="60%"><stop offset="0" stop-color="rgba(248,193,90,.22)"/><stop offset="100%" stop-color="transparent"/></radialGradient>
      </defs>
      <rect width="1000" height="470" fill="url(#cstone)"/>
      <rect y="470" width="1000" height="130" fill="#0c0a08"/>
      <!-- stone blocks -->
      <g stroke="#0a0a0c" stroke-width="2" opacity=".6">
        ${[80,180,280,380].map(y=>`<line x1="0" y1="${y}" x2="1000" y2="${y}"/>`).join("")}
        ${[0,100,200,300,400,500,600,700,800,900].map((x,i)=>`<line x1="${x+ (i%2?50:0)}" y1="0" x2="${x+(i%2?50:0)}" y2="470"/>`).join("")}
      </g>
      <rect width="1000" height="600" fill="url(#cglow)"/>

      <!-- stairs up (right) -->
      <g>
        ${Array.from({length:6}).map((_,i)=>`<rect x="${840+i*8}" y="${60+i*46}" width="${160-i*8}" height="46" fill="#1a140d" stroke="#0a0805" stroke-width="2"/>`).join("")}
        <polygon points="900,0 1000,0 1000,90 880,120" fill="rgba(140,160,190,.06)"/>
      </g>
      ${hit("stairsUp","Climb the stairs",838,40,162,330)}

      <!-- shelves + jars (left) -->
      <g>
        <rect x="70" y="180" width="220" height="16" fill="#2a1d11" stroke="#0a0805" stroke-width="2"/>
        <rect x="70" y="300" width="220" height="16" fill="#2a1d11" stroke="#0a0805" stroke-width="2"/>
        ${[100,150,200,250].map(x=>`<rect x="${x}" y="140" width="28" height="40" rx="3" fill="#26323a" opacity=".8" stroke="#0a0805"/>`).join("")}
        ${[110,170,230].map(x=>`<rect x="${x}" y="262" width="30" height="38" rx="3" fill="#3a2a26" opacity=".8" stroke="#0a0805"/>`).join("")}
      </g>
      ${hit("shelves","Dusty shelves of jars",70,140,220,180)}

      <!-- barrels -->
      <g>
        <ellipse cx="430" cy="500" rx="48" ry="14" fill="#2a1c10"/>
        <rect x="382" y="420" width="96" height="84" rx="20" fill="#33230f" stroke="#0a0805" stroke-width="3"/>
        <line x1="382" y1="450" x2="478" y2="450" stroke="#1a1108" stroke-width="4"/>
        <line x1="382" y1="478" x2="478" y2="478" stroke="#1a1108" stroke-width="4"/>
      </g>
      ${hit("barrel","An old barrel",382,418,96,90)}

      <!-- iron hook with rusty key (centre) -->
      ${keyVisible ? `
        <g transform="translate(600,170)">
          <path d="M0 0 q14 0 14 16 q0 12 -12 12" fill="none" stroke="#3c3026" stroke-width="5"/>
          <g transform="translate(-6,24)">
            <circle cx="6" cy="8" r="9" fill="none" stroke="#9c6b46" stroke-width="5"/>
            <path d="M11 14 L11 46" stroke="#9c6b46" stroke-width="5"/>
            <path d="M11 40 l8 0 M11 32 l6 0" stroke="#9c6b46" stroke-width="5"/>
          </g>
        </g>
        ${hit("rustyKey","Take the rusty key",584,186,52,90)}
      ` : `<g transform="translate(600,170)"><path d="M0 0 q14 0 14 16 q0 12 -12 12" fill="none" stroke="#3c3026" stroke-width="5"/></g>`}
    </svg>`;
  }

  /* ---------------------------------------------------------
     ROOMS REGISTRY
     --------------------------------------------------------- */
  const ROOMS = {
    foyer:  { name: "The Foyer",  scene: sceneFoyer,
      enter: "A grand, rotting foyer. The front door looms, bolted shut. A portrait watches from the wall." },
    study:  { name: "The Study",  scene: sceneStudy,
      enter: "Dust hangs in the moonlight. Books, a writing desk, and a rug gone to moth and rot." },
    cellar: { name: "The Cellar", scene: sceneCellar,
      enter: () => has("candleLit")
        ? "Your candle throws long shadows over damp stone. Shelves, a barrel, and something glinting on the wall."
        : "The stairs drop you into total darkness. You can feel cold stone, and nothing else." },
  };

  /* ---------------------------------------------------------
     DOM
     --------------------------------------------------------- */
  const $ = (id) => document.getElementById(id);
  const stage     = $("scene-stage");
  const mount     = $("scene-mount");
  const iris      = $("iris");
  const tooltip   = $("tooltip");
  const msgText   = $("message-text");
  const invSlots  = $("inv-slots");
  const roomName  = $("room-name");
  const heldCur   = $("held-cursor");

  /* ---------------------------------------------------------
     NARRATOR  (typewriter)
     --------------------------------------------------------- */
  let typeTimer = null;
  function say(text) {
    clearInterval(typeTimer);
    msgText.innerHTML = "";
    let i = 0;
    typeTimer = setInterval(() => {
      if (i <= text.length) {
        msgText.innerHTML = text.slice(0, i) + '<span class="blink">&nbsp;</span>';
        i++;
      } else {
        clearInterval(typeTimer);
        msgText.innerHTML = text;
      }
    }, 16);
  }

  /* ---------------------------------------------------------
     RENDER
     --------------------------------------------------------- */
  function renderRoom() {
    const room = ROOMS[state.room];
    roomName.textContent = room.name;
    mount.innerHTML = room.scene();
  }

  function renderInventory() {
    invSlots.innerHTML = "";
    const minSlots = 4;
    const count = Math.max(minSlots, state.inventory.length);
    for (let i = 0; i < count; i++) {
      const id = state.inventory[i];
      if (id) {
        const el = document.createElement("button");
        el.className = "slot" + (state.held === id ? " selected" : "");
        el.innerHTML = ITEMS[id].icon;
        el.title = ITEMS[id].name;
        el.dataset.item = id;
        invSlots.appendChild(el);
      } else {
        const e = document.createElement("div");
        e.className = "slot-empty";
        invSlots.appendChild(e);
      }
    }
  }

  function setHeld(id) {
    state.held = id;
    renderInventory();
    if (id) {
      document.body.classList.add("holding");
      heldCur.classList.add("show");
      heldCur.innerHTML = ITEMS[id].icon;
      say(`Holding the ${ITEMS[id].name.toLowerCase()}. Click where to use it &mdash; or click it again to put it away.`);
    } else {
      document.body.classList.remove("holding");
      heldCur.classList.remove("show");
    }
  }

  /* ---------------------------------------------------------
     ROOM TRANSITION  (iris fade)
     --------------------------------------------------------- */
  function goRoom(id) {
    iris.classList.remove("open");           // fade to black
    setTimeout(() => {
      state.room = id;
      renderRoom();
      const e = ROOMS[id].enter;
      say(typeof e === "function" ? e() : e);
      requestAnimationFrame(() => iris.classList.add("open")); // fade back in
    }, 420);
  }

  /* ---------------------------------------------------------
     PICK UP HELPER
     --------------------------------------------------------- */
  function take(id, line) {
    if (!has(id)) state.inventory.push(id);
    renderInventory();
    renderRoom();
    say(line);
  }

  /* ---------------------------------------------------------
     INTERACTIONS  (plain click, nothing held)
     --------------------------------------------------------- */
  function interact(id) {
    switch (id) {
      /* --- navigation --- */
      case "goStudy":   return goRoom("study");
      case "goFoyer":   return goRoom("foyer");
      case "trapdoor":  return goRoom("cellar");
      case "stairsUp":  return goRoom("study");

      /* --- foyer --- */
      case "frontDoor":
        return say("The front door is bolted and locked. The iron keyhole is choked with rust &mdash; you'd need the right key.");
      case "painting":
        if (!state.flags.paintingMoved) {
          state.flags.paintingMoved = true;
          renderRoom();
          return say("You swing the heavy portrait aside on its hinge. Behind it: a shallow alcove, and something inside.");
        }
        return has("matches")
          ? say("The alcove behind the portrait is empty now. The painted man still scowls.")
          : say("A small box of matches waits in the alcove behind the portrait.");
      case "matches":
        return take("matches", "You pocket a box of damp matches. A few might still strike.");

      /* --- study --- */
      case "bookshelf":
        return state.flags.bookPulled
          ? say("Rows of swollen, mouldering books. Nothing else hides here.")
          : say("Rows of mouldering books. One crimson spine juts out unnaturally, begging to be pulled.");
      case "looseBook":
        state.flags.bookPulled = true;
        renderRoom();
        return say("You pull the crooked book. Something metal clatters to the floorboards &mdash; a small brass key.");
      case "brassKey":
        return take("brassKey", "You take the small brass key. It is cold and surprisingly heavy.");
      case "drawer":
        if (!state.flags.drawerUnlocked)
          return say("The desk drawer is locked tight. A tiny keyhole sits above the handle.");
        if (has("candle") || has("candleLit"))
          return say("The drawer hangs open and empty.");
        return say("The open drawer holds a tarnished brass candlestick.");
      case "candle":
        return take("candle", "A heavy brass candlestick, its wick long and unburnt. If only you had a flame&hellip;");
      case "rug":
        state.flags.rugMoved = true;
        renderRoom();
        return say("You kick back the rotted rug. Beneath it, set into the floor, is a wooden trapdoor with an iron ring.");

      /* --- cellar --- */
      case "darkness":
        return say("You grope blindly at cold, weeping stone. It's no use &mdash; you need a light down here.");
      case "shelves":
        return say("Jars of things you would rather not name, furred with dust.");
      case "barrel":
        return say("An old barrel, its staves swollen tight. Empty, but for a finger of black water.");
      case "rustyKey":
        return take("rustyKey", "You lift the heavy iron key from its hook. Red with rust &mdash; and exactly the right size, you suspect.");

      default:
        return say("Nothing happens.");
    }
  }

  /* ---------------------------------------------------------
     USE HELD ITEM ON A HOTSPOT
     --------------------------------------------------------- */
  function useOn(item, targetId) {
    // front door + rusty key  => WIN
    if (item === "rustyKey" && targetId === "frontDoor") {
      setHeld(null);
      say("The rusty key bites into the lock&hellip; and turns. The bolt slams back.");
      return setTimeout(win, 1400);
    }
    // drawer + brass key
    if (item === "brassKey" && targetId === "drawer") {
      if (state.flags.drawerUnlocked) return say("The drawer is already unlocked.");
      state.flags.drawerUnlocked = true;
      state.inventory = state.inventory.filter((x) => x !== "brassKey"); // key spent
      setHeld(null);
      renderRoom();
      return say("The brass key fits the little lock. It gives with a satisfying click, and the drawer slides open.");
    }
    // matches on the darkness => hint
    if (item === "matches" && (targetId === "darkness")) {
      return say("A match flares, then dies in your fingers. You need something that will burn longer &mdash; a candle, perhaps.");
    }
    // wrong combination
    const t = document.querySelector(`[data-id="${targetId}"]`);
    const label = t ? t.dataset.label.toLowerCase() : "that";
    return say(`You try the ${ITEMS[item].name.toLowerCase()} on ${label}&hellip; nothing happens.`);
  }

  /* ---------------------------------------------------------
     COMBINE TWO INVENTORY ITEMS
     --------------------------------------------------------- */
  function combine(a, b) {
    const set = new Set([a, b]);
    if (set.has("matches") && set.has("candle")) {
      state.inventory = state.inventory.filter((x) => x !== "candle");
      state.inventory.push("candleLit");
      setHeld(null);
      renderInventory();
      if (state.room === "cellar") renderRoom();     // light floods the dark
      return say("You strike a match against the box. The wick catches and a warm flame pushes back the dark.");
    }
    setHeld(null);
    return say("Those two don't belong together.");
  }

  /* ---------------------------------------------------------
     EVENT WIRING
     --------------------------------------------------------- */
  // clicks on the scene (hotspots)
  stage.addEventListener("click", (e) => {
    const spot = e.target.closest(".hotspot");
    if (!spot) {
      if (state.held) setHeld(null);            // click empty area = put item away
      return;
    }
    const id = spot.dataset.id;
    if (state.held) useOn(state.held, id);
    else interact(id);
  });

  // clicks on inventory
  invSlots.addEventListener("click", (e) => {
    const slot = e.target.closest(".slot");
    if (!slot) return;
    const id = slot.dataset.item;
    if (state.held && state.held !== id) return combine(state.held, id);
    setHeld(state.held === id ? null : id);
  });

  // hover tooltip + held cursor follow
  stage.addEventListener("mousemove", (e) => {
    const r = stage.getBoundingClientRect();
    const spot = e.target.closest(".hotspot");
    if (spot) {
      tooltip.textContent = spot.dataset.label;
      tooltip.style.left = e.clientX - r.left + "px";
      tooltip.style.top  = e.clientY - r.top + "px";
      tooltip.classList.add("show");
    } else {
      tooltip.classList.remove("show");
    }
  });
  stage.addEventListener("mouseleave", () => tooltip.classList.remove("show"));
  document.addEventListener("mousemove", (e) => {
    if (state.held) {
      heldCur.style.left = e.clientX + "px";
      heldCur.style.top  = e.clientY + "px";
    }
  });

  /* ---------------------------------------------------------
     SCREENS  (title / game / win)
     --------------------------------------------------------- */
  function show(elId) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("is-active"));
    $(elId).classList.add("is-active");
  }

  function startGame() {
    show("game");
    $("game").setAttribute("aria-hidden", "false");
    // reset
    state.room = "foyer";
    state.inventory = [];
    state.held = null;
    state.flags = { paintingMoved: false, bookPulled: false, drawerUnlocked: false, rugMoved: false };
    renderInventory();
    renderRoom();
    iris.classList.remove("open");
    requestAnimationFrame(() => iris.classList.add("open"));
    say(ROOMS.foyer.enter);
    startAmbience();
  }

  function win() {
    stopAmbience();
    show("win-screen");
  }

  $("begin-btn").addEventListener("click", startGame);
  $("replay-btn").addEventListener("click", startGame);

  /* ---------------------------------------------------------
     AMBIENCE  (synthesised — no audio files)
     --------------------------------------------------------- */
  let audioCtx = null, ambNodes = null, ambOn = false;
  const soundBtn = $("sound-btn");

  function buildAmbience() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioCtx;
    const master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);

    // low wind drone: two detuned oscillators through a slow lowpass
    const o1 = ctx.createOscillator(); o1.type = "sawtooth"; o1.frequency.value = 56;
    const o2 = ctx.createOscillator(); o2.type = "sine";     o2.frequency.value = 84;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 220; lp.Q.value = 6;
    const lfo = ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 90;
    lfo.connect(lfoGain); lfoGain.connect(lp.frequency);
    const dGain = ctx.createGain(); dGain.gain.value = 0.5;
    o1.connect(lp); o2.connect(lp); lp.connect(dGain); dGain.connect(master);
    [o1, o2, lfo].forEach((n) => n.start());

    ambNodes = { master };
  }

  function startAmbience() {
    if (!ambOn) return;             // only if user enabled
    if (!audioCtx) buildAmbience();
    if (audioCtx.state === "suspended") audioCtx.resume();
    ambNodes.master.gain.linearRampToValueAtTime(0.18, audioCtx.currentTime + 2.5);
  }
  function stopAmbience() {
    if (audioCtx && ambNodes) ambNodes.master.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
  }

  soundBtn.addEventListener("click", () => {
    ambOn = !ambOn;
    soundBtn.setAttribute("aria-pressed", String(ambOn));
    if (ambOn) { if (!audioCtx) buildAmbience(); audioCtx.resume(); startAmbience(); }
    else stopAmbience();
  });

  /* ---------------------------------------------------------
     BOOT
     --------------------------------------------------------- */
  show("title-screen");
})();
