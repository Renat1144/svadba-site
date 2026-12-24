'use strict';
// Пустые элементы скрыты до получения материалов.
// Для фотографий укажите относительный путь к файлу в assets.
const invitation = {
  photos: {opening: '', estate: '', closing: ''},
  greeting: {address: '', names: '', message: ''},
  notes: {flowers: '', outfit: '', mood: ''}
};

const photoDescriptions = {
  opening: 'Карлен и Наталья',
  estate: 'Белоснежная веранда усадьбы «Лесной берег»',
  closing: 'Карлен и Наталья'
};
for (const frame of document.querySelectorAll('[data-photo]')) {
  const key = frame.dataset.photo;
  if (!invitation.photos[key]) continue;
  const image = new Image();
  image.alt = photoDescriptions[key];
  image.onload = () => { frame.hidden = false; };
  frame.append(image);
  image.src = invitation.photos[key];
}

const greeting = document.querySelector('.greeting');
const {address, names, message} = invitation.greeting;
if (address && names) {
  const recipient = document.createElement('em');
  recipient.textContent = names;
  greeting.querySelector('h2').replaceChildren(address + ' ', recipient);
}
if (message || (address && names)) {
  greeting.querySelector('p').textContent = message;
  greeting.hidden = false;
}

for (const note of Object.values(invitation.notes)) {
  if (!note) continue;
  const paragraph = document.createElement('p');
  paragraph.textContent = note;
  document.querySelector('[data-notes]').append(paragraph);
  document.querySelector('.details').hidden = false;
}

const target = Date.parse(document.querySelector('.date time').dateTime);
const countdown = document.querySelector('.countdown');
const groups = countdown.querySelectorAll('b');
const labels = [
  ['день','дня','дней'], ['час','часа','часов'],
  ['минута','минуты','минут'], ['секунда','секунды','секунд']
];
function plural(n) {
  if (n % 100 >= 11 && n % 100 <= 14) return 2;
  if (n % 10 === 1) return 0;
  return n % 10 >= 2 && n % 10 <= 4 ? 1 : 2;
}
function tick() {
  const delta = target - Date.now();
  if (delta <= 0 || !Number.isFinite(delta)) {
    countdown.hidden = true;
    return;
  }
  const seconds = Math.ceil(delta / 1000);
  const values = [Math.floor(seconds / 86400),Math.floor(seconds / 3600) % 24,Math.floor(seconds / 60) % 60,seconds % 60];
  groups.forEach((group,i) => {
    const number = String(values[i]).padStart(2,'0');
    if (group.textContent === number) return;
    group.replaceChildren(...Array.from(number, digit => {
      const item = document.createElement('i');
      item.textContent = digit;
      return item;
    }));
    group.nextElementSibling.textContent = labels[i][plural(values[i])];
  });
  countdown.hidden = false;
  setTimeout(tick, delta % 1000 || 1000);
}
tick();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal');
      observer.unobserve(entry.target);
    }
  },{threshold:.12});
  document.querySelectorAll('.inner,.greeting').forEach(section => observer.observe(section));
}
