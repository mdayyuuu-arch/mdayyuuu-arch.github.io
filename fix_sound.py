p = 'index.html'
s = open(p, encoding='utf-8').read()

def rep(old, new):
    global s
    assert old in s, 'anchor not found: ' + old[:50]
    s = s.replace(old, new, 1)

rep("playerVars: { playsinline: 1, start: 26,",
    "playerVars: { playsinline: 1, autoplay: 1, mute: 1, start: 26,")
rep("try { ytPlayer.playVideo(); } catch (e) {}",
    "try { ytPlayer.unMute(); ytPlayer.setVolume(70); ytPlayer.playVideo(); } catch (e) {}")
open(p, 'w', encoding='utf-8').write(s)
print('sound fix OK')
