/* Dispositivi touch: classe .touch su <html>; il listener vuoto attiva :active su iPhone,
   così le icone social si colorano nel momento in cui si toccano */
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) document.documentElement.classList.add('touch');
document.addEventListener('touchstart', function () {}, { passive: true });

/* site.js — menu per cellulare e selettore lingua */
(function () {
  document.querySelectorAll('.js-header').forEach(function (h) {
    var t = h.querySelector('.menu-toggle');
    if (!t) return;
    t.addEventListener('click', function () {
      var open = h.classList.toggle('open');
      t.setAttribute('aria-expanded', open);
    });
    h.querySelectorAll('nav a').forEach(function (a) {
      if (a.parentNode.classList && a.parentNode.classList.contains('dd')) return;
      a.addEventListener('click', function () {
        h.classList.remove('open');
        t.setAttribute('aria-expanded', 'false');
      });
    });
  });
  document.querySelectorAll('.lang-switch').forEach(function (s) {
    var b = s.querySelector('.lang-btn');
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = s.classList.toggle('open');
      b.setAttribute('aria-expanded', open);
    });
  });
  document.addEventListener('click', function () {
    document.querySelectorAll('.lang-switch.open').forEach(function (s) {
      s.classList.remove('open');
      s.querySelector('.lang-btn').setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.lang-switch.open, .js-header.open').forEach(function (el) { el.classList.remove('open'); });
  });

  /* Link a una sezione (es. opere.html#arcani-maggiori): quando la pagina ha finito di caricare,
     riporta la vista sulla sezione giusta anche se le immagini sopra hanno cambiato l'altezza */
  function goToHash() {
    if (!location.hash) return;
    var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) t.scrollIntoView({ block: 'start' });
  }
  window.addEventListener('load', function () { setTimeout(goToHash, 50); });
})();

/* Invio dei moduli (Contatti e Newsletter).
   Con la chiave Web3Forms il messaggio arriva direttamente nella mail di Francesca
   e chi scrive vede la conferma sulla pagina. Senza chiave si apre il programma di posta. */
var WEB3FORMS_KEY = 'c7d3a8ff-1bd2-4034-9028-22c1aad0d8ad';
var SITE_MAIL = 'cortonaitalianpainter@gmail.com';
(function () {
  var M = {
    it: { ok: 'Grazie! Il messaggio è stato inviato. Ti risponderò al più presto.', okNews: 'Grazie! Iscrizione ricevuta.', err: 'Invio non riuscito. Scrivimi direttamente a ', sending: 'Invio in corso…',
          nl: ['Iscrizione alla newsletter', 'Vorrei iscrivermi alla newsletter.\nLa mia email: '] },
    en: { ok: 'Thank you! Your message has been sent. I will reply as soon as possible.', okNews: 'Thank you! You are subscribed.', err: 'Sending failed. Please write to me directly at ', sending: 'Sending…',
          nl: ['Newsletter subscription', 'I would like to subscribe to the newsletter.\nMy email: '] },
    fr: { ok: 'Merci ! Votre message a bien été envoyé. Je vous répondrai au plus vite.', okNews: 'Merci ! Inscription reçue.', err: 'L’envoi a échoué. Écrivez-moi directement à ', sending: 'Envoi en cours…',
          nl: ['Inscription à la newsletter', 'Je souhaite m’inscrire à la newsletter.\nMon e-mail : '] },
    pt: { ok: 'Obrigada! A sua mensagem foi enviada. Responderei o mais breve possível.', okNews: 'Obrigada! Inscrição recebida.', err: 'O envio falhou. Escreva-me diretamente para ', sending: 'A enviar…',
          nl: ['Inscrição na newsletter', 'Gostaria de me inscrever na newsletter.\nMeu e-mail: '] },
    de: { ok: 'Danke! Deine Nachricht wurde gesendet. Ich antworte so bald wie möglich.', okNews: 'Danke! Anmeldung erhalten.', err: 'Senden fehlgeschlagen. Schreib mir direkt an ', sending: 'Wird gesendet…',
          nl: ['Newsletter-Anmeldung', 'Ich möchte den Newsletter abonnieren.\nMeine E-Mail: '] },
    zh: { ok: '谢谢！您的消息已发送，我会尽快回复。', okNews: '谢谢！订阅成功。', err: '发送失败，请直接写信至 ', sending: '发送中…',
          nl: ['订阅简报', '我想订阅简报。\n我的邮箱：'] }
  };
  var lang = (document.documentElement.lang || 'it').slice(0, 2);
  var t = M[lang] || M.it;

  function note(form, text, isErr) {
    var p = form.parentNode.querySelector('.form-note');
    if (!p) { p = document.createElement('p'); p.className = 'form-note'; p.setAttribute('role', 'status'); form.parentNode.insertBefore(p, form.nextSibling); }
    p.textContent = text;
    if (isErr) { var a = document.createElement('a'); a.href = 'mailto:' + SITE_MAIL; a.textContent = SITE_MAIL; p.appendChild(a); }
    p.classList.toggle('is-error', !!isErr);
  }

  /* subject: oggetto della mail; fields: dati del modulo; mailBody: testo per il programma di posta */
  window.cfSend = function (form, subject, fields, mailBody, okText) {
    if (!WEB3FORMS_KEY) {
      window.location.href = 'mailto:' + SITE_MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(mailBody);
      return;
    }
    var btn = form.querySelector('[type="submit"]');
    if (btn) btn.disabled = true;
    note(form, t.sending);
    var data = { access_key: WEB3FORMS_KEY, subject: subject, from_name: 'Sito cortonafrancesca.it', lingua: lang };
    for (var k in fields) data[k] = fields[k];
    fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data)
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r.success) throw new Error(r.message);
      form.reset(); form.style.display = 'none'; note(form, okText || t.ok);
    }).catch(function () {
      if (btn) btn.disabled = false; note(form, t.err, true);
    });
  };

  /* Resta in Contatto (newsletter) */
  document.querySelectorAll('.newsletter form, form.newsletter-form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = f.querySelector('input[type="email"]');
      if (!m || !m.value) return;
      window.cfSend(f, t.nl[0], { email: m.value, messaggio: t.nl[1] + m.value }, t.nl[1] + m.value, t.okNews);
    });
  });
})();


