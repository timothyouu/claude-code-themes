// Cream wall colors and layered lighting adapted from the MIT rainy-window
// theme by Ishu Agrawal (ae7d9d6); see reference-texture.LICENSE and NOTICE.
import { scenesA } from './scenes-a.mjs';
import { scenesB } from './scenes-b.mjs';
import { DITHERED_SCENES } from './dithered.mjs';
import { sceneMotion } from './motion.mjs';
import { sceneActivity } from './scene-activity.mjs';
import { windowScenery } from './window-scenery.mjs';
export const SCENARIOS = Object.freeze({ ...scenesA, ...scenesB });

const nightAccents = {
  coffee: '#f69570', heart: '#ff9ba7', headphones: '#faac75', skateboard: '#ffa876',
  wand: '#d8a2ee', lightbulb: '#ffd17b', magnifier: '#efa475', dizzy: '#e3bb8c',
  book: '#eca77e', bubble: '#83d7ba', cape: '#f59378', kite: '#e9b579',
};

export function paletteFor(key, appearance = 'light') {
  const scene = SCENARIOS[key];
  if (!scene) throw new RangeError(`Unknown Clawd scenario: ${key}`);
  const dark = appearance === 'dark';
  return {
    bg: dark ? scene.dark : scene.light,
    walltop: dark ? '#101128' : '#fbf3e9',
    wallmid: dark ? '#12142c' : '#f8eee2',
    wallbottom: dark ? '#1c142d' : '#f6e6d2',
    glowcool: dark ? '#292c65' : '#bdcaed',
    glowrose: dark ? '#4c275c' : '#efc9d6',
    glowfloor: dark ? '#5b3739' : '#f3d3b1',
    shade: dark ? '#080b1b' : '#c9b596',
    depth: dark ? '#494763' : '#beaa94',
    ink: dark ? '#fff9ee' : '#14111a',
    soft: dark ? '#fff7ed' : '#15121b',
    accent: dark ? nightAccents[key] : scene.accent,
    warm: dark ? '#ffd080' : '#af541d',
    cool: dark ? '#a5baff' : '#4356ae',
    leaf: dark ? '#a7dfa4' : '#34663b',
    paper: dark ? '#9281b5' : '#e8cfb4',
    panel: dark ? '#8996e1' : '#5776b9',
    line: dark ? '#d2c9fb' : '#4d477f',
  };
}

function mascotEyes(markup, key, motion) {
  if (!motion) return markup;
  const offset = Object.keys(SCENARIOS).indexOf(key) % 5 * .8;
  return markup.replace(/<path(?=[^>]*\bdata-mascot="eyes")[^>]*\/>/g, eyes =>
    `<g data-detail="mascot-blink"><animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;.93;.945;.96;1" calcMode="discrete" dur="6s" begin="-${offset}s" repeatCount="indefinite"/>${eyes}</g>`);
}

// The host draws behind both sidebars. Keep the subjects inside the usual
// rail positions, with narrower furnishings and no inner props in tight windows.
const DESKTOP_LAYOUT = `<style>
[data-room-scale] { transform-box: view-box; transform-origin: 0 100% }
@media (max-width: 1399px) {
  [data-room="left"] [data-room-scale] { transform: translateX(32.8px) scale(.866667) }
  [data-room="right"] [data-room-scale] { transform: translateX(-44.533px) scale(.866667) }
}
@media (max-width: 1219px) { [data-inner-room] { display: none } }
@media (max-width: 1099px) {
  [data-room="left"] [data-room-scale] { transform: translateX(86.1px) scale(.65) }
  [data-room="right"] [data-room-scale] { transform: translateX(-116.9px) scale(.65) }
}
@media (max-width: 999px) { [data-desktop-rooms] { display: none } }
</style>`;

function artPanel(side, contents, activity, desktop) {
  const left = side === 'left';
  const edge = left ? 'xMinYMax' : 'xMaxYMax';
  if (!desktop) {
    const activityX = left ? 270 : -60;
    return `<svg data-room="${side}" x="${left ? '0' : '62%'}" width="38%" height="82%" viewBox="${left ? 0 : -60} 20 330 770" preserveAspectRatio="${edge} meet" overflow="hidden">${contents}<g transform="translate(${activityX} 0)">${activity}</g></svg>`;
  }
  const anchor = left ? '0' : '100%';
  const x = left ? 246 : -634;
  const inner = left ? 546 : -690;
  return `<svg data-room="${side}" x="${anchor}" y="43" width="1" height="77%" overflow="visible"><g data-room-scale=""><svg data-main-room="" x="${x}" width="300" height="100%" viewBox="-8 20 280 770" preserveAspectRatio="${edge} meet" overflow="hidden">${contents}</svg><svg data-inner-room="" x="${inner}" width="56" height="100%" viewBox="0 20 60 770" preserveAspectRatio="${edge} meet" overflow="hidden">${activity}</svg></g></svg>`;
}

function chatMask(appearance) {
  // Either rail can recenter chat over the art. Apply one density to both
  // rooms so the contrast protection never cuts across a piece of furniture.
  const light = 'rgba(0,0,0,.60)';
  const dark = 'rgba(0,0,0,.65)';
  const shield = appearance === 'auto' ? `light-dark(${light},${dark})` : appearance === 'light' ? light : dark;
  return `<mask id="chat-protection" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="white"/><rect width="100%" height="100%" fill="${shield}"/></mask>`;
}

const OUTDOOR_SCENES = new Set(['skateboard', 'cape', 'kite']);

