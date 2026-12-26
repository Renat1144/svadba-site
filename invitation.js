'use strict';
// Decode readable fragments locally without embedding a guest directory.
function latinGuest(hash) {
 const slug=hash.slice(1).toLowerCase();
 if(!/^[a-z]{2,30}(?:-[a-z]{2,30}){0,3}$/.test(slug) ||
    ['top','venue','invitation','recipient','salute'].includes(slug)) return null;
 const parts=slug.split('-');
 if(parts.length===3)return null;
 const letters='абцдефгхийклмнопкрстуввкыз';
 const single=Object.fromEntries(Array.from('abcdefghijklmnopqrstuvwxyz',(c,i)=>[c,letters[i]]));
 const pairs={shch:'щ',zh:'ж',kh:'х',ts:'ц',ch:'ч',sh:'ш',yo:'ё',yu:'ю',ya:'я',ey:'ей',ia:'ия',x:'кс'};
 const words=parts.map(part=>{
  const word=part.replace(/^elv/,'эльв').replace(/^er/,'эр').replace(/olg/,'ольг')
   .replace(/yane$/,'янэ').replace(/bov$/,'бовь').replace(/rya$/,'рья').replace(/ry$/,'рий')
   .replace(/shch|zh|kh|ts|ch|sh|yo|yu|ya|ey|ia$|[a-z]/g,c=>pairs[c]||single[c]);
  return word[0].toUpperCase()+word.slice(1);
 });
 const name=words.length===4?words.slice(0,2).join(' ')+' и '+words.slice(2).join(' '):words.join(' и ');
 const salute=words.length>1?'Дорогие':/[аяь]$/.test(name)?'Дорогая':'Дорогой';
 return {name,salute};
}
function guestFromHash(hash) {
 if(!hash.startsWith('#g='))return latinGuest(hash);
 const m=/^#g=([fmp])([A-Za-z0-9_-]{2,240})$/.exec(hash);
 if (!m) return null;
 try {
  const raw=atob(m[2].replace(/-/g,'+').replace(/_/g,'/'));
  const name=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0)));
  if(!/^[А-ЯЁа-яё-]+(?: [А-ЯЁа-яё-]+){0,6}$/u.test(name))return null;
  return {salute:{f:'Дорогая',m:'Дорогой',p:'Дорогие'}[m[1]],name};
 } catch {return null}
}
// Hand-lettered display capitals. Keep text for accessibility.
const stem='M0 0H12V100H0Z';
const letters={
 А:[95,'M0 100L42 0H53L95 100H82L43 6L3 100ZM15 68H75V70H15Z'],
 Б:[77,stem+'M10 0H70V2H10ZM10 42H40C89 42 89 100 40 100H10V98H38C72 98 72 44 38 44H10Z'],
 В:[78,stem+'M10 0H39C80 0 81 39 48 45C89 47 88 100 42 100H10V98H39C74 98 72 46 39 46H10V44H36C65 44 65 2 36 2H10Z'],
 Г:[63,stem+'M10 0H63V2H10Z'],
 Д:[103,'M0 98H9L45 0H57L95 98H103V117H100V100H3V117H0ZM12 98H82L46 5Z'],
 Е:[67,stem+'M10 0H67V2H10ZM10 47H59V49H10ZM10 98H67V100H10Z'],
 И:[84,stem+'M72 0H84V100H72ZM12 96L72 0V4L12 100Z'],
 К:[82,stem+'M11 49L72 0H76L19 46L83 100H65L11 53Z'],
 Л:[94,'M0 100L42 0H53L94 100H81L43 5L3 100Z'],
 М:[105,stem+'M10 0H12L54 86L94 0H105V100H93V8L51 100H48L10 20Z'],
 Н:[84,stem+'M72 0H84V100H72ZM10 47H74V49H10Z'],
 О:[104,'M52-1C121-1 121 101 52 101C-17 101-17-1 52-1ZM52 1C-1 1-1 99 52 99C105 99 105 1 52 1Z'],
 П:[84,stem+'M10 0H84V100H72V2H10Z'],
 Р:[76,stem+'M10 0H37C88 0 88 60 37 60H10V58H35C69 58 69 2 35 2H10Z'],
 С:[94,'M93 17C64-13 13-1 13 50S65 113 93 81V85C62 116 0 102 0 50S62-16 93 13Z'],
 Т:[82,'M0 0H82V2H47V100H35V2H0Z'],
 У:[94,'M0 0H14L52 72L90 0H93L43 94Q36 108 20 106V103Q35 105 41 92L46 84Z'],
 Ш:[128,stem+'M58 0H70V98H116V0H128V100H10V98H58Z'],
 Ь:[76,stem+'M10 40H38C88 40 88 100 38 100H10V98H36C70 98 70 42 36 42H10Z'],
 Я:[78,'M66 2H43C7 2 7 55 43 55H66ZM66 57H43L14 100H0L31 56C-9 49-4 0 43 0H78V100H66Z'],
 '!':[12,'M0 0H12L7 78H5ZM6 89A6 6 0 1 0 6 101A6 6 0 1 0 6 89Z'],
 '-':[45,'M0 54H45V57H0Z'],' ':[29,'']
};
letters.Й=[84,letters.И[1]+'M20-26Q42-8 64-26Q43 3 20-26Z'];
function drawTitle(node) {
 const chars=Array.from(node.textContent.toUpperCase());
 if(chars.some(c=>!letters[c]))return;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('aria-hidden','true');
 let x=0;
 for(const char of chars){
  const [width,d]=letters[char];
  if(d){
   const path=document.createElementNS(svg.namespaceURI,'path');
   path.setAttribute('transform','translate('+x+' 0)');
   path.setAttribute('d',d);
   svg.append(path);
  }
  x+=width+9;
 }
 svg.setAttribute('viewBox','0 0 '+(x-9)+' 100');
 svg.style.width=(x-9)/100+'em';
 const label=document.createElement('span');
 label.className='spoken';
 label.textContent=node.textContent;
 node.replaceChildren(label,svg);
}
// Use the decoded name for both link formats. Numeric keys keep names out of the public script.
const casualKeys=new Set([
 41086217, 374657864, 822952751, 909846989, 939890748, 1500713179, 1844011146, 2591091513, 4129524966
]);
function addressMode(guest){
 if(!guest || guest.salute==='Дорогие')return 'group';
 let key=2166136261;
 for(const char of guest.name)key=Math.imul(key^char.charCodeAt(0),16777619)>>>0;
 return casualKeys.has(key)?'casual':'formal';
}

