
import { readFileSync, mkdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

const read = name => JSON.parse(readFileSync('data/' + name + '.json', 'utf8'));
const brands = read('brands');
const categories = read('categories');
const models = read('models');
const sources = read('sources');
const specs = read('specifications');
const services = read('services');
const media = read('media');
const out = process.argv[2] || 'dist';
const basePath = process.env.SITE_BASE_PATH || '';
if (basePath && !/^\/[a-zA-Z0-9._-]+$/.test(basePath)) throw new Error('Invalid SITE_BASE_PATH');
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const link = (url, label, cls = '') => `<a class="${cls}" href="${esc(url)}">${esc(label)}</a>`;
const button = (url, label) => link(url, label, 'button');
const modelUrl = m => '/catalog/' + m.id + '/';
const categoryUrl = id => '/catalog/category/' + id + '/';
const brandUrl = id => '/catalog/brand/' + id + '/';
const order = query => '/request/' + (query ? '?' + query : '');
const name = m => brands[m.brand][0] + ' ' + m.name;
const asset = (file, alt, eager = false) => file && media[file] && existsSync('media/' + file)
  ? `<img src="/media/${esc(file)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
  : '';
const image = (m, eager) => asset(m.image, name(m), eager) || '<p class="no-photo">Фотография для этой карточки пока недоступна</p>';
const section = (label, title, content, cls = '') => `<section class="section ${cls}"><div class="wrap"><p class="eyebrow">${label}</p><h1>${esc(title)}</h1>${content}</div></section>`;
const write = (path, html) => {
  const target = join(out, path, 'index.html');
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html.replace(/\b(href|src)="\/(?!\/)/g, (_, attribute) => attribute + '="' + basePath + '/'));
};
const nav = [['/services/','Услуги'],['/catalog/','Каталог'],['/catalog/brands/','Бренды'],['/contacts/','Контакты']];
const homeLogo = '<a class="logo" href="/"><span class="mark" aria-hidden="true"></span><span>ПромТех <b>Сервис</b></span></a>';
function page(path, title, body) {
  const current = url => path.startsWith(url) ? ' aria-current="page"' : '';
  write(path, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="ПромТех Сервис — каталог китайской спецтехники и сервисных работ для предприятий Казахстана."><title>${esc(title)} | ПромТех Сервис</title><link rel="stylesheet" href="/style.css"><script src="/app.js" defer></script></head><body>
<a class="skip" href="#main">К основному содержанию</a>
<header><div class="wrap top">${homeLogo}<nav aria-label="Основное меню">${nav.map(([url,label])=>`<a href="${url}"${current(url)}>${label}</a>`).join('')}</nav>${button(order(),'Оформить заявку')}</div></header>
<main id="main">${body}</main>
<footer><div class="wrap foot"><div>${homeLogo}<p>Сервис китайской спецтехники · Казахстан</p></div><div>${link('/contacts/','Контакты')}${link('/sources/','Источники и права')}${link('/request/','Демо-заявка')}</div></div></footer></body></html>`);
}
const categoryLinks = Object.entries(categories).map(([id,label])=>link(categoryUrl(id),label)).join('');
const brandCards = Object.entries(brands).map(([id,[label,,logo]])=>`<a class="brand" href="${brandUrl(id)}">${asset(logo,'') || ''}<span>${esc(label)}</span></a>`).join('');
const serviceCards = items => items.map(([id,label,desc])=>`<a class="service-card" href="/services/${id}/"><h3>${esc(label)}</h3><p>${esc(desc)}</p></a>`).join('');
const serviceGrid = '<div class="service-grid">' + serviceCards(services) + '</div>';
const card = m => `<article class="card" data-brand="${m.brand}" data-category="${m.category}" data-search="${esc(name(m) + ' ' + categories[m.category])}"><a href="${modelUrl(m)}"><div class="machine">${image(m)}</div><div class="card-info"><p class="eyebrow">${categories[m.category]}</p><h3>${esc(name(m))}</h3>${m.variant ? '<p>'+esc(m.variant)+'</p>' : ''}<p class="metric">${esc(specs[m.id][0].join(' ').trim())}</p></div></a></article>`;
const hero = models.find(m=>m.id==='sany-sy215c');
page('/', 'Сервис китайской спецтехники', `
<section class="hero"><div class="wrap hero-grid"><div class="hero-copy"><p class="eyebrow">Для предприятий Казахстана</p><h1>Сервис китайской спецтехники</h1><p class="lead">Диагностика, техническое обслуживание и подбор запчастей для строительных машин, грузового транспорта и складской техники.</p><div class="actions">${button(order(),'Оформить заявку')}${link('/catalog/','Каталог техники','button secondary')}</div></div><figure><a href="${modelUrl(hero)}">${image(hero,true)}<figcaption>SANY SY215C · Карточка модели</figcaption></a></figure></div></section>
<section class="section brands"><div class="wrap"><div class="heading"><h2>Производители</h2>${link('/catalog/brands/','Все бренды')}</div><div class="brand-grid">${brandCards}</div></div></section>
<section class="section pale"><div class="wrap"><div class="heading"><h2>Сервисные работы</h2>${link('/services/','Все услуги')}</div><p>Предлагаемый перечень работ. Объём уточняется по модели и состоянию машины.</p><div class="service-grid">${serviceCards(services.slice(0,6))}</div></div></section>
<section class="section"><div class="wrap"><div class="heading"><h2>Каталог спецтехники</h2>${link('/catalog/','Все модели')}</div><div class="category-grid">${categoryLinks}</div><div class="cards featured">${[hero,models.find(m=>m.id==='xcmg-gr180'),models.find(m=>m.id==='sdlg-l956h-plus')].map(card).join('')}</div></div></section>
<section class="section contact-band"><div class="wrap heading"><div><h2>Подготовьте заявку на сервис</h2><p>Укажите модель, местоположение машины и задачу. В демоверсии заявку можно скачать.</p>${link('/contacts/','Контактная информация')}</div>${button(order(),'Оформить заявку')}</div></section>`);

