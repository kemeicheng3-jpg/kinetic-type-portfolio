const root = document.documentElement;
const stage = document.querySelector('.stage');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

stage?.addEventListener('pointermove', (event) => {
  if (reducedMotion.matches || !finePointer.matches) return;
  const bounds = stage.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  stage.style.setProperty('--shift-x', `${x * 44}px`);
  stage.style.setProperty('--shift-y', `${y * 28}px`);
}, { passive: true });

stage?.addEventListener('pointerleave', () => {
  stage.style.removeProperty('--shift-x');
  stage.style.removeProperty('--shift-y');
});

const menu = document.querySelector('#site-menu');
const menuToggle = document.querySelector('.menu-toggle');

if (typeof menu?.showModal === 'function') {
  root.classList.add('has-menu');
  menuToggle.hidden = false;

  menuToggle.addEventListener('click', () => {
    menu.showModal();
    menuToggle.setAttribute('aria-expanded', 'true');
  });

  menu.addEventListener('close', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
  });

  for (const link of menu.querySelectorAll('[data-menu-link]')) {
    link.addEventListener('click', () => menu.close());
  }

  menu.addEventListener('click', (event) => {
    if (event.target === menu && event.clientX < menu.getBoundingClientRect().left) menu.close();
  });
}