const dressCode=document.getElementById('dress-code');
// Save the original wording so switching links restores the couple's version.
const wishes=Array.from(document.querySelectorAll('[data-wish]'),node=>({
 node, key:node.dataset.wish, original:node.textContent
}));
const copyByMode={
 group:{withGuest:'вами',presence:'Ваше',dress:dressCode.textContent,wishes:{}},
 formal:{
  withGuest:'Вами',presence:'Ваше',
  wishes:{
   flowers:'Не дарите нам цветы — они, скорее всего, не переживут этот вечер. А вот Ваши тёплые пожелания мы сохраним в памяти надолго!',
   white:'Просим Вас оставить белый цвет для невесты. Любые другие оттенки будут прекрасным выбором для Вашего праздничного образа.'
  },
  dress:'Мы очень ждём и готовимся к нашему незабываемому дню! Поддержите нас Вашей улыбкой и тёплой атмосферой, а также красивым и праздничным нарядом. Будем рады, если Вы присоединитесь к коктейльному дресс-коду.'
 },
 casual:{
  withGuest:'тобой',presence:'Твоё',
  wishes:{
   flowers:'Не дари нам цветы — они, скорее всего, не переживут этот вечер. А вот твои тёплые пожелания мы сохраним в памяти надолго!',
   white:'Просим оставить белый цвет для невесты. Любые другие оттенки будут прекрасным выбором для твоего праздничного образа.',
   party:'Приходи с улыбкой и хорошим настроением! Не стесняйся танцевать, веселиться и быть собой. Давай вместе сделаем этот вечер ярким и атмосферным.'
  },
  dress:'Мы очень ждём и готовимся к нашему незабываемому дню! Поддержи нас своей улыбкой и тёплой атмосферой, а также красивыми и праздничными нарядами. Будем рады, если ты присоединишься к коктейльному дресс-коду.'
 }
};
function greet(){
 const guest=guestFromHash(location.hash);
 const copy=copyByMode[addressMode(guest)];
 document.getElementById('with-guest').textContent=copy.withGuest;
 document.getElementById('your-presence').textContent=copy.presence;
 dressCode.textContent=copy.dress;
 for(const {node,key,original} of wishes)node.textContent=copy.wishes[key]??original;
 const title=document.getElementById('salute');
 title.textContent=guest?.salute||'Дорогие';
 drawTitle(title);
 const name=document.getElementById('recipient');
 name.textContent=(guest?.name||'гости')+'!';
 name.classList.toggle('long',name.textContent.length>25);
}
document.querySelectorAll('[data-display]:not(#salute)').forEach(drawTitle);
greet();
window.addEventListener('hashchange',()=>{greet();window.scrollTo({top:0,behavior:'instant'});});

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
