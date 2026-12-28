const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = name => fs.readFileSync(require('node:path').join(__dirname, '..', name), 'utf8');

test('family worship is reachable and cached for offline reading', () => {
  const home = read('index.html');
  for (const panel of ['today', 'kidase', 'more', 'worship']) {
    const area = home.split('id="panel-' + panel + '"')[1].split('id="panel-')[0];
    assert.match(area, /href="\.\/family-worship\.html"/);
  }
  assert.match(read('sw.js'), /cache\.addAll\(\[.*family-worship\.html/);
  const page = read('family-worship.html');
  assert.doesNotMatch(page, /<script src|<link rel="stylesheet"/);
  new (require('node:vm').Script)(page.split('<script>')[1].split('</script>')[0]);
});
