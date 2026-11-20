'use strict';
const routeNames = { home: '首页', games: '游戏', music: '音乐', notes: '学习记录', about: '关于' };
let audioEnabled = false;
let audioContext;
let toastTimer;
function toast(message) {
  const box = document.getElementById('toast');
  box.textContent = message;
  box.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('visible'), 2600);
}
function blip() {
  if (!audioEnabled) return;
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audioContext ||= new Context();
    if (audioContext.state === 'suspended') audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(390, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(220, audioContext.currentTime + 0.07);
    gain.gain.setValueAtTime(0.028, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.09);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(); oscillator.stop(audioContext.currentTime + 0.1);
  } catch { /* 页面浏览不依赖音效。 */ }
}
function navigate() {
  const requested = location.hash.slice(1);
  const route = Object.hasOwn(routeNames, requested) ? requested : 'home';
  document.querySelectorAll('[data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== route; });
  document.querySelectorAll('[data-route]').forEach(link => {
    if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = route === 'home' ? '南都渔旧故，北城渡余生 · 个人主页' : `${routeNames[route]} · 南都渔旧故，北城渡余生`;
}
window.addEventListener('hashchange', navigate);
navigate();
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  blip();
  // 单页栏目切换后，手机端回到内容区，避免落在侧栏下面。
  if (matchMedia('(max-width: 740px)').matches) {
    requestAnimationFrame(() => document.getElementById('main-content').scrollIntoView({ block: 'start' }));
  }
});
document.getElementById('sound-toggle').addEventListener('click', event => {
  audioEnabled = !audioEnabled;
  const button = event.currentTarget;
  button.setAttribute('aria-pressed', String(audioEnabled));
  button.querySelector('span').textContent = audioEnabled ? '音效 ON' : '音效 OFF';
  blip(); toast(audioEnabled ? '界面音效已开启' : '界面音效已关闭');
});
const prompts = [
  ['Ⅰ', '先开始十分钟，再决定要不要继续。'],
  ['Ⅱ', '把喜欢的歌，认真听完一遍。'],
  ['Ⅲ', '今天找到的好东西，记下来。'],
  ['Ⅳ', '给手头的事，找一个小小的收尾。'],
  ['Ⅴ', '有空就出去走走，换个画面。'],
  ['Ⅵ', '不用一次整理好所有东西。'],
  ['Ⅶ', '给自己留一点随便折腾的时间。'],
];
let lastCard = -1;
document.getElementById('draw-card').addEventListener('click', event => {
  let index = Math.floor(Math.random() * prompts.length);
  if (index === lastCard) index = (index + 1) % prompts.length;
  lastCard = index;
  document.getElementById('card-prompt').textContent = prompts[index][1];
  document.querySelector('.oracle-numeral').textContent = prompts[index][0];
  event.currentTarget.firstChild.textContent = '再抽一张 ';
  const art = document.querySelector('.oracle-art');
  art.classList.remove('reveal');
  void art.offsetWidth;
  art.classList.add('reveal');
  blip();
});
const emptyTitles = { all: '清单正在整理', playing: '正在玩的游戏，待添加', finished: '通关记录，待添加', wishlist: '想玩的游戏，待添加' };
document.querySelectorAll('[data-game-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-game-filter]').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    document.getElementById('games-empty-title').textContent = emptyTitles[button.dataset.gameFilter];
    blip();
  });
});
document.getElementById('copy-site').addEventListener('click', async () => {
  const address = 'http://typewriter05.top';
  const status = document.getElementById('copy-status');
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(address);
    status.textContent = '网站地址已复制。';
    toast('已复制网站地址');
  } catch {
    status.textContent = `请长按或选中复制：${address}`;
  }
});
function updateClock() {
  const time = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
  document.getElementById('clock').textContent = `${time} / LOCAL TIME`;
}
updateClock(); setInterval(updateClock, 30000);
