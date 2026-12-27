/* Layar PC di hero beranda: simulasi video meeting konsultasi (dekoratif, aria-hidden).
   Diadaptasi dari animasi-zoom-statify.html. Bagian interaktif (menu, chat, tombol) dibuang karena
   ini hanya ilustrasi. Maskot memakai StatifyMascot (mascot.js) supaya sama dengan maskot di situs.
   Panggung digambar 1280x800 lalu diperkecil agar pas di layar monitor. */
(function () {
  var stage = document.getElementById('meeting');
  if (!stage) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function icon(d) { return '<svg class="mt-i" viewBox="0 0 24 24"><path d="' + d + '"/></svg>'; }
  var MIC = '<svg class="mt-mic" width="11" height="15" viewBox="0 0 11 15"><rect x="3.5" y="1" width="4" height="8" rx="2" fill="#777"/>' +
    '<rect class="mt-lv" x="3.5" y="9" width="4" height="0"/><path d="M1.5 6.5a4 4 0 008 0M5.5 10.5v3M3 13.5h5" fill="none" stroke="#fff"/></svg>';
  var TOOLS = [
    ['Audio', 'M9 6a3 3 0 016 0v5a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v3M9 21h6'],
    ['Video', 'M3 7h12v10H3zM15 11l6-4v10l-6-4'],
    ['Peserta', 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21q0-7 7-7t7 7M16 4a4 4 0 010 7M18 14q4 1 4 7'],
    ['Chat', 'M4 4h16v13h-9l-5 4v-4H4z'],
    ['Reaksi', 'M12 20L4 12a5 5 0 018-6 5 5 0 018 6z'],
    ['Bagikan', 'M3 5h18v14H3zM12 15V9M9 11l3-3 3 3'],
    ['Lainnya', 'M5 12h.1M12 12h.1M19 12h.1']
  ];

  stage.innerHTML =
    '<div class="mt-win"><span class="mt-logo"><svg viewBox="0 0 12 12"><path d="M1 3h6.5v6H1zM8 5l3-2v6L8 7z"/></svg></span>' +
      '<span>Konsultasi Statify · Video Meeting</span><span class="mt-ctl"><i>─</i><i>▢</i><i>✕</i></span></div>' +
    '<div class="mt-top"><span class="mt-secure">' + icon('M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6') + '</span>' +
      '<span class="mt-view">' + icon('M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z') + 'Tampilan</span></div>' +
    '<div class="mt-viewing"><span>Anda melihat layar Konsultan Statify</span><b>Opsi tampilan ⌄</b></div>' +
    '<div class="mt-share"><div class="mt-screen">' +
      '<div class="mt-path"><i>R</i>C:/Users/User/Statify/MinatBeli/Regresi_MinatBeli.html</div>' +
      '<div class="mt-tabs"><span>Regresi_MinatBeli.html</span><span>⧉ Open in Browser</span><kbd>Find</kbd></div>' +
      '<div class="mt-toc"><b>Regresi Minat Beli</b><ol><li class="on">Membaca Data</li><li>Pemodelan Regresi</li><li>Cek Asumsi</li><li>Interpretasi</li></ol>' +
        '<small>Statify<br>2026-12-20</small></div>' +
      '<div class="mt-doc"><div class="mt-roll">' +
'<pre><u>kopi</u> &lt;- <u>read_excel</u>(<i>"data_minat_kopi.xlsx"</i>)\n<u>head</u>(kopi)</pre>' +
'<pre>## # A tibble: 6 × 4\n##   minat harga  rasa promosi\n##   &lt;dbl&gt; &lt;dbl&gt; &lt;dbl&gt;   &lt;dbl&gt;\n## 1    15    17    19      15\n## 2    14    16    17      16\n## 3    12    13    14      13\n## 4    16    16    18      17\n## 5    13    14    16      12\n## 6    17    18    18      15</pre>' +
'<pre><u>dim</u>(kopi)</pre>' +
'<pre>## <mark data-k="n">[1] 120   4</mark></pre>' +
'<h2>2. Pemodelan Regresi</h2><h3>2.1 Regresi Linear Berganda</h3>' +
'<pre>model &lt;- <u>lm</u>(minat ~ harga + rasa + promosi, data = kopi)\n<u>summary</u>(model)</pre>' +
'<pre>## Coefficients:\n##             Estimate Std. Error t value Pr(&gt;|t|)\n## (Intercept)    4.212      1.103   3.819 0.000218 ***\n' +
'## <mark data-k="h">harga          0.214      0.081   2.642 0.009360 ** </mark>\n' +
'## <mark data-k="r">rasa           0.463      0.079   5.861 4.3e-08  ***</mark>\n' +
'## <mark data-k="pr">promosi        0.118      0.074   1.595 0.113461    </mark>\n## ---\n' +
'## Residual standard error: 1.79 on 116 degrees of freedom\n## <mark data-k="r2">Multiple R-squared:  0.512</mark>, Adjusted R-squared:  0.499\n' +
'## F-statistic: 40.57 on 3 and 116 DF,  p-value: &lt; 2.2e-16</pre>' +
'<h2>3. Cek Asumsi</h2><h3>3.1 Normalitas dan Heteroskedastisitas</h3>' +
'<pre><u>shapiro.test</u>(<u>residuals</u>(model))</pre>' +
'<pre>##  Shapiro-Wilk normality test\n## W = 0.988, <mark data-k="sw">p-value = 0.374</mark></pre>' +
'<pre>lmtest::<u>bptest</u>(model)</pre>' +
'<pre>##  studentized Breusch-Pagan test\n## BP = 4.44, df = 3, <mark data-k="bp">p-value = 0.218</mark></pre>' +
'<h3>3.2 Multikolinearitas</h3><pre>car::<u>vif</u>(model)</pre>' +
'<pre>##   harga    rasa promosi\n## <mark data-k="v">   1.42    1.51    1.33</mark></pre>' +
'<h2>4. Interpretasi</h2><pre><u>round</u>(<u>confint</u>(model), 3)</pre>' +
'<pre>##             2.5 % 97.5 %\n## (Intercept) 2.027  6.397\n## harga       0.054  0.374\n## rasa        0.307  0.619\n## <mark data-k="ci">promosi    -0.029  0.265</mark></pre>' +
      '</div><div class="mt-thumb"></div></div>' +
      '<svg class="mt-cur" viewBox="0 0 11 19"><path/></svg>' +
    '</div></div>' +
    '<div class="mt-videos"><div class="mt-vhead">' + icon('M5 14h14') + icon('M6 8h12v8H6z') + '<span class="on">' + icon('M7 4h10v7H7zM7 13h10v7H7z') + '</span>' + icon('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7') + '</div>' +
      '<div class="mt-tile mt-host"><svg class="mt-mascot" viewBox="-250 -340 500 400"></svg><div class="mt-name">' + MIC + 'Konsultan Statify</div></div>' +
      '<div class="mt-tile mt-client"><span class="mt-who">Anda</span><div class="mt-name">' + MIC + 'Anda</div></div>' +
    '</div>' +
    '<div class="mt-cc"></div>' +
    '<div class="mt-toast"></div>' +
    '<div class="mt-bar">' + TOOLS.map(function (t) {
      return '<span class="mt-btn' + (t[0] === 'Bagikan' ? ' green' : '') + '" data-t="' + t[0] + '">' + icon(t[1]) + '<span>' + t[0] + '</span></span>';
    }).join('') + '<span class="mt-leave">Keluar</span></div>';

  function $(s) { return stage.querySelector(s); }
  function clamp(v, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return Math.min(b, Math.max(a, v)); }
  function ease(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  var roll = $('.mt-roll'), cursor = $('.mt-cur'), cc = $('.mt-cc'), toast = $('.mt-toast'), thumb = $('.mt-thumb');
  var tileK = $('.mt-host'), tileC = $('.mt-client'), chatBtn = $('[data-t="Chat"]');
  var tocItems = stage.querySelectorAll('.mt-toc li'), headings = Array.prototype.slice.call(roll.querySelectorAll('h2'));
  var marks = {};
  Array.prototype.forEach.call(roll.querySelectorAll('mark'), function (m) { marks[m.getAttribute('data-k')] = m; });

  var mascot = window.StatifyMascot ? window.StatifyMascot.create($('.mt-mascot'), { lift: 200 }) : null;

  /* Skala panggung mengikuti lebar layar monitor */
  var view = stage.parentElement;
  function fit() { stage.style.transform = 'scale(' + (view.clientWidth / 1280) + ')'; }
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(view);
  fit();

  /* Naskah: [pembicara K/C, baris yang disorot, kalimat] */
  var SCRIPT = [
    ['K', 'n', 'Oke, ini data kita ya, 120 responden, empat variabel.'],
    ['K', 'r', 'Nah, rasa koefisiennya 0,463 dan p-value-nya kecil banget.'],
    ['C', 'h', 'Kalau harga yang 0,214 itu juga signifikan, Kak?'],
    ['K', 'h', 'Iya, p-nya 0,009, masih di bawah 0,05.'],
    ['C', 'pr', 'Terus promosi kok nggak ada bintangnya?'],
    ['K', 'pr', 'p-nya 0,113. Belum ada bukti cukup kalau promosi berpengaruh.'],
    ['K', 'r2', 'R squared 0,512, sekitar 51 persen variasi minat beli terjelaskan.'],
    ['K', 'sw', 'Shapiro 0,374, nggak ada tanda residual menyimpang dari normal.'],
    ['K', 'bp', 'Breusch-Pagan 0,218, nggak ada tanda heteroskedastisitas.'],
    ['K', 'v', 'VIF semuanya di bawah 2, multikolinearitas aman.'],
    ['K', 'ci', 'Sekarang coba kamu jelasin interval promosi ini.'],
    ['C', 'ci', 'Intervalnya melewati nol, jadi pengaruhnya belum bisa disimpulkan.'],
    ['K', 'ci', 'Nah, itu. Kamu udah paham.']
  ];
  var TOC_W = 230, VIEW = 622;
  var index = -1, who, words, target, elapsed = 0, length = 0, caption = '';
  var pos = 0, wheelTo = 0, goal = 0, nextNotch = 0, clock = 0, last = 0, mouse = { x: 640, y: 360 }, path = null, toastTimer;

  function notify(text, ms) {
    clearTimeout(toastTimer);
    toast.textContent = text;
    toast.classList.add('show');
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, ms);
  }
  function badge(n) {
    var b = chatBtn.querySelector('.mt-badge');
    if (b) b.remove();
    if (n) { b = document.createElement('span'); b.className = 'mt-badge'; b.textContent = n; chatBtn.appendChild(b); }
  }
  function react(emoji) {
    var n = document.createElement('div');
    n.className = 'mt-react'; n.textContent = emoji;
    n.style.left = (tileK.offsetLeft + tileK.parentElement.offsetLeft + 16) + 'px';
    n.style.top = (tileK.parentElement.offsetTop + tileK.offsetTop + 60) + 'px';
    stage.appendChild(n);
    setTimeout(function () { n.remove(); }, 2600);
  }

  function next() {
    index = (index + 1) % SCRIPT.length;
    var line = SCRIPT[index];
    who = line[0]; target = marks[line[1]]; words = line[2].split(' ');
    goal = clamp(target.offsetTop - 260, 0, roll.scrollHeight - VIEW);
    elapsed = 0; path = null;
    length = Math.max(3800, words.length * 330 + 1600);
    Object.keys(marks).forEach(function (k) { if (marks[k] !== target) marks[k].style.backgroundSize = '0 100%'; });
    if (index === 0) badge(0);
    if (index === 5) { badge(1); notify('Konsultan Statify ke Semua: Kak, ringkasan outputnya saya kirim setelah sesi ya.', 4200); }
    if (mascot) {
      mascot.set(who === 'C' ? 'think' : 'idle');
      if (index === SCRIPT.length - 1) { mascot.set('happy'); mascot.hop(2); react('👍'); }
    }
  }

  function plan(now) {
    var x = TOC_W + target.offsetLeft, y = 48 + target.offsetTop - pos + 4;
    var dist = Math.hypot(x - mouse.x, y - mouse.y), bend = (Math.random() - 0.5) * dist * 0.35;
    path = { start: now, from: { x: mouse.x, y: mouse.y }, to: { x: x, y: y },
      mid: { x: (mouse.x + x) / 2 + bend * 0.4, y: (mouse.y + y) / 2 + bend }, move: 280 + dist * 0.9, width: target.offsetWidth };
  }

  function drive(now, dt) {
    if (pos !== goal && now > nextNotch) {
      wheelTo += clamp(goal - wheelTo, -100, 100);
      nextNotch = now + (Math.random() < 0.15 ? 380 : 90 + Math.random() * 80);
    }
    pos += (wheelTo - pos) * (1 - Math.exp(-dt / 70));
    if (Math.abs(goal - pos) < 0.6) pos = wheelTo = goal;
    roll.style.transform = 'translateY(' + (-pos) + 'px)';
    thumb.style.height = VIEW * VIEW / roll.scrollHeight + 'px';
    thumb.style.top = pos * VIEW / roll.scrollHeight + 'px';
    var active = headings.filter(function (h) { return h.offsetTop < pos + 260; }).length;
    Array.prototype.forEach.call(tocItems, function (li, n) { li.classList.toggle('on', n === active); });

    var overText = false;
    if (who === 'K' && pos === goal) {
      if (!path) plan(now);
      var age = now - path.start, u = clamp(age / path.move), v = ease(u), a = 1 - v;
      var drag = ease(clamp((age - path.move - 180) / 650));
      mouse = {
        x: a * a * path.from.x + 2 * a * v * path.mid.x + v * v * path.to.x + Math.sin(Math.PI * clamp((u - 0.75) / 0.25)) * 5 + path.width * drag,
        y: a * a * path.from.y + 2 * a * v * path.mid.y + v * v * path.to.y
      };
      target.style.backgroundSize = (drag * 100) + '% 100%';
      overText = u > 0.9;
    }
    cursor.style.transform = 'translate(' + mouse.x + 'px,' + mouse.y + 'px)';
    var p = cursor.firstElementChild;
    p.setAttribute('d', overText ? 'M1 1H4.5L5.5 2L6.5 1H10M5.5 2V17M1 18H4.5L5.5 17L6.5 18H10' : 'M1 1V15L4.5 12L7 18L9.5 17L7 11H10Z');
    p.setAttribute('fill', overText ? 'none' : '#fff');
    p.setAttribute('stroke', overText ? '#8b1a1a' : '#111');
    p.setAttribute('stroke-width', overText ? 1.6 : 1.1);
  }

  function speak(dt) {
    var spoken = Math.floor((elapsed - 300) / 300);
    var talking = spoken >= 0 && spoken < words.length;
    var shown = words.slice(0, clamp(spoken + 1, 0, words.length)).slice(-11).join(' ');
    var html = shown && elapsed < words.length * 300 + 1700 ? '<span><b>' + (who === 'K' ? 'Konsultan Statify' : 'Anda') + ':</b> ' + shown + '</span>' : '';
    if (html !== caption) cc.innerHTML = caption = html;
    var volume = talking ? Math.abs(Math.sin(clock / 90) * Math.sin(clock / 230)) : 0;
    [[tileK, 'K'], [tileC, 'C']].forEach(function (t) {
      var on = talking && who === t[1], lv = t[0].querySelector('.mt-lv');
      t[0].classList.toggle('talking', on);
      lv.setAttribute('y', 9 - (on ? 8 * volume : 0));
      lv.setAttribute('height', on ? 8 * volume : 0);
    });
    if (mascot) mascot.talk(who === 'K' ? volume : 0);
  }

  var visible = true, raf = 0;
  function frame(now) {
    var dt = last ? Math.min(50, now - last) : 16; last = now;
    clock += dt; elapsed += dt;
    if (elapsed > length) next();
    drive(clock, dt);
    speak(dt);
    raf = visible ? requestAnimationFrame(frame) : 0;
    if (!raf) last = 0;
  }

  next();
  drive(0, 16);
  if (reduce) {
    /* Tanpa gerak: tampilkan satu momen yang sudah jadi */
    target.style.backgroundSize = '100% 100%';
    cc.innerHTML = '<span><b>Konsultan Statify:</b> ' + SCRIPT[0][2] + '</span>';
    return;
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }).observe(view);
  }
  raf = requestAnimationFrame(frame);
})();
