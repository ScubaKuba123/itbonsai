const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
test('Every public HTML page ships the same primary menu before JavaScript runs', () => {
  const destinations = ['/', '/realizacje', '/faq', '/o-nas', '/kontakt'];
  for (const filename of fs.readdirSync(root).filter(name => name.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(root, filename), 'utf8');
    const header = html.match(/<header id="bonsai-header"[^>]*>([\s\S]*?)<\/header>/)?.[1];
    assert.ok(header, filename);
    const menu = header.match(/<nav id="bonsai-navigation"[^>]*>(.*?)<\/nav>/s)?.[1] || '';
    const links = [...menu.matchAll(/<a href="([^"]+)"([^>]*)>([^<]+)<\/a>/g)];
    assert.deepEqual(links.map(link => link[1]), destinations, filename);
    const labels = filename === 'work.html'
      ? ['Home', 'Work', 'FAQ', 'Studio', 'Contact']
      : ['Start', 'Portfolio', 'FAQ', 'Studio', 'Kontakt'];
    assert.deepEqual(links.map(link => link[3]), labels, filename);
    const active = links.filter(link => link[2].includes('aria-current="page"'));
    const route = filename === 'index.html' ? '/' : '/' + path.basename(filename, '.html');
    assert.deepEqual(active.map(link => link[1]), destinations.includes(route) ? [route] : [], filename);
    assert.match(header, /class="bonsai-brand" href="\/"/, filename);
    assert.match(header, /class="bonsai-menu"[^>]*aria-controls="bonsai-navigation"/, filename);
  }
});

test('Home links two project teasers to the full gallery and services to its own section', () => {
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const gallery = fs.readFileSync(path.join(root, 'realizacje.html'), 'utf8');
  const teasers = [...home.matchAll(/class="latest-project" href="\/realizacje#([^"]+)"/g)];
  assert.equal(teasers.length, 2);
  assert.equal(new Set(teasers.map(match => match[1])).size, 2);
  for (const [, id] of teasers) {
    assert.ok(gallery.includes(`class="gallery-project" id="${id}"`), id);
  }
  assert.match(home, /href="#services"/);
  assert.match(home, /<section[^>]* id="services"/);
});