/* Menu a tendina "Opere": su computer si apre col mouse, su telefono col primo tocco */
(function () {
  var mobile = window.matchMedia('(max-width:1024px)');
  document.querySelectorAll('.dd').forEach(function (d) {
    var link = d.querySelector(':scope > a'), btn = d.querySelector('.dd-toggle');
    function set(o) { d.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!d.classList.contains('open')); });
    link.addEventListener('click', function (e) {
      if (mobile.matches) { e.preventDefault(); set(!d.classList.contains('open')); }
    });
    d.addEventListener('mouseleave', function () { if (!mobile.matches) set(false); });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.dd.open').forEach(function (d) {
      if (!d.contains(e.target)) { d.classList.remove('open'); d.querySelector('.dd-toggle').setAttribute('aria-expanded', 'false'); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.querySelectorAll('.dd.open').forEach(function (d) { d.classList.remove('open'); d.querySelector('.dd-toggle').setAttribute('aria-expanded', 'false'); });
  });

  /* Ingrandimento: link con classe zoom-img aprono l'immagine grande sopra la pagina */
  document.querySelectorAll('a.zoom-img').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var box = document.createElement('div');
      box.className = 'zoom-box';
      box.setAttribute('role', 'dialog');
      var row = a.closest('[data-close]');
      var btn = document.createElement('button');
      btn.type = 'button'; btn.textContent = '×';
      btn.setAttribute('aria-label', row ? row.getAttribute('data-close') : 'Chiudi');
      var img = document.createElement('img');
      img.src = a.getAttribute('href'); img.alt = a.getAttribute('data-cap') || '';
      var cap = document.createElement('p'); cap.textContent = a.getAttribute('data-cap') || '';
      box.appendChild(btn); box.appendChild(img); box.appendChild(cap);
      function close() { box.remove(); document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; a.focus(); }
      function onKey(ev) { if (ev.key === 'Escape') close(); }
      box.addEventListener('click', function (ev) { if (ev.target !== img) close(); });
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
      document.body.appendChild(box); btn.focus();
    });
  });
})();

