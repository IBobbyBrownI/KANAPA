const dialog = document.querySelector('#request');
const form = dialog.querySelector('form');
const confirmation = document.querySelector('#confirmation');
const phone = form.elements.phone;

document.querySelectorAll('[data-request]').forEach((button) => {
  button.addEventListener('click', () => {
    form.reset();
    phone.setCustomValidity('');
    form.elements.model.value = button.dataset.request;
    form.hidden = false;
    confirmation.hidden = true;
    dialog.showModal();
    form.elements.model.focus();
  });
});

dialog.querySelectorAll('.close, [data-done]').forEach((button) => {
  button.addEventListener('click', () => dialog.close());
});

phone.addEventListener('input', () => phone.setCustomValidity(''));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const enteredPhone = phone.value.trim();
  const phoneFormat = /^(?:\+375|\+7|80|8)[ -]?(?:\d{2,3}|\(\d{2,3}\))[ -]?\d(?:[ -]?\d)*$/;
  const compactPhone = enteredPhone.replace(/[ ()-]/g, '');
  const regionalPhone = /^(?:\+375|80)(?:1[5-7]|2[1-5]|29|33|44)\d{7}$|^(?:\+7|8)[3489]\d{9}$/;
  if (!phoneFormat.test(enteredPhone) || !regionalPhone.test(compactPhone) || /(\d)\1{6}$/.test(compactPhone)) {
    phone.setCustomValidity('Введите номер Беларуси или России, например +375 29 123-45-67 или +7 912 123-45-67.');
    phone.reportValidity();
    return;
  }
  form.reset();
  form.hidden = true;
  confirmation.hidden = false;
  confirmation.querySelector('button').focus();
});

const detail = document.querySelector('#detail');
const modelView = document.querySelector('#model-view');
const modelImage = modelView.querySelector('img');
const cards = [...document.querySelectorAll('.catalog-card')];
const filters = [...document.querySelectorAll('[data-filter]')];

detail.addEventListener('click', () => {
  const zoomed = modelImage.classList.toggle('zoom');
  detail.setAttribute('aria-pressed', String(zoomed));
  detail.textContent = zoomed ? 'Вернуть общий план' : 'Увеличить изображение';
});

modelView.querySelector('.close').addEventListener('click', () => modelView.close());
filters.forEach((filter) => {
  filter.addEventListener('click', () => {
    const category = filter.dataset.filter;
    filters.forEach((button) => button.setAttribute('aria-pressed', String(button === filter)));
    cards.forEach((card) => { card.hidden = category !== 'all' && card.dataset.category !== category; });
    const visibleCards = cards.filter((card) => !card.hidden);
    const count = visibleCards.length;
    document.querySelector('.catalog-grid').classList.toggle('single-result', count === 1);
    document.querySelector('#catalog-count').textContent = `${count} ${count === 1 ? 'позиция' : count < 5 ? 'позиции' : 'позиций'}`;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cards.forEach((card) => card.getAnimations().forEach((animation) => animation.cancel()));
      visibleCards.forEach((card, index) => {
        card.animate([{ opacity: 0.45, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 300, delay: index * 35, easing: 'ease-out', fill: 'backwards' });
      });
    }
  });
});

cards.forEach((card) => {
  const photo = card.querySelector('.catalog-photo');
  photo.addEventListener('click', () => {
    const image = photo.querySelector('img');
    modelImage.src = image.currentSrc || image.src;
    modelImage.alt = image.alt;
    modelImage.classList.remove('zoom');
    detail.setAttribute('aria-pressed', 'false');
    detail.textContent = 'Увеличить изображение';
    modelView.querySelector('.eyebrow').textContent = card.querySelector('.eyebrow').textContent;
    modelView.querySelector('h2').textContent = card.querySelector('h3').textContent;
    modelView.querySelector('.model-view-description').textContent = card.querySelector('.model-description').textContent;
    const specs = card.querySelector('.model-specs');
    modelView.querySelector('.model-view-specs').replaceChildren(specs.cloneNode(true));
    modelView.querySelector('[data-request]').dataset.request = card.dataset.model;
    modelView.showModal();
  });
});

document.querySelectorAll('footer a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    if (cards.some((card) => `#${card.id}` === link.hash && card.hidden)) filters[0].click();
  });
});

document.querySelectorAll('.menu a').forEach((link) => {
  link.addEventListener('click', () => link.closest('details').removeAttribute('open'));
});

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        target.classList.add('in-view');
        observer.unobserve(target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('[data-reveal], .catalog-toolbar, .catalog-card, .order li, .faq details').forEach((section) => observer.observe(section));
}

const readingProgress = document.querySelector('.reading-progress');
function updateReadingProgress() {
  const scrollableHeight = document.documentElement.scrollHeight - innerHeight;
  const progress = scrollableHeight > 0 ? Math.min(1, Math.max(0, scrollY / scrollableHeight)) : 0;
  readingProgress.style.setProperty('--progress', progress);
}
window.addEventListener('scroll', updateReadingProgress, { passive: true });
window.addEventListener('resize', updateReadingProgress);
if ('ResizeObserver' in window) new ResizeObserver(updateReadingProgress).observe(document.body);
updateReadingProgress();
