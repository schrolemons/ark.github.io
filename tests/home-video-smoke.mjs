import assert from 'node:assert/strict';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({channel:'msedge', headless:true});
const base = process.env.TEST_URL || 'http://127.0.0.1:4321/';
const errors = [];
const open = async (width, height, reducedMotion = 'no-preference') => {
  const page = await browser.newPage({viewport:{width,height}, reducedMotion});
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => localStorage.setItem('schnie.identity.v1','{"version":1,"kind":"guest"}'));
  await page.goto(base);
  await page.locator('.home-playback').waitFor();
  return page;
};
const expectPlayback = async (page, width) => page.waitForFunction(width => {
  const video = document.querySelector('.home-view video');
  return video.videoWidth === width && !video.paused && video.currentTime > 0;
}, width);
try {
  const page = await open(1440,900);
  await expectPlayback(page,2560);
  const video = page.locator('.home-view video');
  assert.equal(await video.evaluate(el => el.clientHeight),900);
  await page.getByRole('button',{name:'暂停背景视频'}).click();
  await page.waitForFunction(()=>document.querySelector('video').paused);
  await page.getByRole('button',{name:'播放背景视频'}).click();
  await expectPlayback(page,2560);
  const sound = page.getByRole('button',{name:'背景音乐'});
  await sound.press('Space');
  await page.waitForFunction(()=>!document.querySelector('audio').paused);
  await sound.press('Enter');
  await page.waitForFunction(()=>document.querySelector('audio').paused);
  await page.locator('.scroll-tip').click();
  await page.waitForURL('**/#information');
  await page.waitForFunction(()=>document.querySelector('video').paused);
  await page.close();
  console.log('PASS desktop crop, playback, keyboard audio, scroll link and auto-pause');

  const mobile = await open(390,844,'reduce');
  await mobile.waitForTimeout(1800);
  assert.equal(await mobile.locator('.home-view video').evaluate(el=>el.currentSrc),'');
  await mobile.getByRole('button',{name:'播放背景视频'}).click();
  await expectPlayback(mobile,1600);
  assert.ok(await mobile.locator('.home-view video').evaluate(el=>el.currentSrc.endsWith('/hero-mobile.mp4')));
  await mobile.setViewportSize({width:1440,height:900});
  await expectPlayback(mobile,1600);
  await mobile.close();
  console.log('PASS mobile reduced motion and opt-in playback');

  const fallback = await open(390,844,'reduce');
  await fallback.route('**/hero-mobile.mp4', route => route.abort());
  await fallback.getByRole('button',{name:'播放背景视频'}).click();
  await expectPlayback(fallback,2560);
  await fallback.close();
  console.log('PASS mobile video fallback');

  const large = await open(2560,1440);
  await expectPlayback(large,3840);
  await large.close();
  assert.deepEqual(errors,[]);
  console.log('PASS original 3840px source on large desktop');
} finally { await browser.close(); }
