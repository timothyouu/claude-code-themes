import { createReferenceTexture } from './reference-texture.mjs';

// Each room has its own ornaments and foreground finish. These paths fit a
// 32-unit emblem and a 96-unit panel, so the same window layout works for all.
const finishes = {
  coffee: ['café-counter', 'M6 9h17v12H6zM23 11h4q6 4-4 7M5 25h23', 'M8 10h80v25H8zM40 16h16', 'warm', 'panel'],
  heart: ['flower-stall', 'M16 25 5 14q-2-8 5-8 4 0 6 5 3-5 7-5 7 0 4 8Z', 'M0 24q24-14 48 0t48 0M10 34q14-9 28 0m20 0q14-9 28 0', 'accent', 'leaf'],
  headphones: ['studio-console', 'M8 20v-6a8 8 0 0 1 16 0v6m-18-3h6v9H6zm14 0h6v9h-6z', 'M14 11v25m12-25v25m12-25v25m12-25v25m22-17h12M10 26h8m4-7h8m4 11h8m4-14h8', 'accent', 'cool'],
  skateboard: ['park-coping', 'M4 13q6 6 12 6t12-6M10 22v3m12-3v3', 'M0 15h96M-16 40l28-25M8 40l28-25m-4 25 28-25m-4 25 28-25m-4 25 28-25', 'warm', 'cool'],
  wand: ['spell-workbench', 'M16 3q2 10 12 13-10 3-12 13-3-10-13-13Q13 13 16 3Z', 'M9 34 30 10l21 24Zm42 0 19-24 18 24Z', 'accent', 'warm'],
  lightbulb: ['inventors-bench', 'M11 22v-5q-6-5-4-10 3-7 9-5 13 2 8 12l-4 3v5zm1 4h8', 'M6 15h26v11h28v-9h30M14 25h9m40 7h25m-16-20v11', 'warm', 'cool'],
  magnifier: ['detective-desk', 'M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16Zm7 14 8 9', 'M8 11h80v24H8zM39 17h18v6H39z', 'cool', 'warm'],
  dizzy: ['observatory-dome', 'M16 3v26M3 16h26M7 7l18 18M7 25 25 7', 'M5 23q19-18 43 0t43 0M28 23h1m38 0h1', 'cool', 'accent'],
  book: ['library-shelves', 'M4 9q6-4 12 2 7-6 12-2v15q-6-4-12 2-6-6-12-2zm12 2v15', 'M7 12h8v23H7zm12 3h10v20H19zm14-5h7v25h-7zm11 5h9v20h-9zm13-3h12v23H57zm17 3h10v20H74z', 'warm', 'leaf'],
  bubble: ['greenhouse-tiles', 'M13 8a9 9 0 1 0 0 18 9 9 0 1 0 0-18Zm-2 4-3 3m17-9a3 3 0 1 0 0 6 3 3 0 1 0 0-6Z', 'M0 20h96M24 6v14m48-14v14M0 39h96M12 20v19m48-19v19', 'cool', 'leaf'],
  cape: ['rooftop-parapet', 'M7 6 25 3l3 22-11-5-12 7Z', 'M0 20h96M24 7v13m48-13v13M0 39h96M12 20v19m48-19v19', 'accent', 'cool'],
  kite: ['meadow-fence', 'M16 3 28 13 16 24 5 13Zm0 0v21m0 0q-7 3-1 7', 'M2 29q16-13 29 0m2 0q16-13 29 0m2 0q16-13 29 0M14 38l4-10m36 10 4-10m30 10 4-10', 'leaf', 'warm'],
};

const texture = createReferenceTexture('window-finish');
const surface = texture.dotPaint(4, 'panel');
const motif = texture.dotPaint(2, 'accent');
const patterns = texture.patterns();
const positions = [20, 91, 155, 222, 276, 332, 385];

function hangingDetail(emblem, primary, secondary, side, motion) {
  const wire = texture.dline('M0 12Q160 39 429 13', secondary, 2.25);
  const charms = positions.map((x, index) => {
    const y = index === 0 || index === 6 ? 20 : 26 + index % 3 * 5;
    const fill = index % 3 === 0 ? primary : secondary;
    if (index !== 2 && index !== 4) {
      return `<path d="M${x} 8v${y}m-3 1h6m-3-3v6" stroke="var(--${fill})" stroke-width="2.7" stroke-linecap="round" fill="none"/>`;
    }
    return `<g transform="translate(${x - 10} ${y - 5}) scale(.72)"><g data-window-motion="${side}-${index}">${motion ? `<animateTransform attributeName="transform" type="rotate" values="-8 16 4;8 16 4;-8 16 4" dur="${side === 'left' ? 6.4 + index : 7.8 + index}s" begin="-${index / 2}s" repeatCount="indefinite"/>` : ''}${texture.dline(emblem, fill, 4.3)}</g></g>`;
  }).join('');
  return wire + charms;
}

