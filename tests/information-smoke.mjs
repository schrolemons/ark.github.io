import assert from 'node:assert/strict';

const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({channel: 'msedge', headless: true});
const base = process.env.TEST_URL || 'http://127.0.0.1:4321/';
try {
  const page = await browser.newPage({reducedMotion: 'reduce'});
  await page.addInitScript(() => localStorage.setItem('schnie.identity.v1', '{"version":1,"kind":"guest"}'));
  for (const [width, height] of [[1440, 900], [320, 568], [390, 844], [844, 390]]) {
    await page.setViewportSize({width, height});
    await page.goto(base + '#information/world_view?slide=Help_Documentation');
    await page.locator('.information-tags button').first().waitFor();
    await page.waitForFunction(() => {
      const swiper = document.querySelector('.information-swiper .swiper')?.swiper;
      return swiper && !swiper.autoplay.running && swiper.activeIndex === 0;
    });
    const caption = page.locator('.information-summary');
    const previous = caption.getByRole('button', {name: '上一张情报图'});
    const next = caption.getByRole('button', {name: '下一张情报图'});
    await previous.click();
    await page.waitForURL('**/#information/world_view?slide=Character_Appears');
    await caption.getByText('角色诞生', {exact: true}).waitFor();
    await next.press('Enter');
    await page.waitForURL('**/#information/world_view?slide=Help_Documentation');
    await next.press('Space');
    await page.waitForURL('**/#information/world_view?slide=The_Ninth_World');
    const images = page.locator('.information-swiper img');
    assert.equal(await images.count(), 3);
    await images.evaluateAll(nodes => Promise.all(nodes.map(img => img.decode())));
    const events = page.getByRole('button', {name: '事件', exact: true});
    await events.press('Enter');
    await page.waitForURL('**/#information/events?slide=The_Ninth_World');
    await page.locator('.information-tags button[aria-pressed="true"]').filter({hasText: '事件'}).waitFor();
    assert.equal(await page.locator('.information-swiper a[tabindex="0"]').getAttribute('href'), '/world/');
    assert.equal(await page.locator('.information-image-title').first().isVisible(), width > 1024);
    assert.ok(await caption.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    console.log('PASS information controls, wraparound, keyboard, category and image layout', width);
  }
} finally {
  await browser.close();
}
