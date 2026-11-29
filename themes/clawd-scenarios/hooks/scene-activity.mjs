// Each pair sits on the inner edges of its scene, beside the larger furnishings.
// Paths use a 60-unit column. Only the highlighted part moves.
const details = {
  coffee: [
    ['wall-clock', 239, 'M30 4a23 23 0 1 0 0 46 23 23 0 1 0 0-46Z', 'M30 10v4m0 26v4M13 27h4m26 0h4M30 27l-9 4', 'M30 27V13', 'turn', '30 27'],
    ['pour-over', 464, 'M7 47h46v6H7zM14 14h30L35 30H22zM23 32h16l4 13H19z', 'M10 13h38m-9 20 8 1q4 5-5 8', 'M29 4v7', 'drip'],
  ],
  heart: [
    ['bouquet-wrapping', 320, 'M10 28l37 4-13 29H23z', 'M23 33 16 18m14 14V16m6 17 9-12M16 19q-9 0-8-8 8-7 16 0 2 7-8 8Zm14-3q-10 0-9-8 8-8 17 0 2 7-8 8Zm16 5q-8 0-8-7 7-7 14 0 2 6-6 7Z', 'M16 46q12-8 26 1', 'glimmer'],
    ['letter-drop', 453, 'M8 47h44v12H8zM11 22h38v23H11z', 'M12 23l18 13 18-13M18 53h24', 'M26 15q-9-9-4-13 5-4 8 3 3-7 8-3 5 4-4 13l-4 4Z', 'float'],
  ],
  headphones: [
    ['tuning-dial', 363, 'M5 11h50v40H5z', 'M11 17h38v14H11zM14 24h30M14 21v6m7-6v6m7-6v6m7-6v6m7-6v6m-27 11h11m14-4a5 5 0 1 0 0 10 5 5 0 1 0 0-10Z', 'M25 19v10', 'sway'],
    ['reel-recorder', 480, 'M5 6h50v49H5z', 'M20 14a9 9 0 1 0 0 18 9 9 0 1 0 0-18Zm21 0a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM11 41h37m-34 8h17', 'M20 18v10m-5-5h10', 'turn', '20 23'],
  ],
  skateboard: [
    ['track-cone', 526, 'M14 44 26 7h7l13 37zM8 44h44v7H8z', 'M19 27h21m-24 9h27', 'M18 57H5m25 5H13', 'sway'],
    ['park-lamp', 351, 'M28 22h5v69h-5zM13 13l8-8h19l8 8v8H13z', 'M24 90h13m-19-71h25', 'M15 27h32m-39 9h46', 'glimmer'],
  ],
  wand: [
    ['potion-bench', 423, 'M9 49h43v7H9zM24 10h13v6h-3v10l12 16v6H15v-6l12-16V16h-3z', 'M20 39q9-5 20 0', 'M28 32h3m4-8h3m-9-6h3', 'float'],
    ['hourglass', 336, 'M9 5h42v6H9zM9 56h42v6H9z', 'M16 11c0 12 4 13 14 21-10 9-14 10-14 24m28-45c0 12-4 13-14 21 10 9 14 10 14 24M19 49l11-9 11 9Z', 'M29 31v8', 'drip'],
  ],
  lightbulb: [
    ['test-meter', 319, 'M5 11h50v48H5z', 'M11 17h38v22H11zM16 29q14-15 28 0M15 47h11m11 0h7', 'M30 34l10-10', 'rock', '30 34'],
    ['prototype-board', 456, 'M6 8h48v45H6z', 'M14 17h13v9h19M14 42h13V32h19M19 17v25M44 21v19m-33 9h38', 'M39 25h9m-4-4v9', 'glimmer'],
  ],
  magnifier: [
    ['case-pocket-watch', 480, 'M26 2h8v8h-8zM30 9a23 23 0 1 0 0 46 23 23 0 1 0 0-46Z', 'M14 32h4m24 0h4M30 16v4m0 24v4m0-16 10 4', 'M30 32V19', 'turn', '30 32'],
    ['desk-loupe', 385, 'M26 39l11-8 15 22-10 7z', 'M25 6a17 17 0 1 0 0 34 17 17 0 1 0 0-34Zm0 6a11 11 0 1 0 0 22 11 11 0 1 0 0-22Z', 'M17 21q3-6 9-6', 'glimmer'],
  ],
  dizzy: [
    ['orbit-model', 386, 'M27 40h6v13h-6zM14 53h32v6H14z', 'M30 9a15 15 0 1 0 0 30 15 15 0 1 0 0-30ZM9 30Q35 3 50 17 43 33 12 37Z', 'M46 22h6m-3-3v6', 'turn', '30 25'],
    ['telescope-controls', 449, 'M7 13h46v39H7z', 'M13 18h34v22H13zM14 45h10m15 0h7M17 33l8-7 7 4 10-7', 'M38 23h6m-3-3v6', 'glimmer'],
  ],
  book: [
    ['book-return', 519, 'M8 26h44v26H8zM18 12h26v9H18zM13 5h28v7H13z', 'M10 21h40v6H10zM15 33h30m-26 9h22', 'M35 5h4v11l-2-2-2 2Z', 'sway'],
    ['reading-lamp', 382, 'M28 30h5v27h-5zM16 56h29v6H16zM12 27l9-20h19l9 20z', 'M12 29h37', 'M17 34l-6 10m32-10 6 10m-19-10v15', 'glimmer'],
  ],
  bubble: [
    ['fountain-jet', 397, 'M9 43h42l-7 13H16zM25 55h10v8H25z', 'M10 42h40M18 40q-2-24 12-24t12 24m-12-1V8', 'M30 9a4 4 0 1 0 0-8 4 4 0 1 0 0 8Z', 'float'],
    ['soap-tray', 465, 'M7 38h46l-5 10H12zM16 28q13-12 27 0v10H16z', 'M18 32h23', 'M31 17a6 6 0 1 0 0-12 6 6 0 1 0 0 12Z', 'float'],
  ],
  cape: [
    ['roof-beacon', 460, 'M26 26h8v26h-8zM17 51h26v6H17zM17 24V13l13-8 13 8v11Z', 'M17 15h26', 'M10 10 4 7m46 3 6-3M8 19H2m50 0h6', 'glimmer'],
    ['roof-windsock', 270, 'M10 22h4v51h-4zM15 22l30 4 8 11-38-2Z', 'M20 24v12m12-10 2 11m10-8 4 9M6 73h12', 'M45 27l10 2m-6 5 7 3', 'sway'],
  ],
  kite: [
    ['wind-spinner', 424, 'M28 27h4v51h-4z', 'M30 26q-28-29-20-14 5 9 20 14 16-28 22-19 4 8-22 19-3 28-13 20-5-5 13-20Z', 'M26 26h8m-4-4v8', 'turn', '30 26'],
    ['kite-spool', 500, 'M10 26h40v8H10zM10 47h40v8H10zM17 32h26v17H17z', 'M21 38h17m-17 5h15M41 33q7-20 15-19', 'M43 24q8-18 13-17', 'sway'],
  ],
};

