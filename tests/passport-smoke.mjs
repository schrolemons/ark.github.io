import assert from 'node:assert/strict';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({channel:'msedge',headless:true});
const base = process.env.TEST_URL || 'http://127.0.0.1:4321/';
const page = await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
const errors = [];
page.on('pageerror',e=>errors.push(e.message));
await page.route('https://player.bilibili.com/**',r=>r.fulfill({contentType:'text/html',body:'<p>Test player</p>'}));
try {
  await page.goto(base);
  await page.locator('#identity-name').fill('1');
  await page.locator('.identity-primary').click();
  await page.locator('.boot-screen').waitFor({state:'hidden'});
  const trigger = page.getByRole('button',{name:'打开个人通行证'});
  const checkSingleLine = async () => {
    const nickname = page.locator('.site-brand .passport-nickname');
    assert.ok(await nickname.evaluate(el => {
      const [left, right] = [...el.children].map(item => item.getBoundingClientRect());
      return left.right < right.left && left.bottom > right.top && right.bottom > left.top
        && (getComputedStyle(el,'::before').content === 'none') === (el.dataset.special === 'true')
        && el.lastElementChild.scrollWidth <= el.lastElementChild.clientWidth + 1;
    }));
  };
  const pass = page.getByRole('dialog',{name:'个人通行证'});
  const show = async () => {
    await trigger.click();
    await pass.waitFor();
    await page.locator('.passport-emblem').evaluate(el=>el.decode());
    await page.evaluate(()=>document.fonts.ready);
  };
  for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(300);
    assert.equal(await trigger.innerText(),'');
    assert.equal(await page.locator('.passport-nickname > span').innerText(),'同行者');
    assert.equal(await page.locator('.site-brand strong').innerText(),'1');
    await checkSingleLine();
    await page.screenshot({path:'.screens/header-name-'+width+'.png'});
    await show();
    assert.equal(await pass.locator('.passport-name').textContent(),'1');
    assert.equal(await pass.locator('.passport-links a').count(),2);
    assert.ok(await pass.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.screenshot({path:'.screens/passport-'+width+'.png'});
    await page.keyboard.press('Escape');
    await pass.waitFor({state:'hidden'});
    assert.equal(await trigger.evaluate(el=>el===document.activeElement),true);
    console.log('PASS',width);
  }
  await page.setViewportSize({width:1440,height:900});
  const brand = page.locator('.site-brand .passport-nickname');
  for (const name of ['222','墨薛']) {
    await brand.click();
    await pass.getByRole('button',{name:'切换身份'}).click();
    await page.locator('#identity-name').fill(name);
    if (name === '222') await page.locator('.identity-primary').click();
    else await page.locator('#identity-name').press('Enter');
    await page.locator('#identity-name').waitFor({state:'hidden'});
    assert.equal(await brand.locator('strong').textContent(),name);
    assert.equal(await brand.getAttribute('title'),null);
    assert.ok(await brand.evaluate(el=>el===document.activeElement && getComputedStyle(el).outlineStyle==='none'));
  }
  assert.ok(await brand.locator('strong').evaluate(el=>getComputedStyle(el).boxShadow!=='none'));
  await page.keyboard.press('Enter');
  await pass.waitFor();
  assert.equal(await pass.locator('.passport-name strong').textContent(),'墨薛');
  await page.keyboard.press('Escape');
  await pass.waitFor({state:'hidden'});
  console.log('PASS nickname switch 222 → 墨薛, keyboard focus and pass');
  await page.setViewportSize({width:320,height:740});
  const cases = [
    ['墨薛','MO SAE','mosae'], ['瑞','RUI','ruifox'], ['璃风','LI FENG','lifeng'], ['樊昕','FAN XIN','fanxin'],
    ['星河旅人'.repeat(20),null,null],
  ];
  for(const [name,english,id] of cases) {
    for (const input of english ? [name,english.toLowerCase()] : [name]) {
    await show();
    await pass.getByRole('button',{name:'切换身份'}).click();
    await page.locator('#identity-name').fill(input);
    await page.locator('.identity-primary').click();
    const nickname = page.locator('.site-brand .passport-nickname');
    await nickname.waitFor();
    assert.equal(await nickname.locator('strong').textContent(),name);
    const fits = await nickname.evaluate(el=>el.getBoundingClientRect().right <= document.querySelector('.header-tools').getBoundingClientRect().left);
    assert.ok(fits);
    if (english) {
      assert.equal(await nickname.locator('span').count(),0);
      await checkSingleLine();
    }
    await nickname.click();
    await pass.waitFor();
    await pass.locator('.passport-emblem').evaluate(el=>el.decode());
    assert.equal(await pass.locator('.passport-name strong').textContent(),name);
    assert.ok(await pass.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    if (id) {
      assert.equal(await pass.locator('.passport-name small').textContent(),english);
      assert.equal(await nickname.locator('small').textContent(),english);
      assert.equal(await pass.locator('.passport-emblem').getAttribute('src'),'/images/02-operator/'+id+'.png');
      assert.equal(await pass.locator('.passport-code').count(),name==='墨薛'?1:0);
    } else {
      assert.equal(await pass.locator('.passport-emblem').getAttribute('src'),'/images/passport.png');
      assert.ok(await nickname.locator('strong').evaluate(el=>el.scrollWidth>el.clientWidth && el.clientWidth>10));
    }
    await page.screenshot({path:'.screens/credential-'+(id||'long')+'.png'});
    console.log('PASS',input.slice(0,12),id);
    if(name==='墨薛') {
      assert.equal(await pass.locator('.passport-code').innerText(),'009');
      await page.screenshot({path:'.screens/passport-special.png'});
    }
    await pass.getByRole('button',{name:/播放SCHNIE/}).click();
    await pass.locator('iframe').waitFor();
    await pass.getByRole('button',{name:'关闭个人通行证'}).click();
    await pass.waitFor({state:'hidden'});
    assert.equal(await page.locator('.passport-video iframe').count(),0);
    }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS special and long nickname, switch, player mount/unmount');
} finally { await browser.close(); }
