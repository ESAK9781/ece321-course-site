/* ECE 321 Final Exam Fullscreen Presentation Controller */
(function () {
  'use strict';

  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var total = slides.length;
  var cur = 0;

  var secSegs = Array.prototype.slice.call(document.querySelectorAll('.sec-seg'));
  var dockCount = document.getElementById('dock-count');
  var btnPrev = document.getElementById('btn-prev');
  var btnNext = document.getElementById('btn-next');
  var btnGrid = document.getElementById('btn-grid');
  var btnFs = document.getElementById('btn-fs');
  var ovDialog = document.getElementById('ov-dialog');
  var ovGrid = document.getElementById('ov-grid');
  var ovClose = document.getElementById('ov-close');

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  // Map sections (1..7) to their slide index ranges
  var secRanges = {};
  slides.forEach(function (s, i) {
    var sec = s.getAttribute('data-sec');
    if (!sec || sec === '0' || sec === '8') return;
    if (!secRanges[sec]) secRanges[sec] = { start: i, end: i };
    else secRanges[sec].end = i;
  });

  function updateSectionBar() {
    var curSec = parseInt(slides[cur].getAttribute('data-sec') || '0', 10);
    secSegs.forEach(function (seg) {
      var n = parseInt(seg.getAttribute('data-sec'), 10);
      var fill = seg.querySelector('.seg-fill');
      seg.classList.remove('is-active', 'is-done');
      if (curSec > n) {
        seg.classList.add('is-done');
        fill.style.width = '100%';
      } else if (curSec === n) {
        seg.classList.add('is-active');
        var r = secRanges[String(n)];
        var pct = r ? (((cur - r.start + 1) / (r.end - r.start + 1)) * 100) : 100;
        fill.style.width = pct.toFixed(1) + '%';
      } else {
        fill.style.width = '0%';
      }
    });
  }

  function goTo(idx, skipHash) {
    if (idx < 0) idx = 0;
    if (idx >= total) idx = total - 1;
    cur = idx;

    slides.forEach(function (s, i) {
      s.classList.toggle('is-active', i === cur);
    });

    dockCount.textContent = pad2(cur + 1) + ' / ' + pad2(total);
    btnPrev.disabled = cur === 0;
    btnNext.disabled = cur === total - 1;
    updateSectionBar();

    if (!skipHash) {
      try { history.replaceState(null, '', '#s=' + (cur + 1)); } catch (e) {}
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // Build Overview Grid
  slides.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ov-item';
    b.innerHTML = '<div class="ov-n">' + pad2(i + 1) + ' · ' + s.getAttribute('data-sec-name') + '</div>' +
                  '<div class="ov-t">' + s.getAttribute('data-title') + '</div>';
    b.addEventListener('click', function () {
      goTo(i);
      ovDialog.close();
    });
    ovGrid.appendChild(b);
  });

  function openGrid() {
    Array.prototype.forEach.call(ovGrid.children, function (el, i) {
      el.classList.toggle('is-current', i === cur);
    });
    if (ovDialog.showModal) ovDialog.showModal();
  }

  btnPrev.addEventListener('click', function () { goTo(cur - 1); });
  btnNext.addEventListener('click', function () { goTo(cur + 1); });
  btnGrid.addEventListener('click', openGrid);
  ovClose.addEventListener('click', function () { ovDialog.close(); });
  btnFs.addEventListener('click', function () {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen && document.exitFullscreen();
    }
  });

  // Jump buttons (section bar + intro cards + restart)
  document.querySelectorAll('[data-goto]').forEach(function (el) {
    el.addEventListener('click', function () {
      goTo(parseInt(el.getAttribute('data-goto'), 10));
    });
  });

  // Quick Check (Multiple Choice) handler — ONLY clickable content in the deck
  function answerMcq(btn) {
    var wrap = btn.closest('.mcq-wrap');
    if (!wrap) return;
    var opts = Array.prototype.slice.call(wrap.querySelectorAll('.mcq-opt'));
    var fb = wrap.querySelector('.mcq-fb');
    var isRight = btn.hasAttribute('data-right');

    opts.forEach(function (o) {
      o.classList.remove('is-right', 'is-wrong', 'is-dim');
      if (o.hasAttribute('data-right')) o.classList.add('is-right');
      else if (o === btn) o.classList.add('is-wrong');
      else o.classList.add('is-dim');
    });

    if (fb) {
      fb.classList.toggle('is-wrong', !isRight);
      fb.classList.add('is-show');
      var lead = fb.querySelector('.fb-lead');
      if (lead) lead.textContent = isRight ? 'Correct! ' : 'Not quite — ';
    }
  }

  document.querySelectorAll('.mcq-opt').forEach(function (btn) {
    btn.addEventListener('click', function () { answerMcq(btn); });
  });

  // Keyboard shortcuts (including A/B/C/D or 1/2/3/4 on Quick Check slides)
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (ovDialog.open) return;

    if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && tag !== 'button')) {
      e.preventDefault(); goTo(cur + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault(); goTo(cur - 1);
    } else if (e.key === 'Home') {
      e.preventDefault(); goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault(); goTo(total - 1);
    } else if (e.key === 'o' || e.key === 'O' || e.key === 'g' || e.key === 'G') {
      e.preventDefault(); openGrid();
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault(); btnFs.click();
    } else {
      // Check if current slide is an MCQ and user pressed 1-4 or A-D
      var active = slides[cur];
      var opts = active && active.querySelectorAll('.mcq-opt');
      if (opts && opts.length === 4) {
        var map = { '1': 0, 'a': 0, 'A': 0, '2': 1, 'b': 1, 'B': 1, '3': 2, 'c': 2, 'C': 2, '4': 3, 'd': 3, 'D': 3 };
        if (e.key in map) {
          e.preventDefault();
          answerMcq(opts[map[e.key]]);
        }
      }
    }
  });

  // Touch swipe support
  var touchX = null;
  document.getElementById('deck-stage').addEventListener('touchstart', function (e) {
    if (e.target.closest('button')) return;
    touchX = e.changedTouches[0].clientX;
  }, { passive: true });
  document.getElementById('deck-stage').addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 55) {
      if (dx < 0) goTo(cur + 1); else goTo(cur - 1);
    }
  }, { passive: true });

  // =========================================================================
  // AUTO-PLAYING AMBIENT ANIMATIONS (Zero clicking required!)
  // =========================================================================

  // 1) MOSFET Channel pinch-off auto-cycle (Slide 14)
  var mosPoly = document.getElementById('auto-mos-ch');
  var mosLbl = document.getElementById('auto-mos-lbl');
  if (mosPoly && mosLbl) {
    var mosFrames = [
      { pts: '78,108 322,108 322,138 78,138', lbl: '1. Low V_DS: Uniform channel (Triode)', op: '0.88' },
      { pts: '78,108 322,108 322,118 78,138', lbl: '2. Rising V_DS: Channel tapers toward drain', op: '0.88' },
      { pts: '78,108 322,108 322,108 78,138', lbl: '3. V_DS = V_OV: Channel pinches off! (Saturation)', op: '0.92' },
      { pts: '78,108 322,108 278,108 78,138', lbl: '4. V_DS > V_OV: Pinch-off shifts left (current still flows!)', op: '0.92' }
    ];
    var mi = 0;
    setInterval(function () {
      mi = (mi + 1) % mosFrames.length;
      mosPoly.setAttribute('points', mosFrames[mi].pts);
      mosLbl.textContent = mosFrames[mi].lbl;
    }, 1800);
  }

  // 2) CS Signal Swing & Clipping auto-cycle (Slide 22)
  var clipWave = document.getElementById('auto-clip-wave');
  var clipLbl = document.getElementById('auto-clip-lbl');
  if (clipWave && clipLbl) {
    var phase = 0;
    function drawClip() {
      phase += 0.045;
      // Smoothly grow amplitude from 25px (clean) to 82px (clipped at both rails)
      var amp = 26 + 56 * (0.5 - 0.5 * Math.cos(phase));
      var pts = [];
      for (var i = 0; i <= 90; i++) {
        var x = 36 + (i / 90) * 408;
        var rawY = 112 - amp * Math.sin((i / 90) * Math.PI * 4);
        var clampedY = Math.max(46, Math.min(176, rawY));
        pts.push((i === 0 ? 'M ' : 'L ') + x.toFixed(1) + ' ' + clampedY.toFixed(1));
      }
      clipWave.setAttribute('d', pts.join(' '));
      var clipping = amp > 64;
      clipWave.setAttribute('stroke', clipping ? '#ff6b7a' : '#4ce0b3');
      clipLbl.textContent = clipping ? 'Too big → Clips at Cutoff (top) & Triode (bottom)!' : 'Within headroom & legroom → Clean sine wave';
      clipLbl.setAttribute('fill', clipping ? '#ff6b7a' : '#4ce0b3');
      requestAnimationFrame(drawClip);
    }
    requestAnimationFrame(drawClip);
  }

  // 3) CMOS Inverter auto-toggle (Slide 25)
  var invIn = document.getElementById('auto-inv-in');
  var invOut = document.getElementById('auto-inv-out');
  var invP = document.getElementById('auto-inv-p');
  var invN = document.getElementById('auto-inv-n');
  var invPathP = document.getElementById('auto-inv-ppath');
  var invPathN = document.getElementById('auto-inv-npath');
  var invTxt = document.getElementById('auto-inv-txt');
  if (invIn && invOut) {
    var hi = false;
    setInterval(function () {
      hi = !hi;
      invIn.textContent = hi ? 'In = 1' : 'In = 0';
      invOut.textContent = hi ? 'Out = 0' : 'Out = 1';
      invP.setAttribute('stroke', hi ? '#34425a' : '#4ce0b3');
      invN.setAttribute('stroke', hi ? '#ff8f5a' : '#34425a');
      invPathP.setAttribute('opacity', hi ? '0.18' : '1');
      invPathN.setAttribute('opacity', hi ? '1' : '0.18');
      invTxt.textContent = hi
        ? 'Input HIGH → NMOS ON, PMOS OFF → pulls Out to 0 V'
        : 'Input LOW → PMOS ON, NMOS OFF → pulls Out to V_DD';
    }, 2200);
  }

  // Start at URL hash (#s=N) or Slide 1
  var m = (location.hash || '').match(/s=(\d+)/);
  goTo(m ? parseInt(m[1], 10) - 1 : 0, true);
})();
