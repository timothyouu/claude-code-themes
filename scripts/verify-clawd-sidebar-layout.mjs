import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { buildScene, SCENARIOS } from '../themes/clawd-scenarios/hooks/scene.mjs';

const playwrightPath = process.argv[2];
if (!playwrightPath) throw new Error('Pass the absolute path to an existing Playwright installation.');
const { chromium } = createRequire(import.meta.url)(playwrightPath);
const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage();
  let total = 0;
  for (const [width,height] of [[1920,1080],[1707,984],[1400,780],[1399,780],[1366,768],[1220,700],[1219,700],[1100,700],[1099,650],[1000,650],[999,600]]) {
    await page.setViewportSize({width,height});
    for(const scene of Object.keys(SCENARIOS)) for(const mode of ['light','dark']) {
      await page.setContent('<body style="margin:0;height:100vh">'+buildScene(scene,mode,true));
      const room = await page.evaluate(() => {
        const svg = document.querySelector('body > svg');
        svg.pauseAnimations();
        svg.setCurrentTime(0);
        function panel(side) {
          const anchor = svg.querySelector('[data-room="' + side + '"]');
          const node = anchor.querySelector('svg');
          const matrix = anchor.querySelector('[data-room-scale]').getCTM();
          const left = matrix.e + node.x.baseVal.value * matrix.a;
          const inner = anchor.querySelector('[data-inner-room]');
          const activity = inner.querySelector('[data-activity]');
          const innerLeft = matrix.e + inner.x.baseVal.value * matrix.a;
          return {left, right:left+node.width.baseVal.value*matrix.a, bottom:matrix.f+node.height.baseVal.value*matrix.d,
            innerLeft, innerRight:innerLeft+inner.width.baseVal.value*matrix.a, innerVisible:getComputedStyle(inner).display !== 'none',
            activity:activity.getBoundingClientRect().toJSON(), name:activity.dataset.activity};
        }
        const left = panel('left');
        const right = panel('right');
        const hidden = getComputedStyle(svg.querySelector('[data-desktop-rooms]')).display === 'none';
        const mascots = [...svg.querySelectorAll('[data-mascot="body"]')];
        const bodies = [0, 2.5, 7.5].flatMap(time => mascots.map(node => {
          node.ownerSVGElement.pauseAnimations();
          node.ownerSVGElement.setCurrentTime(time);
          return node.getBoundingClientRect().toJSON();
        }));
        function movesAtSampleTimes(details) {
          const poses = [0, 1.1].map(time => Array.from(details, detail => {
            detail.ownerSVGElement.pauseAnimations();
            detail.ownerSVGElement.setCurrentTime(time);
            const matrix = detail.getCTM();
            const transform = matrix ? [matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f].join(',') : '';
            return { transform, opacity: getComputedStyle(detail).opacity };
          }));
          return poses[0].every((start, index) =>
            start.transform !== poses[1][index].transform || start.opacity !== poses[1][index].opacity);
        }
        const activityMoves = movesAtSampleTimes(svg.querySelectorAll('[data-activity] > g'));
        const frameMoves = movesAtSampleTimes(svg.querySelectorAll('[data-window-motion], [data-foreground-motion]'));
        const canopy = svg.querySelector('[data-window-canopy]');
        const foreground = svg.querySelector('[data-window-foreground]');
        const coversWindow = canopy.width.baseVal.value === innerWidth && foreground.width.baseVal.value === innerWidth;
        const bottomAnchor = foreground.ownerSVGElement;
        const worktopClearance = innerHeight - bottomAnchor.y.baseVal.value - foreground.y.baseVal.value - foreground.height.baseVal.value;
        const shield = svg.querySelector('#chat-protection rect:last-child');
        const glowCenters = [...svg.querySelectorAll(':scope > defs > radialGradient')].map(glow => glow.cx.baseVal.value);
        return {left,right,bodies,hidden,activityMoves,frameMoves,coversWindow,worktopClearance,shieldWidth:shield.width.baseVal.value,glowCenters};
      });
      assert.equal(room.worktopClearance, 84, 'worktop must meet the unexpanded composer across window heights');
      assert(room.coversWindow && room.frameMoves, `${scene}/${mode}: trim and foreground must span the window and visibly animate`);
      if (width >= 1000) {
        assert(!room.hidden && room.bodies.length > 0);
        const expectedWidth = width >= 1400 ? 300 : width >= 1100 ? 260 : 195;
        assert.equal(Math.round(room.left.right - room.left.left), expectedWidth);
        assert.equal(Math.round(room.right.right - room.right.left), expectedWidth);
        assert.equal(room.shieldWidth, width);
        assert(room.glowCenters.every(center => center === 0.5));
        assert(room.left.right <= room.right.left + 0.01, JSON.stringify({scene,width,room}));
        for (const box of [room.left,room.right]) {
          assert.equal(box.innerVisible, width >= 1220);
          if (box.innerVisible) {
            assert(box.activity.width >= 23 && box.activity.left >= box.innerLeft - 1 && box.activity.right <= box.innerRight + 1, JSON.stringify({scene,width,box}));
            assert(box.activity.bottom <= box.bottom);
          }
        }
        if (width >= 1220) {
          assert(room.left.innerRight <= room.right.innerLeft);
          assert(room.activityMoves, `${scene}/${mode}: both secondary details must change pose`);
        }
        for(const [left,right] of [[0,0],[231,0],[0,319],[231,319]]) {
          for(const box of [room.left,room.right]) {
            assert(box.left > left && box.right < width-right && box.bottom <= 43 + height*.77 + 1, JSON.stringify({scene,width,left,right,box}));
          }
          for(const box of room.bodies) {
            const subjectPanel = box.left < room.right.left ? room.left : room.right;
            assert(box.left >= subjectPanel.left-1 && box.right <= subjectPanel.right+1 && box.bottom <= subjectPanel.bottom+1, JSON.stringify({scene,width,box,panel:room.right}));
          }
          total++;
        }
      } else {
        assert(room.hidden);
      }
    }
  }
  await page.setViewportSize({width:1440,height:950});
  await page.goto(new URL('../assets/clawd-scenarios/preview.html', import.meta.url).href);
  const instance = await page.locator('#art > svg').elementHandle();
  await page.locator('#chat').click();
  assert(!(await page.locator('#conversation').isVisible()));
  assert(await instance.evaluate(node=>node.isConnected));
  await page.locator('#motion').click();
  assert(!(await instance.evaluate(node=>node.isConnected)));
  console.log('PASS: '+total+' simulated desktop rail cases, compact fallback, gallery artwork survives chat toggle.');
} finally {
  await browser.close();
}
