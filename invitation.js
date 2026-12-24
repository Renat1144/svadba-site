'use strict';
// До персонализации используется общее обращение из HTML.
const invitation = {greeting: {address: '', names: ''}};
const {address, names} = invitation.greeting;
if (address && names) {
  const recipient = document.createElement('em');
  recipient.textContent = names;
  document.querySelector('.greeting h2').replaceChildren(address + ' ', recipient);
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
