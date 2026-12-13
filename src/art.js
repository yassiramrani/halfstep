/* Original vector characters and controls. */
(function () {
  'use strict';
  const paths={
    pair:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-2a6.8 5 0 0 1 13.6 0v2M16 5a3.4 3.4 0 0 1 0 6.6M18 14c3 .7 4 2.7 4 5.6"/>',
    pencil:'<path d="M4 16 16.8 3.2a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L8 20l-5 1 1-5Zm10-10 4 4M4 16l4 4"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
    help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.3a3 3 0 1 1 4.8 2.4c-1.2.9-2 1-2 2.5m0 3.1v.1"/>',
    close:'<path d="m5 5 14 14M19 5 5 19"/>',
    refresh:'<path d="M4 5v6h6M4 11a8.25 8.25 0 1 1 1.5 6"/>',
    chart:'<path d="M4 20h16M6 16v-5M12 16V4M18 16V8"/>',
    offline:'<path d="M12 2 3 5v6q0 7 9 11 9-4 9-11V5Z"/><path d="m8 12 3 3 5-6"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
    print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1"/>',
    check:'<path d="m4 13 5 5L20 6"/>',
    split:'<path d="M12 21v-6c0-6 7-5 7-10m0 0v6m0-6h-6M5 5v6m0-6h6M5 5q0 4 3.5 5"/>',
    minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>'
  };
  const icon=key=>'<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>';
  const calf = (x,mirror,shoe) => `<g transform="translate(${x} 158) scale(${mirror} 1)">
    <path stroke-width="5.5" d="M0 0q-3 23 2 44"/>
    <path fill="ivory" d="M-7 30 8 28l3 20-15 2Z"/>
    <path stroke="${shoe}" stroke-width="3" d="M-5 34 7 32"/>
    <path fill="${shoe}" d="M10 41q-7 4-14-1c-3 3-10 5-17 6-9 2-15 8-13 16l47-1q3-13-3-20Z"/>
    <path fill="#fffef7" d="M-34 57q20 1 48-1l-1 7q-23 2-47 0Z"/>
    <path stroke-width="2.7" stroke="#fff" d="m-16 46 4 4m2-6 4 4"/></g>`;
  const eyes = x=>`<g fill="#192342" stroke="none"><ellipse cx="${x}" cy="99" rx="5" ry="10"/></g>`;
  function friend(n) {
    const pip=n===0, shoe=pip?'#ed673e':'#6559dd';
    const flower=`<g transform="rotate(-6 120 100)">
      <path fill="#ffcb42" d="M98 38C109 7 137 6 147 38 175 14 200 41 186 69 222 73 224 108 192 117 214 147 190 169 162 157 157 191 121 192 111 165 87 193 57 175 66 143 30 153 17 120 46 101 14 81 35 51 65 60 55 25 87 15 98 38Z"/>
      <path fill="#ed9829" stroke="none" d="M41 126q10 18 33 8-10 43 36 22 28 36 47-10 24 11 39-4-4 19-36 11-9 48-49 8-46 35-42-22-22 5-28-13"/>
      <path fill="none" stroke="#fff1a5" stroke-width="5" d="M74 47q3-16 16-9m19-6q8-13 18-9"/>
      <g fill="#ff9054" stroke="none"><ellipse cx="86" cy="119" rx="13" ry="8"/><ellipse cx="175" cy="118" rx="13" ry="8"/></g>
      <g class="eyes">${eyes(108)}${eyes(157)}</g>
      <path d="M121 116q10 15 21-1" fill="none"/>
      <path d="M100 79q5-5 11-3m40-2 10 3" stroke-width="3.2"/>
    </g>`;
    const block=`<g transform="rotate(6 120 100)">
      <path stroke-width="5" d="M119 42q-5-22-19-24m20 21q5-27 23-28m-20 28q12-12 24-8" fill="none"/>
      <path fill="#a69afa" d="M44 85Q43 34 90 35l66-2q40-1 40 44l-1 61q-1 38-40 38h-73q-40 0-39-45Z"/>
      <path fill="#8372df" stroke="none" d="M51 148q26 20 99 13 38-2 42-49 6 57-35 61l-74 1q-27-2-32-26Z"/>
      <path stroke="#cecaff" stroke-width="6" d="M59 71q2-23 27-23" fill="none"/>
      <path d="m68 71 10-2m49 0q7-5 13-2" stroke-width="3"/>
      <g fill="#f9f8ff" stroke-width="4.5"><circle cx="78" cy="101" r="25"/><circle cx="139" cy="101" r="25"/></g>
      <path d="M103 99q5-5 11 0m50 0 29-6" stroke-width="4.5" fill="none"/>
      <g class="eyes">${eyes(74)}${eyes(135)}</g>
      <path fill="#192342" d="M95 129q10 4 25 0-8 23-25 0Z" stroke-width="2"/>
      <g fill="#f799ae" stroke="none"><ellipse cx="63" cy="134" rx="11" ry="6"/><ellipse cx="157" cy="134" rx="11" ry="6"/></g>
    </g>`;
    const arms = pip ? `<path fill="none" stroke-width="5" d="M57 114Q9 126 30 155m155-30q29 5 35-36"/>
      <path fill="#fffdf6" d="M26 150q-11 10-2 17 3 6 9 1 7 1 6-6 7 0 3-8-7-11-16-4Z"/>
      <path fill="#fffdf6" d="M215 95c-3-6-16-19-9-22 3-1 6 2 8 4-1-14 2-27 8-22 4 3 1 14 2 17 12-2 12 16 1 23Z"/>
      <path d="m223 73-1 8m-5 4q0-6-5-9" stroke-width="2.5" fill="none"/>` :
      `<path fill="none" stroke-width="5" d="M56 130q-29 10-38-25m169 15q42 10 24 40"/>
      <path fill="#fffdf6" d="M16 110Q4 108 6 98q-4-8 3-8 0-10 7-6 4-6 8 2l1 9q10-7 10-1 0 6-10 15Z"/>
      <path fill="none" stroke-width="2.5" d="m10 90 3 6m3-11 3 8m8 2-5 6"/>
      <path fill="#fffdf6" d="M205 153q-15 10-5 14-2 9 6 8 4 5 10 0 9-3 2-18-6-7-13-4Z"/>`;
    return `<svg viewBox="0 0 240 238" aria-hidden="true" class="friend" fill="none" stroke="#1b2440" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="122" cy="223" rx="87" ry="8" fill="#c3c5cd" opacity=".34" stroke="none"/>
      ${calf(93,1,shoe)}${calf(144,-1,shoe)}${arms}${pip?flower:block}
    </svg>`;
  }
  const marks=`<svg class="marks" viewBox="0 0 1060 360" preserveAspectRatio="none" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="3">
    <g stroke="#8192cc"><path d="M52 92l18 8m-5-14-8 19M302 264l15-10m-13-2 10 14M985 65l18-7m-12-6 7 18M758 67l7-13m-11 3 15 6"/></g>
    <g stroke="#ed8e48"><path d="M248 68l7-17m5 24 15-10M802 70l-11-13m4 25-15-6"/></g>
    <g stroke="#f2ae2d"><path d="M294 123q12 0 15-14 1 14 13 16-13 2-15 14-1-13-13-16ZM971 272q12 0 15-14 1 14 13 16-13 2-15 14-1-13-13-16ZM742 212q9 0 11-10 2 10 11 10-8 2-11 12-1-10-11-12Z"/></g>
    <path stroke="#7b84ba" d="m44 253 9-15 6 14 8-14 9 16m902-115 9-10 6 12 9-11"/>
  </svg>`;
  window.Art={icon,friend,marks};
})();
