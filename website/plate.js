// Draws the 888-message plate (37 x 24) and shows the visitor's own line on it.
(function () {
  var COLS = 37, ROWS = 24, MINE = 6 * COLS + 9;
  var c = document.getElementById('plate'), x = c.getContext('2d');
  var box = document.getElementById('line'), lens = document.getElementById('lens'), left = document.getElementById('left');
  var mail = document.getElementById('mail'), post = document.getElementById('post');
  function rnd(s) { s = Math.sin(s * 127.1) * 43758.5453; return s - Math.floor(s); }
  function draw() {
    var W = c.width, H = c.height, g = x.createLinearGradient(0, 0, W, H), i, k;
    g.addColorStop(0, '#dce2ec'); g.addColorStop(.45, '#98a3b7'); g.addColorStop(.7, '#c3cbd8'); g.addColorStop(1, '#7f8aa0');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (i = 0; i < 260; i++) { x.fillStyle = 'rgba(255,255,255,' + (rnd(i) * .09) + ')'; x.fillRect(0, rnd(i + 900) * H, W, 1); }
    var m = 26, cw = (W - 2 * m) / COLS, ch = (H - 2 * m) / ROWS;
    for (i = 0; i < COLS * ROWS; i++) {
      var cx = m + (i % COLS) * cw, cy = m + Math.floor(i / COLS) * ch;
      if (i === MINE) { x.fillStyle = '#ff7ae0'; x.fillRect(cx, cy, cw, ch); x.fillStyle = '#5b0f4a'; }
      else x.fillStyle = 'rgba(38,48,72,.62)';
      if (i % 11 === 4 && i !== MINE) { x.beginPath(); x.arc(cx + cw / 2, cy + ch / 2, ch * .26, 0, 7); x.lineWidth = 1.6; x.strokeStyle = x.fillStyle; x.stroke(); continue; }
      for (k = 0; k < 4; k++) x.fillRect(cx + cw * .16, cy + ch * (.2 + k * .17), cw * (.3 + rnd(i * 5 + k) * .38), 1.7);
    }
    x.strokeStyle = '#ff7ae0'; x.lineWidth = 4; x.beginPath(); x.moveTo(m + 9.9 * cw, m + 6.9 * ch); x.lineTo(W * .68, H * .68); x.stroke();
  }
  function update() {
    var t = box.value.replace(/\s+/g, ' ').trim(), show = t || box.placeholder;
    lens.firstElementChild.textContent = show; lens.classList.toggle('long', show.length > 42);
    left.textContent = (88 - box.value.length) + ' letters left';
    var said = t || 'I want to send a sentence to the Moon.';
    mail.href = 'mailto:mission@moonpod.space?subject=' + encodeURIComponent('My sentence for the Moon') + '&body=' + encodeURIComponent(said + '\n\nPlease email me when MoonPod has news.');
    post.href = 'https://x.com/intent/post?text=' + encodeURIComponent('If I could leave one sentence on the Moon: "' + (t || box.placeholder) + '"\n\nWhat would yours be? @MoonPodSpace') + '&url=' + encodeURIComponent('https://moonpod.space');
  }
  box.addEventListener('input', update); draw(); update();
})();
