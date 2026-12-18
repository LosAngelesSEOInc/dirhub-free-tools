/* DirHub free tools · by Los Angeles SEO® · MIT license · https://dirhub.dev/tools · runs entirely in the browser */
(function () {
  'use strict';
  var root = document.querySelector('.ft-app');
  if (!root) return;
  var tool = root.getAttribute('data-tool');
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function copyText(text, btn) {
    var done = function () { var t = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = t; }, 1400); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta);
    }
  }

  /* ---------------- NAP consistency checker ---------------- */
  if (tool === 'nap-consistency-checker') {
    var STATES = { alabama: 'al', alaska: 'ak', arizona: 'az', arkansas: 'ar', california: 'ca', colorado: 'co', connecticut: 'ct', delaware: 'de', florida: 'fl', georgia: 'ga', hawaii: 'hi', idaho: 'id', illinois: 'il', indiana: 'in', iowa: 'ia', kansas: 'ks', kentucky: 'ky', louisiana: 'la', maine: 'me', maryland: 'md', massachusetts: 'ma', michigan: 'mi', minnesota: 'mn', mississippi: 'ms', missouri: 'mo', montana: 'mt', nebraska: 'ne', nevada: 'nv', 'new hampshire': 'nh', 'new jersey': 'nj', 'new mexico': 'nm', 'new york': 'ny', 'north carolina': 'nc', 'north dakota': 'nd', ohio: 'oh', oklahoma: 'ok', oregon: 'or', pennsylvania: 'pa', 'rhode island': 'ri', 'south carolina': 'sc', 'south dakota': 'sd', tennessee: 'tn', texas: 'tx', utah: 'ut', vermont: 'vt', virginia: 'va', washington: 'wa', 'west virginia': 'wv', wisconsin: 'wi', wyoming: 'wy', 'district of columbia': 'dc' };
    var ABBR = { st: 'street', str: 'street', ave: 'avenue', av: 'avenue', blvd: 'boulevard', bl: 'boulevard', rd: 'road', dr: 'drive', ln: 'lane', ct: 'court', pl: 'place', pkwy: 'parkway', hwy: 'highway', sq: 'square', ter: 'terrace', cir: 'circle', ste: 'suite', apt: 'apartment', fl: 'floor', bldg: 'building', unit: 'suite', n: 'north', s: 'south', e: 'east', w: 'west', ne: 'northeast', nw: 'northwest', se: 'southeast', sw: 'southwest' };
    var LEGAL = { inc: 1, incorporated: 1, llc: 1, ltd: 1, co: 1, corp: 1, corporation: 1, company: 1, pc: 1, pllc: 1, llp: 1 };

    function normAddr(a) {
      var s = ' ' + String(a || '').toLowerCase().replace(/#/g, ' suite ').replace(/[.,;]/g, ' ').replace(/\s+/g, ' ') + ' ';
      s = s.replace(/ (usa|united states of america|united states|us) $/, ' ');
      Object.keys(STATES).forEach(function (n) { s = s.split(' ' + n + ' ').join(' ' + STATES[n] + ' '); });
      var toks = s.trim().split(' ').filter(Boolean).map(function (t) {
        if (/^\d{5}-\d{4}$/.test(t)) t = t.slice(0, 5);
        return ABBR.hasOwnProperty(t) ? ABBR[t] : t;
      });
      return toks;
    }
    function normName(n) {
      var s = String(n || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
      return s.split(' ').filter(function (t) { return t && !LEGAL[t]; });
    }
    function digits(p) {
      var d = String(p || '').replace(/\D+/g, '');
      if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1);
      return d;
    }
    function zipOf(toks) { for (var i = toks.length - 1; i >= 0; i--) if (/^\d{5}$/.test(toks[i])) return toks[i]; return ''; }
    function suiteOf(toks) { var i = toks.indexOf('suite'); return i >= 0 && toks[i + 1] ? toks[i + 1] : ''; }

    function cmpName(off, val) {
      if (!val.trim()) return ['missing', 'Missing'];
      if (val.trim() === off.trim()) return ['ok', 'Exact'];
      var a = normName(off).join(' '), b = normName(val).join(' ');
      if (a === b) return ['fmt', 'Same, different format'];
      if (a && (' ' + b + ' ').indexOf(' ' + a + ' ') >= 0) return ['bad', 'Extra words in name'];
      return ['bad', 'Mismatch'];
    }
    function cmpAddr(off, val) {
      if (!val.trim()) return ['missing', 'Missing'];
      if (val.trim() === off.trim()) return ['ok', 'Exact'];
      var a = normAddr(off), b = normAddr(val);
      if (a.join(' ') === b.join(' ')) return ['fmt', 'Same, different format'];
      var za = zipOf(a), zb = zipOf(b);
      if (za && zb && za !== zb) return ['bad', 'Different ZIP'];
      var sa = suiteOf(a), sb = suiteOf(b);
      if (sa && !sb) {
        var strip = function (t) { var i = t.indexOf('suite'); return i < 0 ? t : t.slice(0, i).concat(t.slice(i + 2)); };
        if (strip(a).join(' ') === b.join(' ')) return ['bad', 'Suite missing'];
      }
      if (sa && sb && sa !== sb) return ['bad', 'Different suite'];
      return ['bad', 'Mismatch'];
    }
    function cmpPhone(off, val) {
      if (!val.trim()) return ['missing', 'Missing'];
      if (val.trim() === off.trim()) return ['ok', 'Exact'];
      var a = digits(off), b = digits(val);
      if (a && a === b) return ['fmt', 'Same, different format'];
      return ['bad', 'Mismatch'];
    }

    var rowsEl = $('napRows');
    function addRow(src, name, addr, phone) {
      var d = document.createElement('div');
      d.className = 'nap-row';
      d.innerHTML = '<input type="text" class="nr-src" placeholder="Directory (e.g. Yelp)">' +
        '<input type="text" class="nr-name" placeholder="Name as listed">' +
        '<input type="text" class="nr-addr" placeholder="Address as listed">' +
        '<input type="text" class="nr-phone" placeholder="Phone as listed">' +
        '<button type="button" class="nr-del" aria-label="Remove listing">&times;</button>';
      d.querySelector('.nr-src').value = src || '';
      d.querySelector('.nr-name').value = name || '';
      d.querySelector('.nr-addr').value = addr || '';
      d.querySelector('.nr-phone').value = phone || '';
      d.querySelector('.nr-del').addEventListener('click', function () { d.remove(); });
      rowsEl.appendChild(d);
    }
    ['Google Business Profile', 'Yelp', 'Facebook'].forEach(function (s) { addRow(s); });
    $('napAdd').addEventListener('click', function () { addRow(); });
    $('napPasteToggle').addEventListener('click', function () { $('napPasteBox').hidden = !$('napPasteBox').hidden; });
    $('napImport').addEventListener('click', function () {
      var lines = $('napPaste').value.split(/\r?\n/).filter(function (l) { return l.trim(); });
      if (!lines.length) return;
      Array.prototype.slice.call(rowsEl.querySelectorAll('.nap-row')).forEach(function (r) {
        if (!r.querySelector('.nr-name').value && !r.querySelector('.nr-addr').value && !r.querySelector('.nr-phone').value) r.remove();
      });
      lines.forEach(function (l) { var p = l.split('|').map(function (x) { return x.trim(); }); addRow(p[0], p[1], p[2], p[3]); });
      $('napPaste').value = ''; $('napPasteBox').hidden = true;
    });

    var lastRows = [];
    $('napCheck').addEventListener('click', function () {
      var off = { n: $('napName').value, a: $('napAddr').value, p: $('napPhone').value };
      var out = $('napResult');
      out.hidden = false;
      if (!off.n.trim() && !off.a.trim() && !off.p.trim()) {
        out.innerHTML = '<p>Enter your official name, address and phone first.</p>'; return;
      }
      var rows = Array.prototype.slice.call(rowsEl.querySelectorAll('.nap-row')).map(function (r) {
        return { s: r.querySelector('.nr-src').value || 'Listing', n: r.querySelector('.nr-name').value, a: r.querySelector('.nr-addr').value, p: r.querySelector('.nr-phone').value };
      }).filter(function (r) { return r.n.trim() || r.a.trim() || r.p.trim(); });
      if (!rows.length) { out.innerHTML = '<p>Add at least one listing to compare.</p>'; return; }
      var pts = { ok: 1, fmt: 0.75, bad: 0, missing: 0 }, total = 0, max = 0, issues = 0;
      lastRows = rows.map(function (r) {
        var res = [off.n.trim() ? cmpName(off.n, r.n) : null, off.a.trim() ? cmpAddr(off.a, r.a) : null, off.p.trim() ? cmpPhone(off.p, r.p) : null];
        res.forEach(function (x) { if (x) { max++; total += pts[x[0]]; if (x[0] === 'bad' || x[0] === 'missing') issues++; } });
        return { r: r, res: res };
      });
      var score = max ? Math.round(total / max * 100) : 0;
      var cell = function (x) { return x ? '<span class="nap-b nap-' + x[0] + '">' + esc(x[1]) + '</span>' : '<span class="muted">—</span>'; };
      var verdict = score >= 90 ? 'Consistent. Only small format differences, if any.' : score >= 70 ? 'Mostly consistent. Fix the listings marked in red.' : 'Inconsistent. Fix the red items first; they can split your business into several entities.';
      out.innerHTML = '<div class="nap-sum"><div class="nap-score" style="--p:' + score + '"><b>' + score + '%</b></div><div><h3>' + esc(verdict) + '</h3><p class="muted">' +
        rows.length + ' listing' + (rows.length > 1 ? 's' : '') + ' checked · ' + issues + ' issue' + (issues === 1 ? '' : 's') + ' to fix</p></div>' +
        '<button type="button" class="btn btn-sm" id="napCsv">Download CSV</button></div>' +
        '<div class="table-wrap"><table class="nap-table"><thead><tr><th>Directory</th><th>Name</th><th>Address</th><th>Phone</th></tr></thead><tbody>' +
        lastRows.map(function (x) { return '<tr><td><b>' + esc(x.r.s) + '</b></td><td>' + cell(x.res[0]) + '</td><td>' + cell(x.res[1]) + '</td><td>' + cell(x.res[2]) + '</td></tr>'; }).join('') +
        '</tbody></table></div><p class="small muted" style="margin-top:12px">"Same, different format" (like St vs Street) is fine to leave. "Extra words in name" often means keywords were added to the business name, which directories and Google may treat as spam.</p>';
      $('napCsv').addEventListener('click', function () {
        var q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
        var csv = ['Directory,Name,Name result,Address,Address result,Phone,Phone result'].concat(lastRows.map(function (x) {
          return [x.r.s, x.r.n, x.res[0] ? x.res[0][1] : '', x.r.a, x.res[1] ? x.res[1][1] : '', x.r.p, x.res[2] ? x.res[2][1] : ''].map(q).join(',');
        })).join('\n');
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        a.download = 'nap-consistency.csv'; document.body.appendChild(a); a.click(); a.remove();
      });
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------------- Directory checker ---------------- */
  if (tool === 'directory-checker') {
    var QS = [
      { id: 'free', w: 15, gate: true, q: 'Can you finish sign-up without paying?', no: 'Payment is needed to finish: this is advertising, not a free listing.' },
      { id: 'keep', w: 15, gate: true, q: 'Does the listing stay live without a subscription?', no: 'The listing disappears when you stop paying, so you never own it.' },
      { id: 'idx', w: 15, q: 'Does Google show the site\'s business pages (use the indexing check)?', no: 'Its pages don\'t seem to be indexed, so a listing there can\'t be found in search.' },
      { id: 'claim', w: 12, q: 'Can you claim or verify the listing with your own email or phone?', no: 'You can\'t verify ownership, so you can\'t keep the details correct.' },
      { id: 'own', w: 10, q: 'Is the account in your name, not a reseller\'s or sync service\'s?', no: 'Someone else controls the account; the listing may be lost if that relationship ends.' },
      { id: 'use', w: 12, q: 'Would your customers use this site to find or compare businesses like yours?', no: 'Customers don\'t use it, so it brings little trust or traffic.' },
      { id: 'rel', w: 8, q: 'Is it relevant to your industry or your city?', no: 'It isn\'t relevant to your industry or area.' },
      { id: 'edit', w: 6, q: 'Does the profile show your website, and can you edit details later?', no: 'No website link or no way to update details.' },
      { id: 'spam', w: 7, q: 'Is it free of spam signs (endless ads, thousands of unrelated categories, "submit to 1,000 sites" offers)?', no: 'It shows spam signs, which can hurt more than help.' }
    ];
    var qsEl = $('dcQuestions');
    qsEl.innerHTML = QS.map(function (x, i) {
      return '<fieldset class="dc-q"><legend>' + (i + 1) + '. ' + esc(x.q) + (x.gate ? ' <span class="tag">Deal-breaker</span>' : '') + '</legend><div class="dc-opts">' +
        [['yes', 'Yes'], ['unsure', 'Not sure'], ['no', 'No']].map(function (o) {
          return '<label class="dc-opt"><input type="radio" name="dc_' + x.id + '" value="' + o[0] + '"><span>' + o[1] + '</span></label>';
        }).join('') + '</div></fieldset>';
    }).join('');

    var dom = $('dcDomain'), link = $('dcIndex');
    function cleanDomain(v) { return String(v || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[\/?#\s]/)[0]; }
    function updLink() {
      var d = cleanDomain(dom.value);
      if (/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) {
        link.href = 'https://www.google.com/search?q=' + encodeURIComponent('site:' + d);
        link.removeAttribute('aria-disabled');
      } else { link.href = '#'; link.setAttribute('aria-disabled', 'true'); }
    }
    dom.addEventListener('input', updLink);
    link.addEventListener('click', function (e) { if (link.getAttribute('aria-disabled')) { e.preventDefault(); dom.focus(); } });

    function evaluate() {
      var score = 0, max = 0, answered = 0, gateFail = false, reasons = [], unsure = [];
      QS.forEach(function (x) {
        var c = qsEl.querySelector('input[name="dc_' + x.id + '"]:checked');
        max += x.w;
        if (!c) return;
        answered++;
        if (c.value === 'yes') score += x.w;
        else if (c.value === 'unsure') { score += x.w / 2; unsure.push(x.q); }
        else { reasons.push(x.no); if (x.gate) gateFail = true; }
      });
      var out = $('dcResult');
      if (!answered) { out.hidden = true; return; }
      out.hidden = false;
      var pct = Math.round(score / max * 100);
      var v = gateFail ? ['skip', 'Skip it', 'A deal-breaker answer means this directory isn\'t a free listing you own.']
        : pct >= 75 ? ['good', 'Worth listing', 'A trusted, free listing you control. Claim it and keep the details consistent.']
        : pct >= 45 ? ['maybe', 'Low priority', 'Not harmful, but list on stronger directories first.']
        : ['skip', 'Skip it', 'Too little value for the time it takes.'];
      out.innerHTML = '<div class="dc-verdict dc-' + v[0] + '"><div class="dc-pct">' + pct + '<small>/100</small></div><div><h3>' + v[1] + '</h3><p>' + esc(v[2]) + '</p>' +
        (answered < QS.length ? '<p class="small muted">' + (QS.length - answered) + ' question' + (QS.length - answered > 1 ? 's' : '') + ' not answered yet.</p>' : '') + '</div></div>' +
        (reasons.length ? '<h4>Why</h4><ul class="dc-list">' + reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' : '') +
        (unsure.length ? '<h4>Worth checking</h4><ul class="dc-list dc-unsure">' + unsure.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' : '');
    }
    qsEl.addEventListener('change', evaluate);
  }

  /* ---------------- Listing description fitter ---------------- */
  if (tool === 'listing-description-fitter') {
    var LIMITS = [['Tagline', 80], ['Short description / meta', 160], ['Standard', 250], ['Medium', 500], ['Long', 750]];
    var STOP = { the: 1, and: 1, for: 1, with: 1, our: 1, you: 1, your: 1, are: 1, that: 1, this: 1, from: 1, have: 1, has: 1, all: 1, its: 1, into: 1, more: 1, than: 1, who: 1, what: 1, will: 1, can: 1, was: 1, were: 1, been: 1, also: 1 };
    var ta = $('dfText'), cnt = $('dfCount'), custom = $('dfCustom');

    function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
    function fit(text, limit) {
      if (text.length <= limit) return text;
      var sents = text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [text], out = '';
      for (var i = 0; i < sents.length; i++) {
        var next = (out + sents[i]).trim();
        if (next.length <= limit) out = next + ' '; else break;
      }
      out = out.trim();
      if (out.length >= Math.min(limit * 0.6, limit - 20) || (out && limit < 120)) return out;
      // no whole sentence fits well: cut at the last word boundary
      var cut = text.slice(0, limit + 1);
      var sp = cut.lastIndexOf(' ');
      cut = (sp > 0 ? cut.slice(0, sp) : text.slice(0, limit));
      // back off dangling endings ("offering", "and", "for"...) so the phrase reads complete
      var DANGLE = /^(and|or|but|with|for|of|the|a|an|to|in|on|by|at|from|as|our|your|their|its|is|are|was|that|which|who|including|such|like|&|[a-z]+ing)$/i;
      var words = cut.replace(/[\s,;:\-–—]+$/, '').split(' ');
      while (words.length > 3 && (DANGLE.test(words[words.length - 1].replace(/[^A-Za-z&]/g, '')) || /,$/.test(words[words.length - 1]))) {
        words.pop();
        if (words.join(' ').length < limit * 0.5) break;
      }
      cut = words.join(' ').replace(/[\s,;:\-–—]+$/, '');
      if (cut.length < limit && !/[.!?]$/.test(cut)) cut = cut.replace(/[.!?]*$/, '') + '.';
      return cut.length > limit ? cut.slice(0, limit) : cut;
    }
    function warnings(t) {
      var w = [];
      if (/https?:\/\/|www\.[a-z]/i.test(t)) w.push('Contains a link. Most directories remove links from descriptions; use the website field instead.');
      if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(t)) w.push('Contains an email address. Put it in the email field instead.');
      if (/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/.test(t)) w.push('Contains a phone number. Put it in the phone field instead.');
      if ((t.match(/\b[A-Z]{4,}\b/g) || []).filter(function (x) { return !/^(SEO|HVAC|LLC|USA|JSON|FAQ|HTML|CRM|SAAS)$/.test(x); }).length >= 2) w.push('Several words are in ALL CAPS. Many directories reject or rewrite shouting text.');
      if ((t.match(/!/g) || []).length > 1) w.push('More than one exclamation mark. A calm tone reads as more trustworthy.');
      if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(t)) w.push('Contains emoji. Many directories strip them or reject the description.');
      var counts = {};
      (t.toLowerCase().match(/[a-z][a-z'-]{2,}/g) || []).forEach(function (x) { if (!STOP[x]) counts[x] = (counts[x] || 0) + 1; });
      var rep = Object.keys(counts).filter(function (k) { return counts[k] >= 4; });
      if (rep.length) w.push('Repeated words: ' + rep.slice(0, 4).map(function (k) { return '"' + k + '" (' + counts[k] + '×)'; }).join(', ') + '. This can look like keyword stuffing.');
      return w;
    }
    function render() {
      var t = clean(ta.value);
      cnt.textContent = t.length + ' character' + (t.length === 1 ? '' : 's');
      var out = $('dfOut'), wEl = $('dfWarn');
      if (!t) { out.innerHTML = ''; wEl.hidden = true; return; }
      var w = warnings(t);
      wEl.hidden = !w.length;
      wEl.innerHTML = w.length ? '<b>Before you submit</b><ul>' + w.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '';
      var lims = LIMITS.slice();
      var c = parseInt(custom.value, 10);
      if (c >= 20 && c <= 5000) lims.push(['Custom', c]);
      out.innerHTML = lims.map(function (l, i) {
        var f = fit(t, l[1]), full = f === t;
        return '<div class="card df-card"><div class="df-head"><div><b>' + esc(l[0]) + '</b> <span class="muted small">up to ' + l[1] + '</span></div>' +
          '<span class="df-len ' + (full ? 'df-full' : '') + '">' + f.length + ' / ' + l[1] + (full ? ' · full text' : '') + '</span></div>' +
          '<p class="df-text">' + esc(f) + '</p><button type="button" class="btn btn-sm df-copy" data-i="' + i + '">Copy</button></div>';
      }).join('');
      Array.prototype.forEach.call(out.querySelectorAll('.df-copy'), function (b) {
        b.addEventListener('click', function () { copyText(b.parentNode.querySelector('.df-text').textContent, b); });
      });
    }
    ta.addEventListener('input', render);
    custom.addEventListener('input', render);
  }
})();
