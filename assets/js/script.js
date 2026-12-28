/*
 * OudAura Perfumes — Website #42 of the 100 Websites Challenge
 * Built by Abdullah Mahmood.
 *
 * Shared behaviour for all 6 pages (index, fragrances, gallery,
 * order, about, contact). Every feature is guarded: a page simply
 * skips the features it does not contain, so one file serves the
 * whole site. No backend: orders show an on-page confirmation only,
 * built with textContent (no innerHTML for user input).
 */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }
  function rs(n) { return 'Rs. ' + Number(n).toLocaleString('en-PK'); }

  /* --- Mobile menu ----------------------------------------------------- */
  var menuBtn = $('menuBtn'), navLinks = $('navLinks');
  on(menuBtn, 'click', function () {
    var open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  on(navLinks, 'click', function (e) {
    if (e.target.tagName === 'A') {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  /* --- Filter (fragrances page: by family) */
  var svcGrid = $('svcGrid'), filterNote = $('filterNote');
  var filterBtns = document.querySelectorAll('.filter-btn');
  if (svcGrid && filterBtns.length) {
    var isExperts = svcGrid.classList.contains('team-grid');
    var itemSel = isExperts ? '.doc' : '.svc';
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var f = btn.getAttribute('data-filter');
        var shown = 0;
        svcGrid.querySelectorAll(itemSel).forEach(function (card) {
          var cats = (card.getAttribute('data-cat') || '').split(' ');
          var show = f === 'all' || cats.indexOf(f) > -1;
          card.style.display = show ? '' : 'none';
          if (show) shown++;
        });
        if (filterNote) {
          if (isExperts) {
            filterNote.textContent = f === 'all'
              ? 'Showing all 3 fragrance experts — every one offers free scent advice before you order.'
              : 'Showing ' + shown + ' expert' + (shown === 1 ? '' : 's') +
                ' for ' + btn.textContent.trim() + ' — every one offers free scent advice before you order.';
          } else {
            filterNote.textContent = f === 'all'
              ? 'Showing all 9 fragrances — every price is fixed, with no hidden charges.'
              : 'Showing ' + shown + ' fragrance' + (shown === 1 ? '' : 's') +
                ' in ' + btn.textContent.trim() + ' — every price is fixed, with no hidden charges.';
          }
        }
      });
    });
  }

  /* --- Order form + live estimate + reference + WhatsApp ------------- */
  var svcPick = $('svcPick'), styPick = $('sizePick'), delPick = $('delPick'), addonPick = $('addonPick');
  var clientName = $('clientName'), phone = $('phone');
  var bookDate = $('bookDate'), bookTime = $('bookTime');
  var sumSvc = $('sumSvc'), sumSty = $('sumSty'), sumDel = $('sumDel'), sumWhen = $('sumWhen');
  var sumDelFee = $('sumDelFee');
  var sumFee = $('sumFee'), sumAddons = $('sumAddons'), sumTotal = $('sumTotal');
  if (svcPick && styPick && delPick && addonPick) {
    var svc = 'Oud Royale', svcFee = 8500;
    var sizeMl = 100, sizeFactor = 1;
    var del = 'Lahore Same-Day', delFee = 200;
    var sty = '100 ml';
    var addons = { giftwrap: false, samples: false, card: false };
    var addonPrices = { giftwrap: 300, samples: 500, card: 200 };
    var addonNames = { giftwrap: 'Gift Wrap', samples: 'Extra Sample Set', card: 'Handwritten Card' };
    var today = new Date();
    if (bookDate) bookDate.min = today.toISOString().split('T')[0];
    function fmtDate(v) {
      if (!v) return 'Select a date';
      var d = new Date(v + 'T00:00:00');
      return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    }
    function price() { return Math.round(svcFee * sizeFactor); }
    function delCost() {
      if (del === 'Store Pickup') return 0;
      if (price() >= 8000) return 0; // free delivery over Rs. 8,000
      return delFee;
    }
    function calc() {
      var addonFee = 0, names = [];
      Object.keys(addons).forEach(function (k) {
        if (addons[k]) { addonFee += addonPrices[k]; names.push(addonNames[k]); }
      });
      return { addonFee: addonFee, names: names, total: price() + delCost() + addonFee };
    }
    function update() {
      var c = calc();
      if (sumSvc) sumSvc.textContent = svc;
      if (sumSty) sumSty.textContent = sty;
      if (sumDel) sumDel.textContent = del;
      if (sumWhen) sumWhen.textContent = bookDate && bookDate.value
        ? fmtDate(bookDate.value) + ' · ' + (bookTime ? bookTime.value : '')
        : 'Select a date';
      if (sumFee) sumFee.textContent = rs(price());
      if (sumDelFee) sumDelFee.textContent = delCost() === 0 ? 'FREE' : rs(delCost());
      if (sumAddons) sumAddons.textContent = c.names.length
        ? c.names.join(', ') + ' · ' + rs(c.addonFee)
        : 'None';
      if (sumTotal) sumTotal.textContent = rs(c.total);
    }
    svcPick.addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      svcPick.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      e.target.classList.add('active');
      svc = e.target.getAttribute('data-svc');
      svcFee = Number(e.target.getAttribute('data-fee'));
      update();
    });
    styPick.addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      styPick.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      e.target.classList.add('active');
      sizeMl = Number(e.target.getAttribute('data-size'));
      sizeFactor = sizeMl === 50 ? 0.5 : 1;
      sty = sizeMl + ' ml';
      update();
    });
    delPick.addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      delPick.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      e.target.classList.add('active');
      del = e.target.textContent.split('·')[0].trim();
      delFee = Number(e.target.getAttribute('data-fee'));
      update();
    });
    addonPick.addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      var key = e.target.getAttribute('data-addon');
      addons[key] = !addons[key];
      e.target.classList.toggle('active', addons[key]);
      update();
    });
    [bookDate, bookTime].forEach(function (el) {
      if (el) el.addEventListener('change', update);
    });
    // Note the expert when arriving from the about page (?expert=ayesha etc.)
    try {
      var q = new URLSearchParams(window.location.search).get('expert');
      var map = { ayesha: 'Ayesha Khan', bilal: 'Bilal Ahmed', sana: 'Sana Raza' };
      if (q && map[q]) {
        var notes = $('notes');
        if (notes && !notes.value) notes.value = 'Recommended by ' + map[q] + '.';
      }
    } catch (err) { /* ignore: preselect is optional */ }
    update();

    // Confirmation messages are built with DOM nodes + textContent only,
    // so anything the visitor types is shown as plain text and can never
    // inject markup into the page.
    function msgEl(tag, text) { var n = document.createElement(tag); if (text != null) n.textContent = text; return n; }
    function msgText(text) { return document.createTextNode(text); }

    var bookForm = $('bookForm');
    if (bookForm) bookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var box = $('successBox');
      box.textContent = '';
      var waWrap = $('waWrap'), waLink = $('waLink');
      if (waWrap) waWrap.hidden = true;
      if (!clientName.value.trim() || !phone.value.trim() || !bookDate.value) {
        box.className = 'success show'; box.style.borderColor = '#d97706'; box.style.background = 'var(--amber-soft)';
        box.appendChild(msgEl('b', '⚠️ Almost there!'));
        box.appendChild(document.createElement('br'));
        box.appendChild(msgText('Please fill in your name, mobile number and a preferred date, then submit again.'));
        box.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
      }
      // Order reference, e.g. OA-7K2Q9A — generated in the browser only.
      var chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', ref = 'OA-';
      for (var i = 0; i < 6; i++) ref += chars[Math.floor(Math.random() * chars.length)];
      var c = calc();
      box.className = 'success show'; box.style.borderColor = '#22a06b'; box.style.background = '';
      box.appendChild(msgEl('b', '✅ Order received!'))
      box.appendChild(document.createElement('br'));
      box.appendChild(msgText('Thank you, ' + clientName.value.trim() + '! Your order for '));
      box.appendChild(msgEl('b', svc));
      box.appendChild(msgText(' ('));
      box.appendChild(msgEl('b', sty));
      box.appendChild(msgText(', ' + del + ') is placed for '));
      box.appendChild(msgEl('b', fmtDate(bookDate.value) + ' at ' + bookTime.value));
      box.appendChild(msgText('. Total (cash on delivery): '));
      box.appendChild(msgEl('b', rs(c.total)));
      box.appendChild(msgText('. Your order reference is '));
      box.appendChild(msgEl('b', ref));
      box.appendChild(msgText('.'));
      box.appendChild(document.createElement('br'));
      box.appendChild(msgText('We will call '));
      box.appendChild(msgEl('b', phone.value.trim()));
      box.appendChild(msgText(' shortly to confirm your order.'))
      // WhatsApp confirmation: opens a pre-filled message to the boutique.
      if (waWrap && waLink) {
        var msg = 'Hello OudAura! I would like to confirm order ' + ref + ': ' +
          svc + ' (' + sty + ', ' + del + ') for ' + fmtDate(bookDate.value) + ' at ' + bookTime.value +
          '. Total: ' + rs(c.total) + '. My name is ' + clientName.value.trim() + '.';
        waLink.href = 'https://wa.me/923004567890?text=' + encodeURIComponent(msg);
        waWrap.hidden = false;
      }
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* --- Contact form (contact page): on-page confirmation only ---------- */
  var contactForm = $('contactForm'), contactResult = $('contactResult');
  if (contactForm && contactResult) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      contactResult.textContent = '';
      var name = $('cName').value.trim(), ph = $('cPhone').value.trim(), msg = $('cMsg').value.trim();
      if (!name || !ph || !msg) {
        contactResult.className = 'success show'; contactResult.style.borderColor = '#d97706';
        contactResult.textContent = 'Please fill in your name, mobile number and message.';
        return;
      }
      contactResult.className = 'success show'; contactResult.style.borderColor = '#22a06b';
      var b = document.createElement('b'); b.textContent = '✅ Inquiry received — thank you, ' + name + '! ';
      contactResult.appendChild(b);
      contactResult.appendChild(document.createTextNode('The boutique will reply to ' + ph + ' during opening hours. To talk now, call 0300 456 7890.'));
    });
  }

  /* --- FAQ accordion (about page) -------------------------------------- */
  document.querySelectorAll('.faq-item button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement, wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(function (i) {
        i.classList.remove('open');
        i.querySelector('button').setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* --- Highlight today's hours (contact page) --------------------------- */
  var day = new Date().getDay();
  document.querySelectorAll('#hoursTable tr[data-day]').forEach(function (tr) {
    if (Number(tr.getAttribute('data-day')) === day) {
      tr.classList.add('today');
      tr.cells[0].innerHTML += ' · <small>Today</small>'; // static label only, no user input
    }
  });

  /* --- Hero status: "Open Now" only during the boutique's own ------- */
  /* opening hours (see the hours table); otherwise closed. Times are   */
  /* minutes after midnight: Mon–Sat 10:00=600 to 21:00=1260,            */
  /* Sun 14:00=840 to 21:00=1260.                                      */
  function openAt(d) {
    var mins = d.getHours() * 60 + d.getMinutes(), dow = d.getDay();
    function within(a, b) { return mins >= a && mins < b; }
    if (dow === 0) return within(840, 1260);                    // Sunday 2:00 PM – 9:00 PM
    return within(600, 1260);                                 // Mon–Sat 10:00 AM – 9:00 PM
  }
  var statusTitle = $('statusTitle'), statusDot = $('statusDot');
  if (statusTitle && statusDot) {
    function updateStatus() {
      var open = openAt(new Date());
      statusTitle.textContent = open ? 'Open Now' : 'Closed — Opens 10:00 AM';
      statusDot.classList.toggle('closed', !open);
    }
    updateStatus();
    setInterval(updateStatus, 60000);
  }
})();
