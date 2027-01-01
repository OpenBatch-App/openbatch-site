import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { links } = createRequire(import.meta.url)('../share-kit/share.js');
const item = { url: 'https://openbatch.app/map/#a&b', title: 'Lime & ash: 50% “less”?', text: 'One line.' }, to = links(item);

test('every way to share carries the whole address, with its & and # kept', () => {
  for (const k of ['linkedin', 'facebook']) assert.equal(new URL(to[k]).searchParams.get(k === 'linkedin' ? 'url' : 'u'), item.url);
  assert.equal(new URL(to.teams).searchParams.get('href'), item.url);
  assert.equal(new URL(to.x).searchParams.get('url'), item.url);
  for (const k of ['whatsapp', 'text', 'email']) assert.ok(decodeURIComponent(to[k]).includes(item.url), k);
});
test('the email has the title as its subject, and the title, summary and link as its message', () => {
  const q = new URLSearchParams(to.email.split('?')[1]);
  assert.equal(q.get('subject'), item.title);
  assert.equal(q.get('body'), `${item.title}\r\n\r\nOne line.\r\n\r\n${item.url}`);
});
