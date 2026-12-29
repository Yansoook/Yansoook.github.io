const $ = selector => document.querySelector(selector);
const menuButton = $('.menu-toggle');
const mobileNav = $('#mobile-nav');
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  mobileNav.hidden = true;
}
menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  mobileNav.hidden = expanded;
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Открыть меню' : 'Закрыть меню');
});
mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
$('#current-year').textContent = String(new Date().getFullYear());

const dialog = $('#gallery-dialog');
let activeGallery = null;
let imageIndex = 0;
let trigger = null;
const galleries = new Map();
function renderGallery() {
  if (!activeGallery) return;
  const item = activeGallery;
  $('#gallery-title').textContent = item.title;
  $('#gallery-category').textContent = item.category || item.kind;
  $('#gallery-description').textContent = item.description;
  $('#gallery-image').src = item.images[imageIndex];
  $('#gallery-image').alt = item.title + (item.images.length > 1 ? ` — изображение ${imageIndex + 1}` : '');
  $('#gallery-original').href = item.images[imageIndex];
  $('#gallery-counter').textContent = `${imageIndex + 1} / ${item.images.length}`;
  $('.gallery-controls').hidden = item.images.length < 2;
  $('#gallery-prev').disabled = imageIndex === 0;
  $('#gallery-next').disabled = imageIndex === item.images.length - 1;
}
function openGallery(id, element) {
  const item = galleries.get(id);
  if (!item) return;
  activeGallery = item;
  imageIndex = 0;
  trigger = element;
  renderGallery();
  dialog.showModal();
  document.body.classList.add('modal-open');
  $('#gallery-close').focus();
}
function galleryStep(delta) {
  if (!activeGallery) return;
  imageIndex = Math.max(0, Math.min(activeGallery.images.length - 1, imageIndex + delta));
  renderGallery();
}
$('#gallery-close').addEventListener('click', () => dialog.close());
$('#gallery-prev').addEventListener('click', () => galleryStep(-1));
$('#gallery-next').addEventListener('click', () => galleryStep(1));
dialog.addEventListener('close', () => { document.body.classList.remove('modal-open'); trigger?.focus(); });
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); galleryStep(1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); galleryStep(-1); }
});
document.addEventListener('click', e => {
  const target = e.target.closest('[data-gallery]');
  if (target) openGallery(target.dataset.gallery, target);
});
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function designCard(item) {
  const e = escapeHTML;
  return `<article class="design-card" data-category="${e(item.type)}"><button class="work-image ${e(item.style)} image-open" data-gallery="${e(item.id)}" aria-label="Рассмотреть проект ${e(item.title)}"><img src="${e(item.images[0])}" alt="${e(item.title)} — ${e(item.summary)}" loading="lazy" width="800" height="600"></button><p class="work-category">${e(item.category)}</p><h3>${e(item.title)}</h3><p class="work-description">${e(item.summary)}</p></article>`;
}
function archiveCard(item) {
  const e = escapeHTML;
  return `<article><button class="work-image image-open" data-gallery="${e(item.id)}" aria-label="Рассмотреть ${e(item.title)}"><img src="${e(item.images[0])}" alt="${e(item.title)}" loading="lazy" width="600" height="450"></button><h3>${e(item.title)}</h3><p>${e(item.summary)}</p></article>`;
}
function educationCard(item) {
  const e = escapeHTML;
  return `<article class="education-card"><button class="education-thumb image-open" data-gallery="${e(item.id)}" aria-label="Посмотреть документ: ${e(item.title)}, ${e(item.year)}"><img src="${e(item.images[0])}" alt="${e(item.kind)}: ${e(item.title)}, ${e(item.institution)}" loading="lazy" width="600" height="450"><span class="image-expand" aria-hidden="true">↗</span></button><p class="education-year">${e(item.year)} · ${e(item.kind)}</p><h3>${e(item.title)}</h3><p class="education-institution">${e(item.institution)}</p></article>`;
}
try {
  const response = await fetch('./content.json?v=20261229-2', {cache: 'no-cache'});
  if (!response.ok) throw new Error('Portfolio content unavailable');
  const data = await response.json();
  [...data.products, ...data.design, ...data.archive, ...data.education].forEach(item => galleries.set(item.id, item));
  $('#design-grid').innerHTML = data.design.map(designCard).join('');
  $('#archive-grid').innerHTML = data.archive.map(archiveCard).join('');
  $('#education-grid').innerHTML = data.education.map(educationCard).join('');
} catch (error) {
  console.error(error);
  for (const selector of ['#design-grid','#education-grid']) {
    const text = document.createElement('p');
    text.className = 'gallery-error';
    text.append('Не удалось загрузить галерею. ');
    const link = document.createElement('a');
    link.href = 'https://graphicdesignmarat.tilda.ws/ivanmalyuga';
    link.textContent = 'Посмотреть прежнее портфолио';
    text.append(link);
    $(selector).append(text);
  }
}
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(b => {
    const active = b === button;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  $('#design-grid').querySelectorAll('[data-category]').forEach(card => {
    card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
  });
}));
$('#video-play').addEventListener('click', () => {
  const frame = document.createElement('iframe');
  frame.src = 'https://rutube.ru/play/embed/7500b03fb06b0ca341ed5544205a1faf/';
  frame.title = 'Дамы былых времён — заказная анимация Ивана Малюги';
  frame.allow = 'fullscreen; picture-in-picture; encrypted-media';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  $('#video-wrap').replaceChildren(frame);
  frame.focus();
});
