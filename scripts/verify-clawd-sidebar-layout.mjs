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
  for (const [width,height] of [[1707,984],[1366,768],[1220,700],[1219,700],[1100,700],[1050,600]]) {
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
          const left = anchor.x.baseVal.value + node.x.baseVal.value;
          const inner = anchor.querySelector('[data-inner-room]');
          const activity = inner.querySelector('[data-activity]');
          const innerLeft = anchor.x.baseVal.value + inner.x.baseVal.value;
          return {left, right:left+node.width.baseVal.value, bottom:node.height.baseVal.value,
            innerLeft, innerRight:innerLeft+inner.width.baseVal.value, innerVisible:getComputedStyle(inner).display !== 'none',
            activity:activity.getBoundingClientRect().toJSON(), name:activity.dataset.activity};
        }
        const left = panel('left');
        const right = panel('right');
        const hidden = getComputedStyle(svg.querySelector('[data-desktop-rooms]')).display === 'none';
        const bodies = [0, 2.5, 7.5].flatMap(time => {
          svg.setCurrentTime(time);
          return [...svg.querySelectorAll('[data-mascot="body"]')].map(node => node.getBoundingClientRect().toJSON());
        });
        const animatedDetails = [...svg.querySelectorAll('[data-activity] > g')];
        const poses = [0, 1.1].map(time => {
          return animatedDetails.map(detail => {
            detail.ownerSVGElement.pauseAnimations();
            detail.ownerSVGElement.setCurrentTime(time);
            const matrix = detail.getCTM();
            const transform = matrix ? [matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f].join(',') : '';
            return { transform, opacity: getComputedStyle(detail).opacity };
          });
        });
        svg.setCurrentTime(0);
        const activityMoves = poses[0].every((start, index) =>
          start.transform !== poses[1][index].transform || start.opacity !== poses[1][index].opacity);
        const shield = svg.querySelector('#chat-protection rect:last-child');
        const glowCenters = [...svg.querySelectorAll('defs > radialGradient')].map(glow => glow.cx.baseVal.value);
        return {left,right,bodies,hidden,activityMoves,shieldWidth:shield.width.baseVal.value,glowCenters};
      });
      if (width >= 1100) {
        assert(!room.hidden && room.bodies.length > 0);
        assert.equal(room.shieldWidth, width);
        assert(room.glowCenters.every(center => center === 0.5));
        assert(room.left.right <= room.right.left);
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
            assert(box.left > left && box.right < width-right && box.bottom <= height*.74+1, JSON.stringify({scene,width,left,right,box}));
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
