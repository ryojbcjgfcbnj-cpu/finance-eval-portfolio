'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const data = require('./data.js');
const core = require('./core.js');
const ids = new Set(data.records.map(r => r.id));
const sources = new Set(data.sources.map(s => s.id));
assert.equal(ids.size, data.records.length);
for (const r of data.records) {
  assert(core.kinds.includes(r.kind));
  assert(data.layers.some(l => l.id === r.layer));
  assert(r.name && r.summary && r.sources.length);
  r.sources.forEach(id => assert(sources.has(id), `Missing source ${id}`));
  r.related.forEach(id => assert(ids.has(id), `Missing relation ${id}`));
}
data.sources.forEach(s => assert(core.safeURL(s.url)));
assert(core.search(data.records, { query: 'hbm' }).some(r => r.id === 'hbm'));
assert.equal(core.search(data.records, { query: 'zzzz-unknown' }).length, 0);
assert(core.search(data.records, { kind: 'company', layer: 'energy' }).every(r => r.kind === 'company' && r.layer === 'energy'));
assert.equal(core.search(data.records, { savedOnly: true, bookmarks: ['nvidia'] })[0].id, 'nvidia');
assert.equal(core.safeURL('javascript:alert(1)'), null);
const workspace = core.validateWorkspace({ ...core.emptyWorkspace(), notes: { nvidia: '<script>text only</script>' }, bookmarks: ['nvidia'] }, data);
assert.equal(workspace.notes.nvidia, '<script>text only</script>');
assert.deepEqual(core.validateWorkspace(JSON.parse(JSON.stringify(workspace)), data), workspace);
assert.throws(() => core.validateWorkspace({ ...workspace, bookmarks: ['unknown'] }, data));
assert.throws(() => core.validateWorkspace({ ...workspace, notes: { '__unknown__': 'x' } }, data));
const custom = { id: 'custom-test', kind: 'concept', layer: 'compute', name: 'Custom', summary: 'Body', sourceURL: 'https://example.com' };
assert.equal(core.validateWorkspace({ ...workspace, custom: [custom] }, data).custom.length, 1);
assert.throws(() => core.validateWorkspace({ ...workspace, custom: [custom, custom] }, data));
assert.throws(() => core.validateWorkspace({ ...workspace, custom: [{ ...custom, sourceURL: 'data:text/html,test' }] }, data));
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"#]+\.(?:js|css))"/g)) assert(fs.existsSync(path.join(__dirname, match[1])));
for (const filename of ['index.html', 'app.js', 'data.js', 'styles.css', 'scene.js']) {
  const content = fs.readFileSync(path.join(__dirname, filename), 'utf8');
  assert(!/加入会员|会员价格|599\/年|membership|checkout|subscribe/i.test(content));
}
console.log(`Verified ${data.records.length} records, ${data.sources.length} sources, links, search, workspace round-trip and invalid imports.`);
