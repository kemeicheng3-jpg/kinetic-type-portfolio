const projectLinks = [...document.querySelectorAll('a[data-preview-src]')];
const pointerLayout = matchMedia('(min-width: 47.01rem) and (hover: hover) and (pointer: fine)');
const preview = document.createElement('div');
const cursor = document.createElement('div');
preview.className = 'project-preview';
cursor.className = 'preview-cursor';
preview.setAttribute('aria-hidden', 'true');
cursor.setAttribute('aria-hidden', 'true');
preview.innerHTML = '<div class="project-preview-window"><div class="project-preview-track"></div></div>';
cursor.innerHTML = '<span lang="en">View</span>';
const track = preview.querySelector('.project-preview-track');
let active = null;
let input = null;
let point = null;
let frame = 0;

function prepare() {
  if (!pointerLayout.matches || track.childElementCount) return;
  for (const link of projectLinks) {
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.src = link.dataset.previewSrc;
    const art = link.querySelector('.project-visual');
    img.style.backgroundColor = getComputedStyle(art).getPropertyValue('--preview-paper');
    track.append(img);
  }
  document.body.append(preview, cursor);
  document.documentElement.classList.add('has-preview');
}

function position(element, x, y) {
  element.style.setProperty('--x', x + 'px');
  element.style.setProperty('--y', y + 'px');
}

function paint() {
  frame = 0;
  if (!active || !point) return;
  const halfW = preview.offsetWidth / 2 + 8;
  const halfH = preview.offsetHeight / 2 + 8;
  const x = Math.max(halfW, Math.min(document.documentElement.clientWidth - halfW, point.x));
  const y = Math.max(halfH, Math.min(window.innerHeight - halfH, point.y));
  position(preview, x, y);
  position(cursor, point.x, point.y);
}

function show(link, index, x, y, mode) {
  if (!pointerLayout.matches) return;
  input = mode;
  point = { x, y };
  if (active !== link) {
    active?.classList.remove('preview-active');
    active = link;
    link.classList.add('preview-active');
    track.style.setProperty('--index', index);
    paint();
    preview.classList.add('is-open');
    cursor.classList.add('is-open');
  } else if (!frame) {
    frame = requestAnimationFrame(paint);
  }
}

function hide() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  active?.classList.remove('preview-active');
  active = input = point = null;
  preview.classList.remove('is-open');
  cursor.classList.remove('is-open');
}

function focusPreview(link, index) {
  const art = link.querySelector('.project-visual').getBoundingClientRect();
  const x = art.left + art.width / 2;
  const y = art.top + art.height / 2;
  if (y >= 0 && y <= innerHeight) show(link, index, x, y, 'keyboard');
  else hide();
}

for (const [index, link] of projectLinks.entries()) {
  function follow(event) {
    if (event.pointerType !== 'touch') show(link, index, event.clientX, event.clientY, 'pointer');
  }
  link.addEventListener('pointerenter', follow);
  link.addEventListener('pointermove', follow, { passive: true });
  link.addEventListener('pointerleave', () => {
    if (active === link && input === 'pointer') hide();
  });
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) focusPreview(link, index);
  });
  link.addEventListener('blur', () => { if (active === link) hide(); });
  link.addEventListener('click', hide);
}

function adjust() {
  if (!active) return;
  if (input === 'keyboard') return focusPreview(active, projectLinks.indexOf(active));
  const link = document.elementFromPoint(point.x, point.y)?.closest('a[data-preview-src]');
  if (link) show(link, projectLinks.indexOf(link), point.x, point.y, 'pointer');
  else hide();
}

prepare();
pointerLayout.addEventListener('change', () => { hide(); prepare(); });
window.addEventListener('scroll', adjust, { passive: true });
window.addEventListener('resize', adjust);
window.addEventListener('blur', hide);
window.addEventListener('pagehide', hide);
document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