const options = entries => entries.map(([id,label])=>`<option value="${esc(id)}">${esc(label)}</option>`).join('');
page('/catalog/', 'Каталог', section('Спецтехника', 'Каталог техники', 
  `<form class="filters" id="filters" hidden><label>Поиск модели<input name="q" type="search" placeholder="Например, SY215C"></label>
  <label>Категория<select name="category"><option value="">Все категории</option>${options(Object.entries(categories))}</select></label>
  <label>Производитель<select name="brand"><option value="">Все бренды</option>${options(Object.entries(brands).map(([id,[label]])=>[id,label]))}</select></label>
  <button type="reset" class="button outline">Сбросить</button></form>
  <p id="results" role="status"></p><div class="cards">${models.map(card).join('')}</div>`));
for (const [id,label] of Object.entries(categories)) {
  page(categoryUrl(id),label,section('Категория техники',label,`${link('/catalog/','Весь каталог','back')}<div class="cards">${models.filter(m=>m.category===id).map(card).join('')}</div>`));
}
page('/catalog/brands/', 'Бренды', section('Каталог', 'Производители', '<div class="brand-grid">'+brandCards+'</div>'));
for (const [id,[label,url,logo]] of Object.entries(brands)) {
  const matches = models.filter(m=>m.brand===id);
  page(brandUrl(id),label,section('Производитель',label,`<div class="brand-intro">${asset(logo,'')}${link(url,'Официальный сайт производителя')}</div>
  ${matches.length ? '<div class="cards">'+matches.map(card).join('')+'</div>' : '<p>Модели этого производителя пока отсутствуют в каталоге.</p>'+button(order(),'Указать модель в заявке')}`));
}