const movement = {
  turn: pivot => `<animateTransform attributeName="transform" type="rotate" from="0 ${pivot}" to="360 ${pivot}" dur="12s" repeatCount="indefinite"/>`,
  rock: pivot => `<animateTransform attributeName="transform" type="rotate" values="-18 ${pivot};8 ${pivot};-18 ${pivot}" dur="4.6s" repeatCount="indefinite"/>`,
  sway: () => '<animateTransform attributeName="transform" type="translate" values="0 0;4 -1;0 0" dur="4.8s" repeatCount="indefinite"/>',
  float: () => '<animateTransform attributeName="transform" type="translate" values="0 0;2 -10;0 0" dur="4.4s" repeatCount="indefinite"/>',
  drip: () => '<animateTransform attributeName="transform" type="translate" values="0 0;0 8;0 0" dur="2.8s" repeatCount="indefinite"/>',
  glimmer: () => '<animate attributeName="opacity" values=".32;1;.32" dur="3.6s" repeatCount="indefinite"/>',
};

export function sceneActivity(key, side, motion) {
  const [name, y, body, outline, accent, effect, pivot] = details[key][side === 'left' ? 0 : 1];
  return `<g data-activity="${name}" transform="translate(0 ${y})"><path d="${body}" fill="var(--panel)" fill-opacity=".32"/><path d="${body}${outline}" fill="none" stroke="var(--line)" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 3.5"/><g>${motion ? movement[effect](pivot) : ''}<path d="${accent}" fill="none" stroke="var(--warm)" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 3.4"/></g></g>`;
}
