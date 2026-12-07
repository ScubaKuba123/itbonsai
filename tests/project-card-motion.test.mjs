import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const projects = JSON.parse(read('projects.json')).filter(project => project.gallery);

test('every project card serves a genuine looping WebP with a still for reduced motion', () => {
  const portfolio = read('realizacje.html').toString();
  const home = read('index.html').toString();
  for (const project of projects) {
    const {animation, poster} = project.gallery;
    const small = animation.replace(/\.webp$/, '-400.webp');
    for (const path of [small, animation]) {
      const file = read(path);
      assert.equal(file.toString('ascii', 8, 12), 'WEBP', path);
      let frames = 0;
      let loops;
      for (let offset = 12; offset + 8 <= file.length;) {
        const chunk = file.toString('ascii', offset, offset + 4);
        const size = file.readUInt32LE(offset + 4);
        if (chunk === 'ANIM') loops = file.readUInt16LE(offset + 12);
        if (chunk === 'ANMF') frames++;
        offset += 8 + size + size % 2;
      }
      assert.equal(loops, 0, path + ' should loop');
      assert.ok(frames > 1, path + ' must contain multiple frames');
    }
    const surfaces = [portfolio];
    if (home.includes('class="latest-project" href="/realizacje#' + project.slug + '"')) surfaces.push(home);
    for (const html of surfaces) {
      const picture = [...html.matchAll(/<picture>([\s\S]*?)<\/picture>/g)]
        .map(match => match[1]).find(markup => markup.includes(animation + ' 640w'));
      assert.ok(picture?.includes(small + ' 400w'), project.slug);
      assert.ok(picture.includes('media="(prefers-reduced-motion: no-preference)"'), project.slug);
      assert.ok(picture.includes(poster + '"'), project.slug);
    }
  }
});
