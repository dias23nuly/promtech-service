
const params = new URLSearchParams(location.search);
const filters = document.querySelector('#filters');
if (filters) {
  const cards = [...document.querySelectorAll('[data-search]')];
  const status = document.querySelector('#results');
  const normalize = text => text.toLocaleLowerCase('ru').trim();
  function filter(sync) {
    const values = new FormData(filters);
    const query = normalize(values.get('q'));
    let visible = 0;
    for (const card of cards) {
      card.hidden = !(normalize(card.dataset.search).includes(query)
        && (!values.get('brand') || values.get('brand') === card.dataset.brand)
        && (!values.get('category') || values.get('category') === card.dataset.category));
      if (!card.hidden) visible += 1;
    }
    status.textContent = visible ? 'Найдено моделей: ' + visible : 'Модели по этим условиям не найдены.';
    if (sync) {
      const url = new URL(location.href);
      url.search = new URLSearchParams([...values].filter(([, value]) => value.trim()));
      history.replaceState(null, '', url);
    }
  }
  for (const field of filters.querySelectorAll('input, select')) {
    if (!params.has(field.name)) continue;
    const value = params.get(field.name);
    if (field instanceof HTMLInputElement || [...field.options].some(option => option.value === value)) field.value = value;
  }
  filters.hidden = false;
  filters.addEventListener('input', () => filter(true));
  filters.addEventListener('submit', event => { event.preventDefault(); filter(true); });
  filters.addEventListener('reset', () => setTimeout(() => filter(true)));
  filter(false);
}

const request = document.querySelector('#request');
if (request) {
  for (const name of ['model', 'service']) {
    const select = request.elements.namedItem(name);
    const value = params.get(name);
    if ([...select.options].some(option => option.value === value)) select.value = value;
  }
  request.hidden = false;
  request.addEventListener('submit', event => {
    event.preventDefault();
    const rows = [...request.querySelectorAll('input, select, textarea')].map(field => {
      const value = field instanceof HTMLSelectElement ? field.selectedOptions[0].textContent : field.value.trim();
      return field.labels[0].childNodes[0].textContent.trim() + ': ' + (value || '—');
    });
    const blob = new Blob(['ПромТех Сервис — локальная заявка\n\n' + rows.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'promtech-service-request.txt';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    document.querySelector('#request-status').textContent = 'Файл заявки сформирован. Данные остались на вашем устройстве.';
  });
}
document.addEventListener('error', event => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (img.alt) {
    const fallback = document.createElement('p');
    fallback.className = 'no-photo';
    fallback.textContent = 'Изображение временно недоступно';
    img.replaceWith(fallback);
  } else {
    img.remove();
  }
}, true);
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  document.querySelector('.hero-copy')?.animate([{opacity: .65, transform: 'translateY(9px)'},{opacity:1, transform:'translateY(0)'}], {duration:320, easing:'ease-out'});
}