function roomDepth(key) {
  const outdoors = OUTDOOR_SCENES.has(key);
  const upperY = outdoors ? '32%' : '7%';
  const upper = outdoors
    ? 'M0 28Q160 3 308 26T626 24T945 20T1262 28T1600 17M0 38Q191 30 367 42T729 38T1090 42T1444 36L1600 40'
    : 'M0 14H1600M0 28H1600M0 43Q410 34 800 43T1600 43';
  const lower = outdoors
    ? 'M0 35Q386 6 800 37T1600 34M0 76Q385 47 800 77T1600 76'
    : 'M0 33H1600M0 57H1600M0 85H1600M324 33L205 99M639 33L600 99M961 33L1000 99M1276 33L1395 99';
  return `<g data-room-depth="${outdoors ? 'outdoors' : 'indoors'}" stroke="var(--depth)" stroke-width="1.6" fill="none" opacity=".075"><svg y="${upperY}" width="100%" height="4%" viewBox="0 0 1600 100" preserveAspectRatio="none"><path d="${upper}"/></svg><svg y="65%" width="100%" height="7%" viewBox="0 0 1600 100" preserveAspectRatio="none"><path d="${lower}"/></svg></g>`;
}

/** Keep environmental motion at the edges and protect the conversation lane. */
export function buildScene(key = 'coffee', appearance = 'auto', motion = true, surface = 'desktop') {
  const scene = SCENARIOS[key];
  if (!scene) throw new RangeError(`Unknown Clawd scenario: ${key}`);
  const light = paletteFor(key, 'light');
  const dark = paletteFor(key, 'dark');
  const colors = appearance === 'dark' ? dark : light;
  const art = DITHERED_SCENES[key];
  const leftMotion = motion ? sceneMotion(key, 'left') : '';
  const rightMotion = motion ? sceneMotion(key, 'right') : '';
  const rightArt = mascotEyes(art.right, key, motion);
  const actor = art.actor ? `<g data-actor="skateboard-rider">${motion ? '<animateTransform attributeName="transform" type="translate" values="0 0;30 0;0 0;-30 0;0 0" dur="10s" repeatCount="indefinite"/>' : ''}${mascotEyes(art.actor, key, motion)}</g>` : '';
  // Continuous room lighting comes from the reference's cream wall, cool window,
  // rose bounce, and warm floor. Only the objects carry a fine printed texture.
  const radial = (id, role, cx, cy, r, alpha) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="var(--${role})" stop-opacity="${alpha}"/><stop offset=".45" stop-color="var(--${role})" stop-opacity="${alpha * .42}"/><stop offset="1" stop-color="var(--${role})" stop-opacity="0"/></radialGradient>`;
  const lighting = radial('room-cool','glowcool',.5,.12,.72,.15) + radial('room-rose','glowrose',.5,.57,.69,.12) + radial('room-floor','glowfloor',.5,.77,.65,.16);
  const corner = '<linearGradient id="room-corner"><stop offset="0" stop-color="var(--shade)" stop-opacity=".10"/><stop offset=".30" stop-color="var(--shade)" stop-opacity="0"/><stop offset=".70" stop-color="var(--shade)" stop-opacity="0"/><stop offset="1" stop-color="var(--shade)" stop-opacity=".10"/></linearGradient>';
  const desktop = surface === 'desktop';
  const mask = chatMask(appearance);
  // Native footer bounds are unavailable. Reserve room for multiline drafts and
  // blend the remaining wall into the same color as the opaque host footer.
  const footerFade = '<linearGradient id="composer-blend" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--wallmid)" stop-opacity="0"/><stop offset=".36" stop-color="var(--wallmid)" stop-opacity=".58"/><stop offset=".52" stop-color="var(--wallmid)"/><stop offset="1" stop-color="var(--wallmid)"/></linearGradient>';
  const floorEdge = '<linearGradient id="room-floor-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--shade)" stop-opacity=".055"/><stop offset="1" stop-color="var(--shade)" stop-opacity="0"/></linearGradient>';
  const floor = '<rect y="70%" width="100%" height="2%" fill="url(#room-floor-edge)"/>';
  const footer = '<rect y="54%" width="100%" height="46%" fill="url(#composer-blend)"/>';
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="color-scheme:${appearance === 'auto' ? 'light dark' : appearance}" fill="none">${desktop ? DESKTOP_LAYOUT : ''}<defs><linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--walltop)"/><stop offset=".55" stop-color="var(--wallmid)"/><stop offset="1" stop-color="var(--wallbottom)"/></linearGradient>${lighting}${corner}${mask}${floorEdge}${footerFade}</defs><rect width="100%" height="100%" fill="url(#room-wall)"/><rect width="100%" height="100%" fill="url(#room-cool)"/><rect width="100%" height="100%" fill="url(#room-rose)"/><rect width="100%" height="100%" fill="url(#room-floor)"/><rect width="100%" height="100%" fill="url(#room-corner)"/>${floor}${roomDepth(key)}${footer}<g mask="url(#chat-protection)">${windowScenery(key, motion, desktop, OUTDOOR_SCENES.has(key))}<g${desktop ? ' data-desktop-rooms=""' : ''}>${artPanel('left', art.left + leftMotion, sceneActivity(key, 'left', motion), desktop)}${artPanel('right', rightArt + actor + rightMotion, sceneActivity(key, 'right', motion), desktop)}</g></g></svg>`;
  svg = svg.replace(/var\(--([a-z]+)\)/g, (_match, name) => {
    if (!(name in colors)) throw new Error(`Unknown scene color: ${name}`);
    return appearance === 'auto' ? `light-dark(${light[name]},${dark[name]})` : colors[name];
  });
  if (!motion) svg = svg.replace(/<animate(?:Transform|Motion)?\b[^>]*(?:\/>|>[\s\S]*?<\/animate(?:Transform|Motion)?>)/g, '');
  return svg;
}
