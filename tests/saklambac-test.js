// Run with node --test tests/saklambac-test.js, without installing browser dependencies.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dir = path.resolve(__dirname, '../saklambac');
const read = file => fs.readFileSync(path.join(dir, file), 'utf8');
const html = read('index.html');
const rules = html.match(/<script id="hide-rules">([\s\S]*?)<\/script>/)[1];
const {worlds, children, drawPlaces} = vm.runInNewContext(rules + '\n({worlds, children, drawPlaces})');

test('Each child moves on replay, with three different hiders and a fresh set of spots', () => {
  let seed = 27;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  assert.equal(children.length, 3);
  assert.deepEqual(Array.from(worlds, w => w.goal), [5, 7, 10]);
  worlds.forEach(({objects}, level) => {
    assert.equal(objects.length, 6 + level);
    const coverage = children.map(() => new Set());
    let previous = [];
    for (let round = 0; round < 1000; round++) {
      const places = drawPlaces(objects, previous, random);
      assert.equal(new Set(places).size, children.length);
      assert.ok(places.some(id => !previous.includes(id)));
      places.forEach((id, child) => {
        assert.ok(objects.includes(id));
        assert.notEqual(id, previous[child]);
        coverage[child].add(id);
      });
      previous = places;
    }
    coverage.forEach(visited => assert.equal(visited.size, objects.length));
  });
});

test('Scene art, child portraits, font and all recorded Turkish and English prompts are available', () => {
  const recordings = JSON.parse(html.match(/const clips=(\[.*?\]);/)[1]);
  assert.equal(recordings.length, 16);
  const english = JSON.parse(html.match(/const enClips=(\[.*?\]);/)[1]);
  assert.equal(english.length, 16);
  const required = [
    ...worlds.map(w => w.art + '.webp'), 'kids.webp', 'meadow.webp', 'sand.webp',
    'icon.svg', '../dondurma/baloo.ttf', ...recordings.map(id => '../sayi-treni/audio/kadin/' + id + '.mp3'),
    ...english.map(id => '../sayi-treni/audio/en/' + id + '.mp3')
  ];
  for (const file of required) assert.ok(fs.statSync(path.resolve(dir, file)).size > 0, file);
  assert.equal(JSON.parse(read('manifest.webmanifest')).scope, './');
  assert.equal((read('../index.html').match(/href:'saklambac\/'/g) || []).length, 2);
});
