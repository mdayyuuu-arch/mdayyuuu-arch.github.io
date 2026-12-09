import shutil
p = 'index.html'
shutil.copy(p, p + '.bak')
s = open(p, encoding='utf-8').read()

a = s.index('/* MUSIC DOCK */')
b = s.index('</style>', a)
s = s[:a] + r'''/* MUSIC BUTTON */
.music-btn{position:fixed;right:16px;bottom:16px;z-index:999;width:52px;height:52px;border-radius:50%;background:rgba(0,0,5,0.9);border:1px solid var(--plasma);color:var(--plasma);font-size:20px;cursor:pointer;box-shadow:0 0 18px rgba(0,255,170,0.25);transition:all .3s;-webkit-tap-highlight-color:transparent}
.music-btn:hover{box-shadow:0 0 30px rgba(0,255,170,0.6)}
.music-btn.playing{animation:glow 2s ease-in-out infinite}
@keyframes glow{50%{box-shadow:0 0 30px rgba(0,255,170,0.6)}}
.music-tag{position:fixed;right:78px;bottom:26px;z-index:999;max-width:calc(100vw - 100px);padding:7px 12px;background:rgba(0,0,5,0.9);border:1px solid var(--border);font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:2px;color:var(--plasma);opacity:0;pointer-events:none;transition:opacity .4s}
.music-tag.show{opacity:1}
''' + s[b:]

i = s.index('<div id="musicDock"')
s = s[:i] + r'''<audio id="bgMusic" loop preload="auto">
  <source src="bgm.mp3" type="audio/mpeg">
</audio>

<div id="musicTag" class="music-tag">♪ BACKGROUND MUSIC</div>
<button id="musicToggle" class="music-btn" aria-label="Toggle music">🔇</button>

<script>
  const music = document.getElementById('bgMusic');
  const toggleBtn = document.getElementById('musicToggle');
  const musicTag = document.getElementById('musicTag');
  let started = false;
  music.volume = 0.4;

  music.addEventListener('play',  () => { toggleBtn.textContent = '🔊'; toggleBtn.classList.add('playing'); musicTag.classList.add('show'); });
  music.addEventListener('pause', () => { toggleBtn.textContent = '🔇'; toggleBtn.classList.remove('playing'); musicTag.classList.remove('show'); });

  // Browsers block autoplay, so start on the visitor's first tap anywhere
  function startOnFirstTouch() {
    if (started) return;
    started = true;
    music.play().catch(() => { started = false; });
    document.removeEventListener('pointerdown', startOnFirstTouch);
  }
  document.addEventListener('pointerdown', startOnFirstTouch);

  toggleBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    started = true;
    if (music.paused) { music.play().catch(() => {}); } else { music.pause(); }
  });

  // Whole project card is tappable: opens that project's link
  document.querySelectorAll('.project-card').forEach(card => {
    const link = card.querySelector('a.card-link');
    if (!link) return;
    card.classList.add('clickable');
    card.setAttribute('role', 'link');
    card.tabIndex = 0;
    const open = () => window.open(link.href, '_blank', 'noopener');
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      open();
    });
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(); });
  });
</script>
</body>
</html>
'''
open(p, 'w', encoding='utf-8').write(s)
print('button version OK')
