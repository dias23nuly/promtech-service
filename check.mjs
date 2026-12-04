
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2] || 'dist';
const basePath = process.env.SITE_BASE_PATH || '';
const read = name => JSON.parse(readFileSync('data/'+name+'.json','utf8'));
const models = read('models');
const specs = read('specifications');
const sources = read('sources');
const categories = read('categories');
const media = read('media');
const brands = read('brands');
const walk = dir => readdirSync(dir,{withFileTypes:true}).flatMap(entry => entry.isDirectory() ? walk(join(dir,entry.name)) : [join(dir,entry.name)]);
const pages = walk(root).filter(file=>file.endsWith('.html'));
assert.ok(pages.length > 1);
let references = 0;
for (const file of pages) {
  const html = readFileSync(file,'utf8');
  assert.equal([...html.matchAll(/<h1>/g)].length,1,file);
  assert.match(html,/lang="ru"/);
  for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const url = new URL(match[1],'http://localhost');
    assert.ok(url.pathname.startsWith(basePath + '/'));
    const path = url.pathname.slice(basePath.length);
    const filePath = join(root,path.endsWith('/') ? path+'index.html' : path);
    assert.ok(existsSync(filePath) && statSync(filePath).size > 0,`${file} → ${url.pathname}`);
    references++;
  }
}
assert.equal(new Set(models.map(m=>m.id)).size,models.length);
for (const model of models) {
  assert.ok(brands[model.brand] && categories[model.category]);
  assert.ok(specs[model.id].length && new URL(sources[model.id]).protocol === 'https:');
  if (model.image) assert.ok(media[model.image],model.image);
  const html = readFileSync(join(root,'catalog',model.id,'index.html'),'utf8');
  assert.ok(html.includes('/request/?model='+model.id));
}
for (const category of Object.keys(categories)) {
  assert.ok(models.some(m=>m.category===category),category);
}
for (const file of Object.keys(media)) {
  assert.equal(new URL(media[file]).protocol,'https:');
  const bytes=readFileSync(join(root,'media',file));
  if (file.endsWith('.png')) assert.equal(bytes.subarray(-8,-4).toString(),'IEND',file);
  if (file.endsWith('.jpg')) assert.equal(bytes.subarray(-2).toString('hex'),'ffd9',file);
  if (file.endsWith('.svg')) assert.match(bytes.toString(),/<svg\b/);
}
console.log(`${pages.length} страниц, ${models.length} моделей, ${references} внутренних ссылок и ресурсов, ${Object.keys(media).length} медиафайлов.`);