for (const m of models) {
  page(modelUrl(m),name(m),`<section class="section"><div class="wrap">
  <div class="breadcrumbs">${link('/catalog/','Каталог')} / ${link(categoryUrl(m.category),categories[m.category])}</div>
  <div class="detail"><figure class="machine">${image(m,true)}</figure><div><p class="eyebrow">${categories[m.category]}</p><h1>${esc(name(m))}</h1>
  ${m.variant ? '<p>'+esc(m.variant)+'</p>' : ''}${button(order(new URLSearchParams({model:m.id}).toString()),'Заказать сервис')}
  <h2>Характеристики</h2><dl class="specs">${specs[m.id].map(([key,value,unit])=>`<div><dt>${esc(key)}</dt><dd>${esc((value+' '+unit).trim())}</dd></div>`).join('')}</dl>
  <p>При заявке сверяйте комплектацию по табличке машины.</p>${link(sources[m.id],'Характеристики у производителя')}
  ${asset(m.image,'') ? '<p>'+link(media[m.image],'Оригинал изображения производителя')+'</p>' : ''}</div></div></div></section>`);
}
page('/services/','Услуги',section('Предлагаемые работы','Сервисные услуги','<p class="lead">Перечень для обсуждения с заказчиком. Конкретные операции зависят от модели, симптомов и результатов диагностики.</p>'+serviceGrid));
for (const [id,label,desc] of services) {
  page('/services/'+id+'/',label,section('Сервисные услуги',label,`<div class="narrow"><p class="lead">${esc(desc)}</p><h2>Что указать в заявке</h2><p>Модель и серийный номер, моточасы или пробег, город или объект, симптомы и коды ошибок, если есть.</p><div class="actions">${button(order('service='+id),'Заказать сервис')}${link('/services/','Все услуги','button outline')}</div></div>`));
}
page('/contacts/','Контакты',section('Казахстан','Контакты',`<div class="narrow"><p class="lead">«ПромТех Сервис» — рабочее название проекта. Телефон, электронная почта и адрес сервиса пока не предоставлены.</p><p>Форма позволяет подготовить и скачать локальный файл заявки.</p>${button(order(),'Подготовить заявку')}</div>`));
page('/request/','Заявка',section('Демо-форма','Заявка на сервис',`<div class="narrow"><p class="notice" id="demo">Файл формируется на вашем устройстве. Форма не отправляет данные, заявки не поступают в сервис.</p>
<noscript><p>Включите JavaScript, чтобы сформировать файл заявки.</p></noscript>
<form id="request" aria-describedby="demo" hidden><div class="fields">
<label>Модель из каталога<select name="model"><option value="">Другая или пока неизвестна</option>${options(models.map(m=>[m.id,name(m)]))}</select></label>
<label>Другая модель<input name="otherModel" maxlength="100"></label>
<label>Услуга<select name="service"><option value="">Нужна консультация</option>${options(services.map(([id,label])=>[id,label]))}</select></label>
<label>Город или объект в Казахстане<input name="location" required maxlength="120"></label>
<label>Компания<input name="company" maxlength="120" autocomplete="organization"></label>
<label>Имя контактного лица<input name="contact" required maxlength="120" autocomplete="name"></label>
<label>Телефон или электронная почта<input name="reply" required maxlength="120"></label>
<label>Серийный номер или VIN<input name="serial" maxlength="80"></label>
</div><label>Описание задачи<textarea name="details" required maxlength="3000" rows="5"></textarea></label>
<button type="submit" class="button">Скачать заявку</button><p role="status" id="request-status"></p></form></div>`));
page('/sources/','Источники и права',section('Каталог','Источники и права',`<div class="narrow"><p>Фотографии и логотипы получены с официальных сайтов производителей или с серверов, на которые ссылаются эти сайты. Права принадлежат соответствующим правообладателям. Разрешение на коммерческую публикацию не подтверждено.</p><p>Логотипы помогают идентифицировать технику. Статус дилера или авторизованного сервиса не заявлен.</p>
<h2>Модели и характеристики</h2><ul>${models.map(m=>'<li>'+link(sources[m.id],name(m))+'</li>').join('')}</ul>
<h2>Оригинальные файлы</h2><ul>${Object.entries(media).map(([file,url])=>'<li>'+link(url,file)+'</li>').join('')}</ul></div>`));
for (const file of ['style.css','app.js']) copyFileSync('public/'+file,join(out,file));
mkdirSync(join(out,'media'),{recursive:true});
for (const file of Object.keys(media)) copyFileSync('media/'+file,join(out,'media',file));
console.log('Собраны страницы каталога, брендов и услуг в ' + out);


