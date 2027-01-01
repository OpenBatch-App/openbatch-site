import { test } from 'node:test';
import assert from 'node:assert/strict';
import t from './type-sizes.js';

test('a new pixel size is caught, and the fix passes', () => {
  const css = '.x{font-size:17px}';
  assert.equal(t.check('src/css/site.css', css).length, 1);
  assert.deepEqual(t.check('src/css/site.css', t.convert(css)), []);
});
test('drawing lettering and the largest titles keep their sizes', () => {
  assert.deepEqual(t.check('src/css/site.css', '.x{font-size:10px}.y{font-size:clamp(44px,5vw,72px)}'), []);
});
test('the apps must use their steps, unless a line says why not', () => {
  assert.equal(t.check('map/index.html', '.x{font-size:17px}').length, 1);
  assert.equal(t.check('platform/app.js', 'style=${{fontSize:14}}').length, 1);
  assert.deepEqual(t.check('platform/index.html', '.x{font-size:var(--t-ui)}'), []);
  assert.deepEqual(t.check('map/index.html', '.x{font-size:13px} /* own size: fits a narrow bar */'), []);
});
test('another font, or a page switched off the scale, is caught', () => {
  assert.equal(t.check('src/css/site.css', '.x{font-family:"Open Sans",sans-serif}').length, 1);
  assert.equal(t.check('src/pages/x.html', 'type: ""').length, 1);
});
test('the site is on the scale', () => assert.deepEqual(t.checkAll(), []));
