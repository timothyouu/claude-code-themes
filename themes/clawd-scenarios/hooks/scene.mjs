// Cream wall colors and layered lighting adapted from the MIT rainy-window
// theme by Ishu Agrawal (ae7d9d6); see reference-texture.LICENSE and NOTICE.
import { scenesA } from './scenes-a.mjs';
import { scenesB } from './scenes-b.mjs';
import { DITHERED_SCENES } from './dithered.mjs';
import { sceneMotion } from './motion.mjs';
import { sceneActivity } from './scene-activity.mjs';
export const SCENARIOS = Object.freeze({ ...scenesA, ...scenesB });

export function paletteFor(key, appearance = 'light') {
  const scene = SCENARIOS[key];
  if (!scene) throw new RangeError(`Unknown Clawd scenario: ${key}`);
  const dark = appearance === 'dark';
  return {
    bg: dark ? scene.dark : scene.light,
    walltop: dark ? '#13152e' : '#f2ece2',
    wallmid: dark ? '#181a35' : '#efe7db',
    wallbottom: dark ? '#221a35' : '#eedfca',
    glowcool: dark ? '#303ca2' : '#bcc8ee',
    glowrose: dark ? '#67357d' : '#efc9d6',
    glowfloor: dark ? '#8d513e' : '#f3d3b1',
    shade: dark ? '#080b1b' : '#c9b596',
    depth: dark ? '#494763' : '#beaa94',
    ink: dark ? '#fffaf1' : '#1c1b23',
    soft: dark ? '#fff5e6' : '#27242a',
    accent: scene.accent,
    warm: dark ? '#ffc774' : '#bc6b25',
    cool: dark ? '#8fa8ef' : '#5364b8',
    leaf: dark ? '#9ac688' : '#447743',
    paper: dark ? '#695b88' : '#e8cfb4',
    panel: dark ? '#7b84cb' : '#6884c0',
    line: dark ? '#bcb5e8' : '#575386',
  };
}

function mascotEyes(markup, key, motion) {
  if (!motion) return markup;
  const offset = Object.keys(SCENARIOS).indexOf(key) % 5 * .8;
  return markup.replace(/<path(?=[^>]*\bdata-mascot="eyes")[^>]*\/>/g, eyes =>
    `<g data-detail="mascot-blink"><animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;.93;.945;.96;1" calcMode="discrete" dur="6s" begin="-${offset}s" repeatCount="indefinite"/>${eyes}</g>`);
}

// Desktop draws the backdrop across the window, underneath both rails. Use
// separate edge anchors like rainy-window, with room for the default rails.
const DESKTOP_LAYOUT = '<style>@media (max-width: 1099px) { [data-desktop-rooms] { display: none } } @media (max-width: 1219px) { [data-inner-room] { display: none } }</style>';

function artPanel(side, contents, activity, desktop) {
  const left = side === 'left';
  const edge = left ? 'xMinYMax' : 'xMaxYMax';
  if (!desktop) {
    const activityX = left ? 270 : -60;
    return `<svg data-room="${side}" x="${left ? '0' : '62%'}" width="38%" height="100%" viewBox="${left ? 0 : -60} 20 330 1000" preserveAspectRatio="${edge} meet" overflow="hidden">${contents}<g transform="translate(${activityX} 0)">${activity}</g></svg>`;
  }
  // Anchor a one-pixel SVG to each edge so inner offsets use SVG pixels.
  // Its percentage height scales clearance without CSS geometry properties,
  // which do not consistently resize nested SVG viewports.
  const anchor = left ? '0' : '100%';
  const x = left ? 246 : -594;
  const inner = left ? 506 : -650;
  return `<svg data-room="${side}" x="${anchor}" width="1" height="74%" overflow="visible"><svg x="${x}" width="260" height="100%" viewBox="-8 20 280 770" preserveAspectRatio="${edge} meet" overflow="hidden">${contents}</svg><svg data-inner-room="" x="${inner}" width="56" height="100%" viewBox="0 20 60 770" preserveAspectRatio="${edge} meet" overflow="hidden">${activity}</svg></svg>`;
}

function chatMask(appearance) {
  // Either rail can recenter chat over the art. Apply one density to both
  // rooms so the contrast protection never cuts across a piece of furniture.
  const light = 'rgba(0,0,0,.67)';
  const dark = 'rgba(0,0,0,.73)';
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
  const lighting = radial('room-cool','glowcool',.5,.12,.72,.22) + radial('room-rose','glowrose',.5,.57,.69,.15) + radial('room-floor','glowfloor',.5,.77,.65,.22);
  const corner = '<linearGradient id="room-corner"><stop offset="0" stop-color="var(--shade)" stop-opacity=".10"/><stop offset=".30" stop-color="var(--shade)" stop-opacity="0"/><stop offset=".70" stop-color="var(--shade)" stop-opacity="0"/><stop offset="1" stop-color="var(--shade)" stop-opacity=".10"/></linearGradient>';
  const desktop = surface === 'desktop';
  const mask = chatMask(appearance);
  // Native footer bounds are unavailable. Reserve room for multiline drafts and
  // blend the remaining wall into the same color as the opaque host footer.
  const footerFade = '<linearGradient id="composer-blend" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--wallmid)" stop-opacity="0"/><stop offset=".1" stop-color="var(--wallmid)"/><stop offset="1" stop-color="var(--wallmid)"/></linearGradient>';
  const floorEdge = '<linearGradient id="room-floor-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--shade)" stop-opacity=".055"/><stop offset="1" stop-color="var(--shade)" stop-opacity="0"/></linearGradient>';
  const floor = '<rect y="70%" width="100%" height="2%" fill="url(#room-floor-edge)"/>';
  const footer = '<rect y="72%" width="100%" height="28%" fill="url(#composer-blend)"/>';
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="color-scheme:${appearance === 'auto' ? 'light dark' : appearance}" fill="none">${desktop ? DESKTOP_LAYOUT : ''}<defs><linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--walltop)"/><stop offset=".55" stop-color="var(--wallmid)"/><stop offset="1" stop-color="var(--wallbottom)"/></linearGradient>${lighting}${corner}${mask}${floorEdge}${footerFade}</defs><rect width="100%" height="100%" fill="url(#room-wall)"/><rect width="100%" height="100%" fill="url(#room-cool)"/><rect width="100%" height="100%" fill="url(#room-rose)"/><rect width="100%" height="100%" fill="url(#room-floor)"/><rect width="100%" height="100%" fill="url(#room-corner)"/>${floor}${roomDepth(key)}${footer}<g mask="url(#chat-protection)"${desktop ? ' data-desktop-rooms=""' : ''}>${artPanel('left', art.left + leftMotion, sceneActivity(key, 'left', motion), desktop)}${artPanel('right', rightArt + actor + rightMotion, sceneActivity(key, 'right', motion), desktop)}</g></svg>`;
  svg = svg.replace(/var\(--([a-z]+)\)/g, (_match, name) => {
    if (!(name in colors)) throw new Error(`Unknown scene color: ${name}`);
    return appearance === 'auto' ? `light-dark(${light[name]},${dark[name]})` : colors[name];
  });
  if (!motion) svg = svg.replace(/<animate(?:Transform|Motion)?\b[^>]*(?:\/>|>[\s\S]*?<\/animate(?:Transform|Motion)?>)/g, '');
  return svg;
}