/* Protezione immagini: blocca tasto destro e trascinamento sulle immagini */
(function(){
  function isImg(t){return t && (t.tagName==='IMG' || (t.closest && t.closest('.zoom-box,.lightbox,.work,.zoom-img')));}
  document.addEventListener('contextmenu',function(e){ if(isImg(e.target)) e.preventDefault(); },{capture:true});
  document.addEventListener('dragstart',function(e){ if(e.target && e.target.tagName==='IMG') e.preventDefault(); },{capture:true});
})();

/* Natale: si accende da solo dal 1° dicembre al 7 gennaio (ora del visitatore).
   Anteprima in qualsiasi giorno: aggiungi ?natale all'indirizzo; ?natale=0 la spegne. */
(function () {
  var q = location.search, on;
  try {
    if (/[?&]natale=0\b/.test(q)) sessionStorage.removeItem('natale');
    else if (/[?&]natale\b/.test(q)) sessionStorage.setItem('natale', '1');
    on = sessionStorage.getItem('natale') === '1';
  } catch (e) { on = /[?&]natale\b/.test(q) && !/[?&]natale=0\b/.test(q); }
  var d = new Date(), m = d.getMonth(), g = d.getDate();
  if (!on && !(m === 11 || (m === 0 && g <= 7))) return;

  var lang = (document.documentElement.lang || 'it').slice(0, 2);
  var T = {
    it: { wish: 'Tanti auguri di', greet: 'Buone Feste', card: 'Per Natale, regala un’opera originale.', note: 'Regala un’opera a Natale: scrivimi, la scegliamo insieme.', cta: 'Scrivimi', close: 'Chiudi' },
    en: { wish: 'Warmest wishes and', greet: 'Season’s Greetings', card: 'This Christmas, give an original work of art.', note: 'Give a work of art this Christmas: write to me and we will choose it together.', cta: 'Write to me', close: 'Close' },
    de: { wish: 'Herzliche Grüße und', greet: 'Frohe Festtage', card: 'Zu Weihnachten ein Originalwerk verschenken.', note: 'Verschenken Sie Kunst zu Weihnachten: Schreiben Sie mir, wir wählen gemeinsam aus.', cta: 'Schreiben Sie mir', close: 'Schließen' },
    fr: { wish: 'Meilleurs vœux et', greet: 'Joyeuses fêtes', card: 'Pour Noël, offrez une œuvre originale.', note: 'Offrez une œuvre à Noël : écrivez-moi, nous la choisirons ensemble.', cta: 'Écrivez-moi', close: 'Fermer' },
    pt: { wish: 'Muitas felicidades e', greet: 'Boas Festas', card: 'Neste Natal, ofereça uma obra original.', note: 'Ofereça uma obra neste Natal: escreva-me, escolhemos juntos.', cta: 'Escreva-me', close: 'Fechar' },
    zh: { wish: '衷心祝福', greet: '节日快乐', card: '圣诞佳节，赠送一件原创艺术作品。', note: '圣诞节送一件艺术作品：请联系我，我们一起挑选。', cta: '联系我', close: '关闭' }
  }[lang] || null;
  if (!T) return;
  var root = document.documentElement;
  root.classList.add('natale');
  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = (document.querySelector('script[src*="site.js"]').getAttribute('src').replace(/site\.js.*$/, '')) + 'natale.css?v=20261130b';
  document.head.appendChild(css);

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  ready(function () {
    // augurio nel primo schermo della home
    var sub = document.querySelector('.hero .hero-subtitle');
    if (sub) {
      var g = document.createElement('p'); g.className = 'xm-greet';
      g.innerHTML = '<small></small><strong></strong>';
      g.querySelector('small').textContent = T.wish;
      g.querySelector('strong').textContent = T.greet;
      sub.parentNode.insertBefore(g, sub);
    }
    // fiocco rosso appoggiato sul bordo alto del quadro della home
    var frame = document.querySelector('.glow');
    if (frame) {
      var bow = document.createElement('div'); bow.className = 'xm-bow'; bow.setAttribute('aria-hidden', 'true');
      bow.innerHTML = '<svg viewBox="0 0 200 130"><defs><linearGradient id="xmR" x2="0" y2="1"><stop stop-color="#f0303f"/><stop offset="1" stop-color="#8d0a1c"/></linearGradient></defs><g fill="url(#xmR)" stroke="#e8b94f" stroke-width="2" stroke-linejoin="round"><path d="M92 52 56 124 78 112 88 130 108 58Z"/><path d="M108 52 144 124 122 112 112 130 92 58Z"/><path d="M100 48C70 2 14-4 8 22c-6 34 4 60 22 62 26 2 52-16 70-36Z"/><path d="M100 48c30-46 86-52 92-26 6 34-4 60-22 62-26 2-52-16-70-36Z"/><rect x="84" y="32" width="32" height="34" rx="10"/></g><g fill="none" stroke="#6d0513" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M82 46C60 36 40 34 26 42M118 46c22-10 42-12 56-4"/></g></svg>';
      frame.insertBefore(bow, frame.firstChild);
    }
    // ghirlanda di abete con palline e lucine sotto il menu
    var head = document.querySelector('header.js-header');
    if (head) {
      var gl = document.createElement('div'); gl.className = 'xm-garland'; gl.setAttribute('aria-hidden', 'true');
      head.appendChild(gl);
      var lastW = 0;
      var draw = function () {
        var w = document.documentElement.clientWidth; if (w === lastW) return; lastW = w;
        var n = Math.max(2, Math.round(w / 300)), L = w / n, sag = 30, seed = 7, needles = ['', '', ''], lights = '', balls = '', i, k;
        function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
        for (i = 0; i <= w; i += 2.5) {
          var t = (i % L) / L, y = 10 + sag * 4 * t * (1 - t);
          for (k = 0; k < 2; k++) {
            var an = rnd() * 6.28, len = 9 + rnd() * 11;
            needles[Math.floor(rnd() * 3)] += 'M' + i.toFixed(1) + ' ' + y.toFixed(1) + 'l' + (Math.cos(an) * len).toFixed(1) + ' ' + (Math.sin(an) * len * .8).toFixed(1);
          }
        }
        var ball = function (x, y, r, c) {
          balls += '<path d="M' + x + ' ' + (y - r - 8) + 'v8" stroke="#e8b94f"/><rect x="' + (x - 3) + '" y="' + (y - r - 3) + '" width="6" height="5" fill="#e8b94f"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#xm' + c + ')"/>';
        };
        for (i = 0; i < n; i++) {
          ball(i * L + L * .5, 64, 13, 'B'); ball(i * L + L * .28, 52, 10, ['G', 'A'][i % 2]); ball(i * L + L * .72, 52, 10, ['V', 'P'][i % 2]);
          if (i) balls += i % 2
            ? '<g transform="translate(' + (i * L - 6) + ' 62)" fill="none" stroke-width="7"><path d="M0 0v-26a8 8 0 0 1 16 0v5" stroke="#fff" stroke-linecap="round"/><path d="M0 0v-26a8 8 0 0 1 16 0v5" stroke="#e2182f" stroke-dasharray="5 6"/></g>'
            : '<path transform="translate(' + (i * L) + ' 44)" d="M0-20 5.6-7.700 19-6.200 9 3 11.800 16.200 0 9.500-11.800 16.200-9 3-19-6.200-5.600-7.700Z" fill="#ffd24a" stroke="#fff3c4"/>';
          for (k = 1; k < 10; k++) {
            var u = k / 10;
            lights += '<circle class="l' + (k % 3) + '" cx="' + (i * L + u * L) + '" cy="' + (12 + sag * 4 * u * (1 - u) + (k % 2 ? 6 : -4)) + '" r="3" fill="' + ['#ffe29a', '#ff5a5f', '#6fd6ff'][k % 3] + '"/>';
          }
        }
        gl.innerHTML = '<svg width="' + w + '" height="84" viewBox="0 0 ' + w + ' 84"><defs><radialGradient id="xmB" cx=".35" cy=".3" r=".75"><stop stop-color="#ff8a86"/><stop offset=".35" stop-color="#d8172b"/><stop offset="1" stop-color="#6d0513"/></radialGradient><radialGradient id="xmG" cx=".35" cy=".3" r=".75"><stop stop-color="#fff3c4"/><stop offset=".4" stop-color="#e3ac3c"/><stop offset="1" stop-color="#7d5410"/></radialGradient>' + [['A', '#a8e4ff', '#1596e0', '#07427a'], ['V', '#b5f5c8', '#1fb457', '#08502a'], ['P', '#ffc4e1', '#f0388f', '#7d0c48']].map(function (c) { return '<radialGradient id="xm' + c[0] + '" cx=".35" cy=".3" r=".75"><stop stop-color="' + c[1] + '"/><stop offset=".4" stop-color="' + c[2] + '"/><stop offset="1" stop-color="' + c[3] + '"/></radialGradient>'; }).join('') + '</defs><g fill="none" stroke-width="1.6" stroke-linecap="round"><path stroke="#0f3d22" d="' + needles[0] + '"/><path stroke="#1d6538" d="' + needles[1] + '"/><path stroke="#38864f" d="' + needles[2] + '"/></g>' + balls + '<g class="xm-lights">' + lights + '</g></svg>';
      };
      draw(); addEventListener('resize', draw);
      var fade = function () { gl.classList.toggle('off', window.scrollY > 20); };
      addEventListener('scroll', fade, { passive: true }); fade();
    }
    // scena illustrata: albero, regali e pupazzo di neve pittore (sotto il primo schermo della home e in fondo a ogni pagina)
    var SCENE = '<svg viewBox="-600 -12 2400 312" preserveAspectRatio="xMidYMax slice"><path transform="translate(-600 0) scale(2 1)" d="M0 210Q200 120 430 200T860 190T1200 170V300H0Z" fill="#9fcdf0"/><g transform="translate(70 225) scale(0.62)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(168 222) scale(0.45)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(1140 215) scale(0.65)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(1060 215) scale(0.42)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(690 218) scale(0.4)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(-530 240) scale(0.7)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(-420 235) scale(0.46)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(-270 232) scale(0.62)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(-90 226) scale(0.5)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(1290 232) scale(0.55)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(1450 240) scale(0.72)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(1570 236) scale(0.45)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><g transform="translate(1720 236) scale(0.64)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/></g><path transform="translate(-600 0) scale(2 1)" d="M0 240Q260 190 560 238T1200 225V300H0Z" fill="#fff"/><path transform="translate(-600 0) scale(2 1)" d="M0 272Q300 236 640 270T1200 260V300H0Z" fill="#e3f1fb"/><g transform="translate(480 262) scale(0.98)"><rect x="-12" y="-24" width="24" height="30" fill="#7a431d"/><path d="M0 -125L95 -20Q71.25 -10 47.5 -20T0 -20T-47.5 -20T-95 -20Z" fill="#12803f"/><path d="M0 -125L32 -89Q14 -98 0 -83T-32 -89Z" fill="#fff" opacity=".92"/><path d="M0 -185L76 -85Q57.0 -75 38.0 -85T0 -85T-38.0 -85T-76 -85Z" fill="#189a4c"/><path d="M0 -185L26 -151Q11 -159 0 -145T-26 -151Z" fill="#fff" opacity=".92"/><path d="M0 -240L54 -145Q40.5 -135 27.0 -145T0 -145T-27.0 -145T-54 -145Z" fill="#22b45c"/><path d="M0 -240L18 -208Q8 -215 0 -202T-18 -208Z" fill="#fff" opacity=".92"/><circle cx="-58" cy="-36" r="8" fill="#ff3145"/><circle cx="-60.5" cy="-39" r="2.2" fill="#fff" opacity=".8"/><circle cx="-20" cy="-44" r="8" fill="#ffd24a"/><circle cx="-22.5" cy="-47" r="2.2" fill="#fff" opacity=".8"/><circle cx="22" cy="-34" r="8" fill="#2fb7ff"/><circle cx="19.5" cy="-37" r="2.2" fill="#fff" opacity=".8"/><circle cx="60" cy="-38" r="8" fill="#ff6fb5"/><circle cx="57.5" cy="-41" r="2.2" fill="#fff" opacity=".8"/><circle cx="-42" cy="-96" r="8" fill="#ff3145"/><circle cx="-44.5" cy="-99" r="2.2" fill="#fff" opacity=".8"/><circle cx="0" cy="-92" r="8" fill="#ffd24a"/><circle cx="-2.5" cy="-95" r="2.2" fill="#fff" opacity=".8"/><circle cx="42" cy="-98" r="8" fill="#2fb7ff"/><circle cx="39.5" cy="-101" r="2.2" fill="#fff" opacity=".8"/><circle cx="-24" cy="-150" r="8" fill="#ff6fb5"/><circle cx="-26.5" cy="-153" r="2.2" fill="#fff" opacity=".8"/><circle cx="24" cy="-152" r="8" fill="#ff3145"/><circle cx="21.5" cy="-155" r="2.2" fill="#fff" opacity=".8"/><polygon points="0.0,-270.0 6.3,-254.7 22.8,-253.4 10.3,-242.7 14.1,-226.6 0.0,-235.2 -14.1,-226.6 -10.3,-242.7 -22.8,-253.4 -6.3,-254.7" fill="#ffd24a"/></g><g><rect x="285" y="206" width="74" height="58" rx="3" fill="#1fa7e8"/><rect x="280" y="198" width="84" height="18" rx="3" fill="#1fa7e8"/><rect x="280" y="212" width="84" height="4" opacity=".18"/><rect x="315.0" y="198" width="14" height="66" fill="#ffd24a"/><path d="M322.0 198c-10-26-38-26-32-8 3 8 20 10 32 8c10-26 38-26 32-8-3 8-20 10-32 8Z" fill="#ffd24a"/></g><g><rect x="345" y="232" width="58" height="40" rx="3" fill="#ff4fa0"/><rect x="340" y="224" width="68" height="18" rx="3" fill="#ff4fa0"/><rect x="340" y="238" width="68" height="4" opacity=".18"/><rect x="367.0" y="224" width="14" height="48" fill="#fff"/><path d="M374.0 224c-10-26-38-26-32-8 3 8 20 10 32 8c10-26 38-26 32-8-3 8-20 10-32 8Z" fill="#fff"/></g><g><rect x="550" y="206" width="84" height="62" rx="3" fill="#e2182f"/><rect x="545" y="198" width="94" height="18" rx="3" fill="#e2182f"/><rect x="545" y="212" width="94" height="4" opacity=".18"/><rect x="585.0" y="198" width="14" height="70" fill="#ffd24a"/><path d="M592.0 198c-10-26-38-26-32-8 3 8 20 10 32 8c10-26 38-26 32-8-3 8-20 10-32 8Z" fill="#ffd24a"/></g><g><rect x="625" y="232" width="56" height="42" rx="3" fill="#8e44e0"/><rect x="620" y="224" width="66" height="18" rx="3" fill="#8e44e0"/><rect x="620" y="238" width="66" height="4" opacity=".18"/><rect x="646.0" y="224" width="14" height="50" fill="#ffd24a"/><path d="M653.0 224c-10-26-38-26-32-8 3 8 20 10 32 8c10-26 38-26 32-8-3 8-20 10-32 8Z" fill="#ffd24a"/></g><g><rect x="395" y="242" width="48" height="34" rx="3" fill="#ffb61e"/><rect x="390" y="234" width="58" height="18" rx="3" fill="#ffb61e"/><rect x="390" y="248" width="58" height="4" opacity=".18"/><rect x="412.0" y="234" width="14" height="42" fill="#e2182f"/><path d="M419.0 234c-10-26-38-26-32-8 3 8 20 10 32 8c10-26 38-26 32-8-3 8-20 10-32 8Z" fill="#e2182f"/></g><g transform="translate(240 268) rotate(-12)" fill="none" stroke-linecap="round"><path d="M0 0V-66a17 17 0 0 1 34 0v10" stroke="#fff" stroke-width="13"/><path d="M0 0V-66a17 17 0 0 1 34 0v10" stroke="#e2182f" stroke-width="13" stroke-dasharray="9 12" stroke-linecap="butt"/></g><g transform="translate(862 262)"><ellipse cy="4" rx="80" ry="10" fill="#b9d6ee"/><circle cy="-48" r="56" fill="#fff"/><circle cy="-128" r="42" fill="#fff"/><path d="M30-20A56 56 0 0 1-40-5 60 60 0 0 0 45-80Z" fill="#dcecf8"/><path d="M-48-74-92-104M46-74 92-118" stroke="#7a431d" stroke-width="7" stroke-linecap="round"/><path d="M-38-104Q0-82 38-104L36-88Q0-66-36-88Z" fill="#e2182f"/><path d="M14-84 34-82 40-34 20-36Z" fill="#e2182f"/><path d="M22-64 38-62M24-50 39-48" stroke="#ffd24a" stroke-width="5"/><circle cx="-15" cy="-138" r="5" fill="#222"/><circle cx="15" cy="-138" r="5" fill="#222"/><path d="M0-130 40-122 0-118Z" fill="#ff8a1f"/><path d="M-20-112Q-6-100 12-108" fill="none" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><circle cx="-26" cy="-122" r="6" fill="#ff9db0"/><circle cy="-56" r="5" fill="#222"/><circle cy="-34" r="5" fill="#222"/><path d="M-44-154Q-40-206 12-204 52-196 66-158 44-176 40-154Z" fill="#e2182f"/><rect x="-48" y="-162" width="96" height="18" rx="9" fill="#fff"/><circle cx="66" cy="-154" r="12" fill="#fff"/><path d="M-92-104c-34-26-74 6-58 36 12 22 30 4 44 12s34-26 14-48Z" fill="#c98a4b"/><circle cx="-132" cy="-92" r="8" fill="#ff3145"/><circle cx="-112" cy="-100" r="8" fill="#2fb7ff"/><circle cx="-136" cy="-70" r="8" fill="#ffd24a"/><circle cx="-100" cy="-78" r="8" fill="#2ecc71"/><path d="M84-92 112-168" stroke="#e8b94f" stroke-width="7" stroke-linecap="round"/><path d="M106-166Q112-190 126-204 128-182 118-162Z" fill="#ff4fa0"/></g><g transform="translate(-480 8)"><g><rect x="285" y="206" width="74" height="58" rx="3" fill="#e2182f"/><rect x="280" y="198" width="84" height="18" rx="3" fill="#e2182f"/><rect x="280" y="212" width="84" height="4" opacity=".18"/><rect x="315.0" y="198" width="14" height="66" fill="#ffd24a"/><path d="M322.0 198c-10-26-38-26-32-8 3 8 20 10 32 8c10-26 38-26 32-8-3 8-20 10-32 8Z" fill="#ffd24a"/></g></g><g transform="translate(1030 8)"><g><rect x="285" y="206" width="74" height="58" rx="3" fill="#8e44e0"/><rect x="280" y="198" width="84" height="18" rx="3" fill="#8e44e0"/><rect x="280" y="212" width="84" height="4" opacity=".18"/><rect x="315.0" y="198" width="14" height="66" fill="#ffd24a"/><path d="M322.0 198c-10-26-38-26-32-8 3 8 20 10 32 8c10-26 38-26 32-8-3 8-20 10-32 8Z" fill="#ffd24a"/></g></g></svg>';
    function scene() { var v = document.createElement('div'); v.className = 'xm-scene'; v.setAttribute('aria-hidden', 'true'); v.innerHTML = SCENE; return v; }
    var hero = document.querySelector('.hero--glow'), end = document.querySelector('footer');
    if (hero) hero.parentNode.insertBefore(scene(), hero.nextSibling);
    if (end) end.parentNode.insertBefore(scene(), end);
    // augurio in fondo alla pagina
    var foot = document.querySelector('footer');
    if (foot) {
      var f = document.createElement('p'); f.className = 'xm-foot';
      f.innerHTML = '<span aria-hidden="true">✦</span><em></em><span aria-hidden="true">✦</span>';
      f.querySelector('em').textContent = T.wish + ' ' + T.greet + ' · Cortona Francesca';
      foot.insertBefore(f, foot.firstChild);
    }
    // biglietto in basso (non nella pagina contatti); chiuso resta chiuso per tutta la visita
    var closed = false; try { closed = sessionStorage.getItem('natale-card') === 'x'; } catch (e) {}
    if (!closed && !/contatti\.html/.test(location.pathname)) {
      var c = document.createElement('aside'); c.className = 'xm-card'; c.setAttribute('aria-label', T.greet);
      c.innerHTML = '<span class="xm-star" aria-hidden="true">✦</span><div><p></p><a href="contatti.html"></a></div><button type="button" class="xm-x">×</button>';
      c.querySelector('p').textContent = T.card;
      c.querySelector('a').textContent = T.cta + ' →';
      c.querySelector('.xm-x').setAttribute('aria-label', T.close);
      c.querySelector('.xm-x').addEventListener('click', function () {
        c.classList.remove('show'); setTimeout(function () { c.remove(); }, 600);
        try { sessionStorage.setItem('natale-card', 'x'); } catch (e) {}
      });
      document.body.appendChild(c);
      // compare quando si comincia a scorrere, così non copre il primo schermo
      var shown = false;
      function reveal() {
        if (shown || window.scrollY < innerHeight * .5) return;
        shown = true; c.classList.add('show'); removeEventListener('scroll', reveal);
      }
      addEventListener('scroll', reveal, { passive: true }); reveal();
    }
    // contatti: il modulo diventa una letterina (francobollo, frase, sigillo); i campi restano gli stessi
    var form = document.querySelector('.contact #contact-form');
    if (form) {
      var box = form.parentNode; box.classList.add('xm-letter');
      var st = document.createElement('div'); st.className = 'xm-stamp'; st.setAttribute('aria-hidden', 'true');
      st.innerHTML = '<svg viewBox="0 0 80 96"><rect x="3" y="3" width="74" height="90" fill="#8d0a1c" stroke="#fff6e4" stroke-width="6" stroke-dasharray="5 4"/><rect x="5" y="5" width="70" height="86" fill="#fff6e4"/><rect x="10" y="10" width="60" height="76" fill="#b3122a"/><rect x="36" y="70" width="8" height="10" fill="#7a431d"/><path d="M40 40 62 70H18Z" fill="#12803f"/><path d="M40 28 57 54H23Z" fill="#189a4c"/><path d="M40 18 52 38H28Z" fill="#22b45c"/><circle cx="33" cy="63" r="3" fill="#ffd24a"/><circle cx="48" cy="62" r="3" fill="#ff6fb5"/><circle cx="40" cy="47" r="3" fill="#2fb7ff"/><path d="M40 10l2 5 5 .4-4 3.300 1.400 5-4.400-2.800-4.400 2.800 1.400-5-4-3.300 5-.4Z" fill="#ffd24a"/></svg>';
      var nt = document.createElement('p'); nt.className = 'xm-note'; nt.textContent = T.note;
      var se = document.createElement('div'); se.className = 'xm-seal'; se.setAttribute('aria-hidden', 'true'); se.textContent = '✦';
      box.insertBefore(st, box.firstChild); box.insertBefore(nt, form); box.appendChild(se);
    }
    // neve di luce: fiocchi bianchi e scintille d'oro, leggera e lenta
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.createElement('canvas'); cv.className = 'xm-snow'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var x = cv.getContext('2d'), W, H, dpr, F = [], run = true;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(70, Math.round(W * H / 22000));
      while (F.length < n) F.push(mk(true)); F.length = n;
    }
    function mk(any) {
      var gold = Math.random() < .4;
      return { x: Math.random() * W, y: any ? Math.random() * H : -8, r: gold ? .7 + Math.random() * 1.4 : 1 + Math.random() * 2.2,
        v: .25 + Math.random() * .7, s: Math.random() * 6.28, w: .3 + Math.random() * .6, gold: gold, a: .35 + Math.random() * .5 };
    }
    size(); addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { run = !document.hidden; if (run) requestAnimationFrame(loop); });
    function loop() {
      if (!run) return;
      x.clearRect(0, 0, W, H);
      for (var i = 0; i < F.length; i++) {
        var p = F[i];
        p.y += p.v; p.s += .012; p.x += Math.sin(p.s) * p.w * .5;
        if (p.y > H + 8) F[i] = p = mk(false);
        var tw = p.gold ? .55 + .45 * Math.sin(p.s * 4) : 1;
        var gr = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        if (p.gold) { gr.addColorStop(0, 'rgba(255,226,150,' + (p.a * tw) + ')'); gr.addColorStop(1, 'rgba(228,181,75,0)'); }
        else { gr.addColorStop(0, 'rgba(255,255,255,' + p.a + ')'); gr.addColorStop(.45, 'rgba(255,255,255,' + (p.a * .45) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
        x.fillStyle = gr; x.beginPath(); x.arc(p.x, p.y, p.r * 3, 0, 6.3); x.fill();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  });
})();
