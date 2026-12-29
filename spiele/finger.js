/* Wacht darüber, dass kein Finger hängen bleibt: Handys melden das Loslassen nicht immer (Wischgeste, Anruf, Mitteilung).
   liste() = Nummern der Finger, die das Spiel gerade kennt; lass({ pointerId }) lässt einen los; alles() lässt alle los */
export function fingerWache(liste, lass, alles) {
  const zuletzt = new Map(), neu = e => { if (e.pointerType === 'mouse') return; if (liste().includes(e.pointerId)) lass({ pointerId: e.pointerId, pointerType: e.pointerType }); zuletzt.set(e.pointerId, e.timeStamp); }, regt = e => { if (zuletzt.has(e.pointerId)) zuletzt.set(e.pointerId, e.timeStamp); };
  const zaehl = e => { const l = liste().sort((a, b) => (zuletzt.get(a) || 0) - (zuletzt.get(b) || 0)); while (l.length > e.touches.length) lass({ pointerId: l.shift(), pointerType: 'touch' }); if (!e.touches.length) zuletzt.clear(); }, weg = () => { if (document.hidden) alles(); };
  const o = { capture: true, passive: true }, T = ['touchstart', 'touchend', 'touchcancel']; addEventListener('pointerdown', neu, o); addEventListener('pointermove', regt, o); T.forEach(t => addEventListener(t, zaehl, o)); document.addEventListener('visibilitychange', weg); addEventListener('pagehide', alles);
  return () => { removeEventListener('pointerdown', neu, o); removeEventListener('pointermove', regt, o); T.forEach(t => removeEventListener(t, zaehl, o)); document.removeEventListener('visibilitychange', weg); removeEventListener('pagehide', alles); };
}
