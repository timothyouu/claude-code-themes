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
  for (const [width,height] of [[1707,984],[1366,768],[1100,700],[900,500]]) {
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
          return {left, right:left+node.width.baseVal.value, bottom:node.height.baseVal.value};
        }
        const left = panel('left');
        const right = panel('right');
        const hidden = getComputedStyle(svg.querySelector('[data-desktop-rooms]')).display === 'none';
        const bodies = [0, 2.5, 7.5].flatMap(time => {
          svg.setCurrentTime(time);
          return [...svg.querySelectorAll('[data-mascot="body"]')].map(node => node.getBoundingClientRect().toJSON());
        });
        const mask = svg.querySelector('#chat-protection svg rect');
        const stops = [...svg.querySelectorAll('#chat-fade stop')];
        const protectedFrom = innerWidth / 2 + mask.x.baseVal.value;
        const protectedWidth = mask.width.baseVal.value;
        const protectedLane = [
          protectedFrom + stops[1].offset.baseVal * protectedWidth,
          protectedFrom + stops[2].offset.baseVal * protectedWidth,
        ];
        return {left,right,bodies,hidden,protectedLane};
      });
      if (width >= 1020) {
        assert(!room.hidden && room.bodies.length > 0);
        for(const [left,right] of [[0,0],[231,0],[0,319],[231,319]]) {
          const chatCenter = (width + left - right) / 2;
          assert(room.protectedLane[0] <= chatCenter - 384);
          assert(room.protectedLane[1] >= chatCenter + 384);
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
