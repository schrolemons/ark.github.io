import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync('src/pages/_views/05-More.tsx', 'utf8');
const footer = fs.readFileSync('src/pages/_views/components/Footer.tsx', 'utf8');
const information = fs.readFileSync('src/pages/_views/01-Information.tsx', 'utf8');

test('More reuses section totals and shows current project, navigation and site data', () => {
  assert.match(source, /OPERATOR\.data\.length/);
  assert.match(source, /WORLD\??\.items\.length/);
  assert.match(source, /useStore\(informationCount\)/);
  assert.match(information, /informationCount.set\(data.reduce/);
  assert.match(information, /group.totalCount/);
  assert.match(source, /links\.length/);
  assert.match(source, /config\.navbar\.items\.length/);
  assert.match(source, /method: 'HEAD'/);
  assert.match(source, /dataset\.builtAt/);
  assert.doesNotMatch(source, /2026\.09|breaking-news\.json/);
});

test('More preserves three deep links and external destinations', () => {
  for (const slug of ['repository', 'documentation', 'author_profile']) {
    assert.ok(source.includes('slug: "' + slug + '"'));
  }
  assert.ok(source.includes('navigateRoute("more", [item.slug])'));
  assert.ok(source.includes('href={item.url} target="_blank" rel="noreferrer"'));
  assert.ok(source.includes('href="#index" target="_self"'));
});

test('Footer keeps community, monitor, template license and Astro links', () => {
  for (const destination of ['qun.qq.com', 'monitor.sch-nie.com', 'astro-arknights/blob/main/LICENSE', 'docs.astro.build']) {
    assert.ok(footer.includes(destination));
  }
});