function practicalLighting(primary) {
  const glow = `<radialGradient id="window-practical"><stop offset="0" stop-color="var(--${primary})" stop-opacity=".66"/><stop offset=".42" stop-color="var(--${primary})" stop-opacity=".28"/><stop offset="1" stop-color="var(--${primary})" stop-opacity="0"/></radialGradient>`;
  return `<g data-window-light="" aria-hidden="true"><defs>${glow}</defs><rect x="6%" y="39%" width="37%" height="39%" fill="url(#window-practical)"/><rect x="57%" y="39%" width="37%" height="39%" fill="url(#window-practical)"/></g>`;
}

function counterDetail(emblem, role, side, motion, ledgeY) {
  const timing = side === 'left' ? '6.8s' : '8.1s';
  const x = side === 'left' ? '30%' : '64%';
  const shimmer = motion ? `<animate attributeName="opacity" values=".35;.86;.35" dur="${timing}" begin="-1.4s" repeatCount="indefinite"/>` : '';
  return `<svg data-foreground-detail="${side}" x="${x}" y="${ledgeY}" width="54" height="36" overflow="visible" viewBox="0 0 54 36"><g transform="translate(12 -29)"><g data-foreground-motion="">${shimmer}${texture.dline(emblem, role, 4)}</g></g>${texture.dline('M3 1H50M12 7H43', role, 3.7)}</svg>`;
}

function outerDetails(emblem, face, primary, secondary, outdoors) {
  const frame = outdoors ? 'M16 58Q62 19 104 54V151H16ZM57 152V253M44 253h29' : 'M17 51q42-44 85 0v126H17ZM28 55q31-28 63 0v110H28z';
  const stand = outdoors ? 'M20 49h80v58H20zM60 107v125m-18 0h36' : 'M24 80q36-66 72 0H24Zm36 0v148m-23 0h46';
  const drawing = `<g data-outer-detail="left"><svg x="2%" y="15%" width="126" height="35%" viewBox="0 0 120 260" preserveAspectRatio="xMinYMin meet">${texture.dline(frame, secondary)}<g transform="translate(37 65) scale(1.4)">${texture.dline(emblem, primary)}</g><g transform="translate(30 113) scale(.64)">${texture.dline(face, secondary, 3.8)}</g></svg></g>`;
  const lamp = `<g data-outer-detail="right"><svg x="88%" y="48%" width="126" height="38%" viewBox="0 0 120 240" preserveAspectRatio="xMinYMax meet">${texture.dline(stand, secondary)}<g transform="translate(44 53)">${texture.dline(emblem, primary, 5)}</g></svg></g>`;
  return `<g data-window-outer="" aria-hidden="true">${drawing}${lamp}</g>`;
}

export function windowScenery(key, motion, desktop, outdoors) {
  const [finish, emblem, face, primary, secondary] = finishes[key];
  // The native title bar and composer are opaque. The motifs belong just
  // inside those surfaces so they stay visible without outlining the footer.
  const canopyY = desktop ? 43 : 0;
  // The unexpanded desktop composer sits a fixed distance above the bottom.
  // Pin the worktop to that same edge, leaving tall drafts free to cover it.
  const ledgeY = desktop ? '-126' : '88%';
  const ledgeHeight = desktop ? '42' : '12%';
  // One stretchable band ties the outer and inner objects together. Charms
  // occupy the end clusters and never cross the middle of the title row.
  const left = hangingDetail(emblem, primary, secondary, 'left', motion);
  const right = hangingDetail(emblem, primary, secondary, 'right', motion);
  const cornice = `<svg data-window-canopy="" y="${canopyY}" width="100%" height="64" viewBox="0 0 1600 64" preserveAspectRatio="none"><path d="M0 9H1600" stroke="var(--depth)" stroke-width="2"/>${left}<g transform="translate(1600 0) scale(-1 1)">${right}</g></svg>`;
  const foreground = `<svg data-window-foreground="${finish}" y="${ledgeY}" width="100%" height="${ledgeHeight}" overflow="hidden"><defs>${patterns}<pattern id="window-face" width=".058" height="1" patternUnits="objectBoundingBox" viewBox="0 0 96 46" preserveAspectRatio="none"><rect x="1" y="4" width="94" height="39" fill="${surface}"/><path d="${face}" fill="${motif}" stroke="var(--${secondary})" stroke-width="1.4" stroke-opacity=".68"/></pattern></defs><rect width="100%" height="100%" fill="var(--wallbottom)" fill-opacity=".62"/><rect width="100%" height="46%" fill="var(--depth)" fill-opacity=".38"/><rect y="46%" width="100%" height="54%" fill="url(#window-face)"/><rect width="100%" height="3" fill="var(--${primary})" fill-opacity=".76"/><rect y="46%" width="100%" height="2" fill="var(--warm)" fill-opacity=".46"/><rect y="95%" width="100%" height="2" fill="var(--${primary})" fill-opacity=".72"/></svg>`;
  const worktop = foreground + counterDetail(emblem, primary, 'left', motion, ledgeY) + counterDetail(emblem, secondary, 'right', motion, ledgeY);
  const framedWorktop = desktop
    ? `<svg data-prompt-anchor="" y="100%" width="100%" height="1" overflow="visible">${worktop}</svg>`
    : worktop;
  return `<g data-window-scenery="">${practicalLighting(primary)}${desktop ? outerDetails(emblem, face, primary, secondary, outdoors) : ''}${cornice}${framedWorktop}</g>`;
}
