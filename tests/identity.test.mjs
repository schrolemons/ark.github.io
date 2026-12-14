import test from 'node:test';
import assert from 'node:assert/strict';
import { createIdentity, parseIdentity, specialIdentity } from '../src/utils/identity.ts';

test('first visit and corrupt storage require a choice', () => {
  for (const value of [null, '', '{', '{}', '{"version":1,"kind":"member","name":"  "}', '{"version":2,"kind":"guest"}']) {
    assert.equal(parseIdentity(value), null);
  }
});
test('guest and ordinary names survive storage round trips', () => {
  for (const input of [null, '  风旅人  ', '昵称'.repeat(40), '<script>alert(1)</script>']) {
    const identity = createIdentity(input);
    assert.deepEqual(parseIdentity(JSON.stringify(identity)), identity);
  }
  assert.equal(createIdentity('  '), null);
  assert.equal(createIdentity('  风旅人  ').name, '风旅人');
});
test('special aliases match exactly, case insensitively, with bilingual display', () => {
  for (const name of ['Mosae', 'MOSAE', '墨薛', '  Mosae  ']) {
    assert.deepEqual(specialIdentity(name), { name: '墨薛', english: 'MO SAE', code: '009', signature: '大尾巴狼' });
  }
  assert.equal(specialIdentity('Mosae123'), undefined);
  assert.equal(specialIdentity('游客'), undefined);
});

test('all four profiles accept displayed names, aliases and case variants without partial matches', () => {
  for (const [name, english, alias] of [['墨薛','MO SAE','Mosae'],['瑞','RUI','Ruifox'],['璃风','LI FENG','Lifeng'],['樊昕','FAN XIN','Fanxin']]) {
    for (const input of [name,english,english.replace(' ','  '),alias,alias.toLowerCase(),'  '+alias.toUpperCase()+' ']) {
      const profile = specialIdentity(input);
      assert.equal(profile.name,name);
      assert.equal(profile.english,english);
      assert.ok(profile.signature);
      assert.equal(profile.code,name==='墨薛' ? '009' : undefined);
      assert.equal(specialIdentity(input+'1'),undefined);
    }
  }
});
