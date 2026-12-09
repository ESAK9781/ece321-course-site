/* ECE 321 Final Exam Interactive Review Slideshow Controller */
(function () {
  'use strict';

  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var total = slides.length;
  var cur = 0;

  var progressBar = document.getElementById('progress-bar');
  var railMeta = document.getElementById('rail-meta');
  var dockCount = document.getElementById('dock-count');
  var btnPrev = document.getElementById('btn-prev');
  var btnNext = document.getElementById('btn-next');
  var btnGrid = document.getElementById('btn-grid');
  var btnFs = document.getElementById('btn-fs');
  var ovDialog = document.getElementById('ov-dialog');
  var ovGrid = document.getElementById('ov-grid');
  var ovClose = document.getElementById('ov-close');
  var railPills = Array.prototype.slice.call(document.querySelectorAll('.rail-pill'));

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function goTo(idx, skipHash) {
    if (idx < 0) idx = 0;
    if (idx >= total) idx = total - 1;
    cur = idx;
    slides.forEach(function (s, i) {
      s.classList.toggle('is-active', i === cur);
    });
    progressBar.style.width = (((cur + 1) / total) * 100).toFixed(2) + '%';
    railMeta.textContent = 'Slide ' + (cur + 1) + ' of ' + total;
    dockCount.textContent = pad2(cur + 1) + ' / ' + pad2(total);
    btnPrev.disabled = cur === 0;
    btnNext.disabled = cur === total - 1;

    // Highlight matching rail pill
    var activeTopic = slides[cur].getAttribute('data-topic');
    railPills.forEach(function (p) {
      p.classList.toggle('is-active', p.textContent.trim() === activeTopic);
    });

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
    b.innerHTML = '<div class="ov-n">' + pad2(i + 1) + ' · ' + s.getAttribute('data-topic') + '</div>' +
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

  // Jump buttons (rail + Slide 1 cards)
  document.querySelectorAll('[data-goto]').forEach(function (el) {
    el.addEventListener('click', function () {
      goTo(parseInt(el.getAttribute('data-goto'), 10));
    });
  });

  // Keyboard navigation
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
    }
  });

  // Touch swipe support
  var touchX = null;
  document.getElementById('deck-stage').addEventListener('touchstart', function (e) {
    if (e.target.closest('input, button')) return;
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
  // SLIDE 2: Doping & Temperature Explorer
  // =========================================================================
  (function initSlide2() {
    var mode = 'intrinsic';
    var tempEl = document.getElementById('s2-temp');
    var tempVal = document.getElementById('s2-temp-val');
    var modeWrap = document.getElementById('s2-mode');
    var centerAtom = document.getElementById('s2-center-atom');
    var centerTxt = document.getElementById('s2-center-txt');
    var latticeLbl = document.getElementById('s2-lattice-lbl');
    var carriersG = document.getElementById('s2-carriers');
    var barN = document.getElementById('s2-bar-n');
    var barP = document.getElementById('s2-bar-p');
    var valN = document.getElementById('s2-val-n');
    var valP = document.getElementById('s2-val-p');
    var niEl = document.getElementById('s2-ni');
    var vtEl = document.getElementById('s2-vt');
    var noteEl = document.getElementById('s2-note');

    function fmtSci(x) {
      if (x <= 0) return '0';
      var exp = Math.floor(Math.log10(x));
      var mant = x / Math.pow(10, exp);
      return mant.toFixed(1) + 'e' + exp;
    }

    function update() {
      var T = parseFloat(tempEl.value);
      tempVal.textContent = T + ' K';
      // Silicon intrinsic n_i(T) calibrated to 1.5e10 at 300 K (Eg = 1.12 eV)
      var kB = 8.617333e-5;
      var ni = 1.5e10 * Math.pow(T / 300, 1.5) * Math.exp((-1.12 / (2 * kB)) * (1 / T - 1 / 300));
      var vt = (T * 0.0861733).toFixed(1);
      niEl.textContent = fmtSci(ni) + ' cm⁻³';
      vtEl.textContent = vt + ' mV';

      var n = ni, p = ni;
      if (mode === 'intrinsic') {
        centerTxt.textContent = 'Si';
        centerAtom.setAttribute('stroke', '#3a475c');
        centerAtom.setAttribute('fill', '#141a24');
        centerTxt.setAttribute('fill', '#a9b4c4');
        latticeLbl.textContent = 'PURE SILICON (n = p = nᵢ)';
        noteEl.textContent = 'Equal electrons & holes';
      } else if (mode === 'ntype') {
        n = 1e16; p = (ni * ni) / n;
        centerTxt.textContent = 'P⁺';
        centerAtom.setAttribute('stroke', '#5cb8ff');
        centerAtom.setAttribute('fill', 'rgba(92,184,255,0.2)');
        centerTxt.setAttribute('fill', '#5cb8ff');
        latticeLbl.textContent = 'N-TYPE: PHOSPHORUS DONOR (N_D = 10¹⁶)';
        noteEl.textContent = 'Electrons dominate; holes suppressed';
      } else if (mode === 'ptype') {
        p = 1e16; n = (ni * ni) / p;
        centerTxt.textContent = 'B⁻';
        centerAtom.setAttribute('stroke', '#ff8f5a');
        centerAtom.setAttribute('fill', 'rgba(255,143,90,0.2)');
        centerTxt.setAttribute('fill', '#ff8f5a');
        latticeLbl.textContent = 'P-TYPE: BORON ACCEPTOR (N_A = 10¹⁶)';
        noteEl.textContent = 'Holes dominate; electrons suppressed';
      } else {
        // Compensated: N_D = 5e16, N_A = 4e16 -> net n = 1e16
        n = 1e16; p = (ni * ni) / n;
        centerTxt.textContent = 'Net+';
        centerAtom.setAttribute('stroke', '#ffd166');
        centerAtom.setAttribute('fill', 'rgba(255,209,102,0.18)');
        centerTxt.setAttribute('fill', '#ffd166');
        latticeLbl.textContent = 'COMPENSATED: N_D(5e16) − N_A(4e16)';
        noteEl.textContent = 'Net n ≈ N_D − N_A = 10¹⁶ cm⁻³';
      }

      // Log bar height (log10 from 2 to 18 mapped to 12..140 px)
      function hFor(val) {
        var lg = Math.max(2, Math.min(18, Math.log10(Math.max(val, 1))));
        return Math.round(12 + ((lg - 2) / 16) * 128);
      }
      var hn = hFor(n), hp = hFor(p);
      barN.setAttribute('y', 186 - hn); barN.setAttribute('height', hn);
      barP.setAttribute('y', 186 - hp); barP.setAttribute('height', hp);
      valN.setAttribute('y', 186 - hn - 6); valN.textContent = fmtSci(n);
      valP.setAttribute('y', 186 - hp - 6); valP.textContent = fmtSci(p);

      // Draw carrier dots in lattice
      var html = '';
      var nDots = mode === 'ntype' || mode === 'comp' ? 6 : (mode === 'intrinsic' ? Math.min(5, Math.max(1, Math.round((T - 230) / 35))) : 1);
      var pDots = mode === 'ptype' ? 6 : (mode === 'intrinsic' ? nDots : 1);
      var coordsN = [[96,52],[196,56],[96,154],[202,150],[126,96],[184,104]];
      var coordsP = [[104,98],[192,102],[112,162],[188,162],[100,66],[198,66]];
      for (var i = 0; i < nDots; i++) {
        html += '<circle cx="' + coordsN[i][0] + '" cy="' + coordsN[i][1] + '" r="6" fill="#5cb8ff" class="anim-pulse"/>' +
                '<text x="' + coordsN[i][0] + '" y="' + (coordsN[i][1] + 3.5) + '" fill="#06080c" font-size="9" font-weight="800" text-anchor="middle">−</text>';
      }
      for (var j = 0; j < pDots; j++) {
        html += '<circle cx="' + coordsP[j][0] + '" cy="' + coordsP[j][1] + '" r="6" fill="#ff8f5a" class="anim-pulse"/>' +
                '<text x="' + coordsP[j][0] + '" y="' + (coordsP[j][1] + 3.5) + '" fill="#06080c" font-size="9" font-weight="800" text-anchor="middle">+</text>';
      }
      carriersG.innerHTML = html;
    }

    modeWrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      modeWrap.querySelectorAll('button').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      mode = b.getAttribute('data-val');
      update();
    });
    tempEl.addEventListener('input', update);
    update();
  })();

  // =========================================================================
  // SLIDE 3: Drift vs Diffusion
  // =========================================================================
  (function initSlide3() {
    var slider = document.getElementById('s3-efield');
    var valEl = document.getElementById('s3-efield-val');
    var flipBtn = document.getElementById('s3-flip');
    var earrow = document.getElementById('s3-earrow');
    var ehead = document.getElementById('s3-ehead');
    var hLane = document.getElementById('s3-h-lane');
    var eLane = document.getElementById('s3-e-lane');
    var hLbl = document.getElementById('s3-h-lbl');
    var eLbl = document.getElementById('s3-e-lbl');
    var jLbl = document.getElementById('s3-j-lbl');

    function update() {
      var v = parseInt(slider.value, 10);
      if (v === 0) {
        valEl.textContent = '0 (Off)';
        earrow.setAttribute('opacity', '0.25');
        hLane.className.baseVal = ''; eLane.className.baseVal = '';
        hLbl.textContent = 'Random thermal jiggle';
        eLbl.textContent = 'Random thermal jiggle';
        jLbl.textContent = 'E = 0 → Net J_drift = 0';
      } else if (v > 0) {
        valEl.textContent = v === 2 ? '++Strong →' : '+Right →';
        earrow.setAttribute('opacity', '1');
        ehead.setAttribute('points', '196,44 208,50 196,56');
        hLane.className.baseVal = 'anim-flow';
        eLane.className.baseVal = 'anim-flow-rev';
        hLane.style.animationDuration = v === 2 ? '0.45s' : '0.9s';
        eLane.style.animationDuration = v === 2 ? '0.45s' : '0.9s';
        hLbl.textContent = 'Holes drift RIGHT (with E)';
        eLbl.textContent = 'Electrons drift LEFT (opposite E)';
        jLbl.textContent = 'Both ADD → Net J_drift →';
      } else {
        valEl.textContent = v === -2 ? '← Strong −−' : '← Left −';
        earrow.setAttribute('opacity', '1');
        ehead.setAttribute('points', '44,44 32,50 44,56');
        hLane.className.baseVal = 'anim-flow-rev';
        eLane.className.baseVal = 'anim-flow';
        hLane.style.animationDuration = v === -2 ? '0.45s' : '0.9s';
        eLane.style.animationDuration = v === -2 ? '0.45s' : '0.9s';
        hLbl.textContent = 'Holes drift LEFT (with E)';
        eLbl.textContent = 'Electrons drift RIGHT (opposite E)';
        jLbl.textContent = 'Both ADD → Net J_drift ←';
      }
    }
    slider.addEventListener('input', update);
    flipBtn.addEventListener('click', function () {
      var v = parseInt(slider.value, 10);
      slider.value = v === 0 ? 1 : -v;
      update();
    });
    update();
  })();

  // =========================================================================
  // SLIDE 4: PN-Junction Biasing
  // =========================================================================
  (function initSlide4() {
    var vdEl = document.getElementById('s4-vd');
    var vdVal = document.getElementById('s4-vd-val');
    var presets = document.getElementById('s4-presets');
    var depP = document.getElementById('s4-dep-p');
    var depN = document.getElementById('s4-dep-n');
    var wline = document.getElementById('s4-wline');
    var flow = document.getElementById('s4-flow');
    var status = document.getElementById('s4-status');
    var barrierEl = document.getElementById('s4-barrier');
    var wmultEl = document.getElementById('s4-wmult');
    var currEl = document.getElementById('s4-curr');

    function update() {
      var vd = parseFloat(vdEl.value);
      vdVal.textContent = (vd >= 0 ? '+' : '') + vd.toFixed(1) + ' V';
      var V0 = 0.72;
      var bar = Math.max(0.02, V0 - vd);
      var wMult = Math.sqrt(bar / V0);
      var halfW = Math.max(14, Math.min(130, Math.round(50 * wMult)));

      depP.setAttribute('x', 240 - halfW);
      depP.setAttribute('width', halfW);
      depN.setAttribute('width', halfW);
      wline.setAttribute('x1', 240 - halfW);
      wline.setAttribute('x2', 240 + halfW);

      barrierEl.textContent = bar.toFixed(2) + ' V';
      wmultEl.textContent = wMult.toFixed(2) + '×';

      if (vd > 0.45) {
        var iMa = 0.01 * Math.exp((vd - 0.5) / 0.032);
        currEl.textContent = iMa.toFixed(1) + ' mA (ON!)';
        flow.setAttribute('opacity', '0.9');
        flow.className.baseVal = 'anim-flow';
        status.textContent = 'Forward Bias: Barrier shrinks → exponential diffusion current!';
      } else if (vd < -0.2) {
        currEl.textContent = '≈ 0 mA (Reverse)';
        flow.setAttribute('opacity', '0');
        flow.className.baseVal = '';
        status.textContent = 'Reverse Bias: Depletion zone widens → blocks current (acts like capacitor)';
      } else {
        currEl.textContent = '0 mA';
        flow.setAttribute('opacity', '0');
        flow.className.baseVal = '';
        status.textContent = 'Equilibrium: Drift = Diffusion → Net Current = 0';
      }
    }
    vdEl.addEventListener('input', update);
    presets.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      presets.querySelectorAll('button').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      vdEl.value = b.getAttribute('data-v');
      update();
    });
    update();
  })();

  // =========================================================================
  // SLIDE 5: Diode Models & Gauss-Seidel Stepper
  // =========================================================================
  (function initSlide5() {
    var modelWrap = document.getElementById('s5-model');
    var curve = document.getElementById('s5-curve');
    var loadLine = document.getElementById('s5-loadline');
    var gsPath = document.getElementById('s5-gs-path');
    var gsDot = document.getElementById('s5-gs-dot');
    var lbl = document.getElementById('s5-lbl');
    var sub = document.getElementById('s5-sub');
    var stepBtn = document.getElementById('s5-gs-step');
    var resetBtn = document.getElementById('s5-gs-reset');
    var iterEl = document.getElementById('s5-iter');
    var vdEl = document.getElementById('s5-vd');
    var idEl = document.getElementById('s5-id');

    // Gauss-Seidel example: Vth = 5V, Rth = 1k, Vd1 = 0.7V @ Id1 = 1mA, nVT = 25.9mV
    var gsSteps = [
      { vd: 0.700, id: 4.300, pt: [345, 110] },
      { vd: 0.738, id: 4.262, pt: [353, 108] },
      { vd: 0.7375, id: 4.2625, pt: [352, 108.5] }
    ];
    var stepIdx = 0;

    function setModel(m) {
      gsPath.setAttribute('points', '');
      gsDot.setAttribute('opacity', '0');
      stepIdx = 0;
      iterEl.textContent = '0';
      if (m === 'shockley') {
        curve.setAttribute('d', 'M 80 151 L 220 150 Q 320 150 342 135 T 370 28');
        curve.setAttribute('stroke', '#ff8f5a');
        loadLine.setAttribute('opacity', '0.85');
        lbl.textContent = 'Shockley Exponential + Load Line';
        sub.textContent = 'Click "Step Gauss-Seidel" to iterate to the exact Q-point.';
        vdEl.textContent = '0.700 V (guess)'; idEl.textContent = '—';
      } else if (m === 'ideal') {
        curve.setAttribute('d', 'M 50 150 L 220 150 L 220 26');
        curve.setAttribute('stroke', '#4ce0b3');
        loadLine.setAttribute('opacity', '0.25');
        lbl.textContent = 'Ideal Diode: 0 V Short (ON) / Open (OFF)';
        sub.textContent = 'Fastest check when supply voltages are much larger than 0.7 V.';
        vdEl.textContent = '0 V (ON)'; idEl.textContent = 'Check > 0';
      } else if (m === 'cvd') {
        curve.setAttribute('d', 'M 50 150 L 345 150 L 345 26');
        curve.setAttribute('stroke', '#ffd166');
        loadLine.setAttribute('opacity', '0.85');
        lbl.textContent = 'Constant Voltage Drop (CVD = 0.7 V)';
        sub.textContent = 'Standard hand-analysis model: 0.7 V battery when ON.';
        vdEl.textContent = '0.70 V'; idEl.textContent = '4.30 mA';
      } else {
        curve.setAttribute('d', 'M 86 210 L 94 150 L 345 150 L 345 26');
        curve.setAttribute('stroke', '#5cb8ff');
        loadLine.setAttribute('opacity', '0.25');
        lbl.textContent = 'Zener Diode: Reverse Breakdown Regulator';
        sub.textContent = 'Clamps reverse voltage at V_Z = V_Z0 + I_Z r_z.';
        vdEl.textContent = '−V_Z (Breakdown)'; idEl.textContent = 'Reverse I_Z > 0';
      }
    }

    modelWrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      modelWrap.querySelectorAll('button').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      setModel(b.getAttribute('data-m'));
    });

    stepBtn.addEventListener('click', function () {
      // Switch to shockley view
      modelWrap.querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-on', x.getAttribute('data-m') === 'shockley'); });
      curve.setAttribute('d', 'M 80 151 L 220 150 Q 320 150 342 135 T 370 28');
      curve.setAttribute('stroke', '#ff8f5a');
      loadLine.setAttribute('opacity', '0.9');

      if (stepIdx >= gsSteps.length) stepIdx = 0;
      var s = gsSteps[stepIdx];
      stepIdx++;
      iterEl.textContent = stepIdx + (stepIdx === 3 ? ' (Converged!)' : '');
      vdEl.textContent = s.vd.toFixed(4) + ' V';
      idEl.textContent = s.id.toFixed(3) + ' mA';

      var pts = ['345,150'];
      if (stepIdx >= 1) pts.push('345,110');
      if (stepIdx >= 2) pts.push('353,110', '353,108');
      if (stepIdx >= 3) pts.push('352,108');
      gsPath.setAttribute('points', pts.join(' '));
      gsDot.setAttribute('cx', s.pt[0]);
      gsDot.setAttribute('cy', s.pt[1]);
      gsDot.setAttribute('opacity', '1');
      lbl.textContent = 'Gauss-Seidel Iteration #' + stepIdx;
      sub.textContent = stepIdx < 3 ? 'Load line → new I_D → Shockley log → new V_D.' : 'Converged to < 0.001 V in 3 steps!';
    });

    resetBtn.addEventListener('click', function () { setModel('shockley'); });
  })();

  // =========================================================================
  // SLIDE 6: Small-Signal Diode Ripple
  // =========================================================================
  (function initSlide6() {
    var idEl = document.getElementById('s6-id');
    var idVal = document.getElementById('s6-id-val');
    var rdEl = document.getElementById('s6-rd');
    var lrEl = document.getElementById('s6-lr');
    var ripEl = document.getElementById('s6-rip');
    var wave = document.getElementById('s6-vout-wave');

    function update() {
      var idMa = parseFloat(idEl.value);
      idVal.textContent = idMa.toFixed(1) + ' mA';
      var rd = 25.9 / idMa; // Ohms (n=1, VT=25.9mV)
      var ro = 3 * rd; // 3 series diodes, RL >> 3*rd
      var lr = ro / (1000 + ro);
      var ripMv = lr * 100; // ±100 mV input ripple
      rdEl.textContent = rd.toFixed(1) + ' Ω';
      lrEl.textContent = (lr * 100).toFixed(1) + '%';
      ripEl.textContent = '±' + ripMv.toFixed(1) + ' mV';

      // Wave visual amplitude (scaled 2px..26px)
      var amp = Math.max(2, Math.min(26, lr * 180));
      var d = 'M 280 164 Q 302 ' + (164 - amp).toFixed(1) + ' 324 164 T 368 164 T 412 164 T 456 164';
      wave.setAttribute('d', d);
    }
    idEl.addEventListener('input', update);
    update();
  })();

  // =========================================================================
  // SLIDE 7: MOSFET Cross-Section + I-V Curve
  // =========================================================================
  (function initSlide7() {
    var vgsEl = document.getElementById('s7-vgs');
    var vdsEl = document.getElementById('s7-vds');
    var vgsVal = document.getElementById('s7-vgs-val');
    var vdsVal = document.getElementById('s7-vds-val');
    var channel = document.getElementById('s7-channel');
    var flow = document.getElementById('s7-flow');
    var curve = document.getElementById('s7-curve');
    var dot = document.getElementById('s7-dot');
    var modeEl = document.getElementById('s7-mode');
    var vovEl = document.getElementById('s7-vov');
    var idEl = document.getElementById('s7-id');

    var Vt = 1.0, Kn = 1.0, lam = 0.04;

    function idCalc(vgs, vds) {
      var vov = vgs - Vt;
      if (vov <= 0) return 0;
      if (vds < vov) return Kn * (vov * vds - 0.5 * vds * vds);
      return 0.5 * Kn * vov * vov * (1 + lam * vds);
    }

    function update() {
      var vgs = parseFloat(vgsEl.value);
      var vds = parseFloat(vdsEl.value);
      vgsVal.textContent = vgs.toFixed(1) + ' V';
      vdsVal.textContent = vds.toFixed(1) + ' V';
      var vov = Math.max(0, vgs - Vt);
      vovEl.textContent = vov.toFixed(1) + ' V';

      var id = idCalc(vgs, vds);
      idEl.textContent = id.toFixed(2) + ' mA';

      // Channel cross-section polygon
      if (vov <= 0.01) {
        modeEl.textContent = 'Cutoff (OFF)';
        channel.setAttribute('opacity', '0');
        flow.setAttribute('opacity', '0');
      } else {
        var leftD = Math.min(30, 6 + vov * 8);
        var pinchRatio = Math.min(1, vds / vov);
        var rightD = Math.max(0, leftD * (1 - pinchRatio));
        var rightX = vds > vov ? Math.max(128, 178 - (vds - vov) * 12) : 178;
        channel.setAttribute('opacity', '0.88');
        channel.setAttribute('points', '68,96 178,96 ' + rightX.toFixed(0) + ',' + (96 + rightD).toFixed(1) + ' 68,' + (96 + leftD).toFixed(1));
        flow.setAttribute('opacity', vds > 0.05 ? '0.85' : '0');
        modeEl.textContent = vds < vov ? 'Triode (Resistor)' : 'Saturation (Pinched Off!)';
      }

      // Draw I_D vs V_DS curve for current V_GS (V_DS: 0..5 -> x: 280..455, I_D: 0..5.5 -> y: 184..44)
      var pts = [];
      for (var xV = 0; xV <= 5.01; xV += 0.2) {
        var px = 280 + (xV / 5) * 175;
        var py = 184 - Math.min(140, (idCalc(vgs, xV) / 5.5) * 140);
        pts.push((xV === 0 ? 'M ' : 'L ') + px.toFixed(1) + ' ' + py.toFixed(1));
      }
      curve.setAttribute('d', pts.join(' '));
      var qx = 280 + (vds / 5) * 175;
      var qy = 184 - Math.min(140, (id / 5.5) * 140);
      dot.setAttribute('cx', qx.toFixed(1));
      dot.setAttribute('cy', qy.toFixed(1));
    }
    vgsEl.addEventListener('input', update);
    vdsEl.addEventListener('input', update);
    update();
  })();

  // =========================================================================
  // SLIDE 8: BJT Mode Switcher
  // =========================================================================
  (function initSlide8() {
    var wrap = document.getElementById('s8-bjt');
    var title = document.getElementById('s8-mtitle');
    var l1 = document.getElementById('s8-l1'), l2 = document.getElementById('s8-l2');
    var l3 = document.getElementById('s8-l3'), l4 = document.getElementById('s8-l4'), l5 = document.getElementById('s8-l5');
    var ibW = document.getElementById('s8-ib-wire'), icW = document.getElementById('s8-ic-wire'), ieW = document.getElementById('s8-ie-wire');

    var modes = {
      cut: {
        t: 'CUTOFF (OFF)', l1: '• BE junction: Reverse/Off', l2: '• BC junction: Reverse',
        l3: 'I_B = I_C = I_E = 0', l4: 'V_BE < 0.7 V', l5: 'Acts like open switch', anim: false
      },
      act: {
        t: 'ACTIVE (AMPLIFIER)', l1: '• BE junction: Forward', l2: '• BC junction: Reverse',
        l3: 'I_C = β · I_B', l4: 'V_BE ≈ 0.7 V', l5: 'Check: V_CE > 0.2 V', anim: true
      },
      sat: {
        t: 'SATURATION (SWITCH ON)', l1: '• BE junction: Forward', l2: '• BC junction: Forward!',
        l3: 'I_C < β · I_B (forced)', l4: 'V_CE,sat ≈ 0.2 V', l5: 'Acts like closed switch', anim: true
      }
    };

    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      wrap.querySelectorAll('button').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      var m = modes[b.getAttribute('data-m')];
      title.textContent = m.t; l1.textContent = m.l1; l2.textContent = m.l2;
      l3.textContent = m.l3; l4.textContent = m.l4; l5.textContent = m.l5;
      var cls = m.anim ? 'anim-flow' : '';
      ibW.className.baseVal = cls; icW.className.baseVal = cls; ieW.className.baseVal = cls;
    });
    // Start animated in Active mode
    ibW.className.baseVal = 'anim-flow'; icW.className.baseVal = 'anim-flow'; ieW.className.baseVal = 'anim-flow';
  })();

  // =========================================================================
  // SLIDE 9: Amplifier Topology Explorer
  // =========================================================================
  (function initSlide9() {
    var wrap = document.getElementById('s9-topo');
    var stage = document.getElementById('s9-stage');
    var avEl = document.getElementById('s9-av');
    var rinEl = document.getElementById('s9-rin');
    var routEl = document.getElementById('s9-rout');
    var rows = document.querySelectorAll('#s9-tbl tbody tr');

    var data = {
      cs: {
        av: '−g_m (R_D ∥ r_o)', rin: 'R_G (Huge)', rout: 'R_D ∥ r_o',
        svg: '<rect x="10" y="10" width="460" height="198" rx="10" fill="#0d1118" stroke="#232c3a"/>' +
             '<text x="240" y="30" fill="#ff8f5a" font-size="11.5" font-family="monospace" font-weight="700" text-anchor="middle">COMMON-SOURCE (IN → GATE, OUT → DRAIN, SOURCE → GND)</text>' +
             '<path d="M 48 116 H 170" stroke="#5cb8ff" stroke-width="2.5" class="anim-flow"/>' +
             '<circle cx="48" cy="116" r="14" fill="#141a24" stroke="#5cb8ff" stroke-width="2"/><text x="48" y="120" fill="#5cb8ff" font-size="10.5" font-family="monospace" text-anchor="middle">v_in</text>' +
             '<rect x="170" y="76" width="104" height="80" rx="8" fill="#141a24" stroke="#ff8f5a" stroke-width="2"/>' +
             '<text x="222" y="110" fill="#f4f6fa" font-size="12" font-weight="700" text-anchor="middle">MOSFET</text>' +
             '<text x="222" y="130" fill="#ffd166" font-size="11" font-family="monospace" text-anchor="middle">Source = GND</text>' +
             '<path d="M 274 96 H 424" stroke="#4ce0b3" stroke-width="2.5" class="anim-flow"/>' +
             '<rect x="330" y="42" width="44" height="22" rx="4" fill="#141a24" stroke="#e4eaf3" stroke-width="1.6"/><text x="352" y="57" fill="#e4eaf3" font-size="10.5" font-family="monospace" text-anchor="middle">R_D</text>' +
             '<line x1="352" y1="64" x2="352" y2="96" stroke="#e4eaf3" stroke-width="1.8"/>' +
             '<circle cx="424" cy="96" r="14" fill="#141a24" stroke="#4ce0b3" stroke-width="2"/><text x="424" y="100" fill="#4ce0b3" font-size="10" font-family="monospace" text-anchor="middle">v_out</text>' +
             '<text x="240" y="186" fill="#a9b4c4" font-size="11.5" text-anchor="middle">High inverting gain — the workhorse voltage amplifier!</text>'
      },
      csdeg: {
        av: '−R_D / (1/g_m + R_S1)', rin: 'R_G (Huge)', rout: 'R_D (approx)',
        svg: '<rect x="10" y="10" width="460" height="198" rx="10" fill="#0d1118" stroke="#232c3a"/>' +
             '<text x="240" y="30" fill="#ffd166" font-size="11.5" font-family="monospace" font-weight="700" text-anchor="middle">CS WITH UNBYPASSED R_S1 (T-MODEL INSTANT GAIN!)</text>' +
             '<path d="M 48 96 H 170" stroke="#5cb8ff" stroke-width="2.5" class="anim-flow"/>' +
             '<circle cx="48" cy="96" r="14" fill="#141a24" stroke="#5cb8ff" stroke-width="2"/><text x="48" y="100" fill="#5cb8ff" font-size="10.5" font-family="monospace" text-anchor="middle">v_in</text>' +
             '<rect x="170" y="64" width="110" height="60" rx="8" fill="#141a24" stroke="#ffd166" stroke-width="2"/>' +
             '<text x="225" y="92" fill="#f4f6fa" font-size="11.5" font-weight="700" text-anchor="middle">T-Model: 1/g_m</text>' +
             '<text x="225" y="110" fill="#ffd166" font-size="10.5" font-family="monospace" text-anchor="middle">in series w/ R_S1</text>' +
             '<rect x="200" y="136" width="50" height="24" rx="4" fill="#141a24" stroke="#ff8f5a" stroke-width="1.8"/><text x="225" y="152" fill="#ff8f5a" font-size="10.5" font-family="monospace" text-anchor="middle">R_S1</text>' +
             '<line x1="225" y1="124" x2="225" y2="136" stroke="#ff8f5a" stroke-width="1.8"/>' +
             '<path d="M 280 90 H 424" stroke="#4ce0b3" stroke-width="2.5" class="anim-flow"/>' +
             '<circle cx="424" cy="90" r="14" fill="#141a24" stroke="#4ce0b3" stroke-width="2"/><text x="424" y="94" fill="#4ce0b3" font-size="10" font-family="monospace" text-anchor="middle">v_out</text>' +
             '<text x="240" y="186" fill="#a9b4c4" font-size="11.5" text-anchor="middle">Trades some gain for much better linearity (lower distortion)!</text>'
      },
      cd: {
        av: 'R_L′ / (1/g_m + R_L′) ≈ +1', rin: 'R_G (Huge)', rout: '(1/g_m) ∥ R_S (Tiny!)',
        svg: '<rect x="10" y="10" width="460" height="198" rx="10" fill="#0d1118" stroke="#232c3a"/>' +
             '<text x="240" y="30" fill="#4ce0b3" font-size="11.5" font-family="monospace" font-weight="700" text-anchor="middle">COMMON-DRAIN / SOURCE FOLLOWER (IN → GATE, OUT → SOURCE)</text>' +
             '<path d="M 48 106 H 170" stroke="#5cb8ff" stroke-width="2.5" class="anim-flow"/>' +
             '<circle cx="48" cy="106" r="14" fill="#141a24" stroke="#5cb8ff" stroke-width="2"/><text x="48" y="110" fill="#5cb8ff" font-size="10.5" font-family="monospace" text-anchor="middle">v_in</text>' +
             '<rect x="170" y="66" width="110" height="80" rx="8" fill="#141a24" stroke="#4ce0b3" stroke-width="2"/>' +
             '<text x="225" y="100" fill="#f4f6fa" font-size="12" font-weight="700" text-anchor="middle">Follower</text>' +
             '<text x="225" y="120" fill="#4ce0b3" font-size="10.5" font-family="monospace" text-anchor="middle">Drain = AC GND</text>' +
             '<path d="M 280 124 H 424" stroke="#4ce0b3" stroke-width="2.5" class="anim-flow"/>' +
             '<circle cx="424" cy="124" r="14" fill="#141a24" stroke="#4ce0b3" stroke-width="2"/><text x="424" y="128" fill="#4ce0b3" font-size="10" font-family="monospace" text-anchor="middle">v_out</text>' +
             '<text x="240" y="186" fill="#a9b4c4" font-size="11.5" text-anchor="middle">Voltage buffer: high R_in, tiny R_out (1/g_m) to drive heavy loads!</text>'
      },
      cg: {
        av: '+g_m R_D (Non-inv)', rin: '1/g_m (Tiny!)', rout: 'R_D (approx)',
        svg: '<rect x="10" y="10" width="460" height="198" rx="10" fill="#0d1118" stroke="#232c3a"/>' +
             '<text x="240" y="30" fill="#5cb8ff" font-size="11.5" font-family="monospace" font-weight="700" text-anchor="middle">COMMON-GATE (IN → SOURCE, OUT → DRAIN, GATE → AC GND)</text>' +
             '<path d="M 48 124 H 170" stroke="#5cb8ff" stroke-width="2.5" class="anim-flow"/>' +
             '<circle cx="48" cy="124" r="14" fill="#141a24" stroke="#5cb8ff" stroke-width="2"/><text x="48" y="128" fill="#5cb8ff" font-size="10.5" font-family="monospace" text-anchor="middle">v_in</text>' +
             '<rect x="170" y="66" width="110" height="80" rx="8" fill="#141a24" stroke="#5cb8ff" stroke-width="2"/>' +
             '<text x="225" y="100" fill="#f4f6fa" font-size="12" font-weight="700" text-anchor="middle">Common-Gate</text>' +
             '<text x="225" y="120" fill="#5cb8ff" font-size="10.5" font-family="monospace" text-anchor="middle">Gate = AC GND</text>' +
             '<path d="M 280 92 H 424" stroke="#4ce0b3" stroke-width="2.5" class="anim-flow"/>' +
             '<circle cx="424" cy="92" r="14" fill="#141a24" stroke="#4ce0b3" stroke-width="2"/><text x="424" y="96" fill="#4ce0b3" font-size="10" font-family="monospace" text-anchor="middle">v_out</text>' +
             '<text x="240" y="186" fill="#a9b4c4" font-size="11.5" text-anchor="middle">Non-inverting gain, low R_in — great for current buffering &amp; RF!</text>'
      }
    };

    function show(t) {
      var d = data[t];
      stage.innerHTML = d.svg;
      avEl.textContent = d.av;
      rinEl.textContent = d.rin;
      routEl.textContent = d.rout;
      rows.forEach(function (r) { r.classList.toggle('is-hl', r.getAttribute('data-t') === t); });
    }
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      wrap.querySelectorAll('button').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      show(b.getAttribute('data-t'));
    });
    show('cs');
  })();

  // =========================================================================
  // SLIDE 10: CS Amplifier Swing & Clipping Simulator
  // =========================================================================
  (function initSlide10() {
    var qEl = document.getElementById('s10-q');
    var aEl = document.getElementById('s10-amp');
    var qVal = document.getElementById('s10-q-val');
    var aVal = document.getElementById('s10-amp-val');
    var qLine = document.getElementById('s10-qline');
    var qLbl = document.getElementById('s10-qlbl');
    var ghost = document.getElementById('s10-ghost');
    var wave = document.getElementById('s10-wave');
    var headEl = document.getElementById('s10-head');
    var legEl = document.getElementById('s10-leg');
    var statusEl = document.getElementById('s10-status');
    var statusChip = document.getElementById('s10-status-chip');

    var VDD = 10.0, Vfloor = 1.5;
    function vToY(v) { return 168 - ((v - Vfloor) / (VDD - Vfloor)) * (168 - 36); }

    function update() {
      var q = parseFloat(qEl.value);
      var amp = parseFloat(aEl.value);
      qVal.textContent = q.toFixed(2) + ' V';
      aVal.textContent = '±' + amp.toFixed(2) + ' V';

      var qy = vToY(q);
      qLine.setAttribute('y1', qy.toFixed(1)); qLine.setAttribute('y2', qy.toFixed(1));
      qLbl.setAttribute('y', (qy - 6).toFixed(1));

      var head = VDD - q;
      var leg = q - Vfloor;
      headEl.textContent = head.toFixed(2) + ' V';
      legEl.textContent = leg.toFixed(2) + ' V';

      var clipTop = q + amp > VDD;
      var clipBot = q - amp < Vfloor;

      var gPts = [], wPts = [];
      for (var i = 0; i <= 100; i++) {
        var x = 36 + (i / 100) * 408;
        var v = q + amp * Math.sin((i / 100) * Math.PI * 4);
        var vc = Math.max(Vfloor, Math.min(VDD, v));
        gPts.push((i === 0 ? 'M ' : 'L ') + x.toFixed(1) + ' ' + Math.max(18, Math.min(200, vToY(v))).toFixed(1));
        wPts.push((i === 0 ? 'M ' : 'L ') + x.toFixed(1) + ' ' + vToY(vc).toFixed(1));
      }
      ghost.setAttribute('d', gPts.join(' '));
      wave.setAttribute('d', wPts.join(' '));

      if (clipTop && clipBot) {
        statusEl.textContent = 'Clipping BOTH rails!';
        wave.setAttribute('stroke', '#ff6b7a');
        statusChip.className = 'ro-chip red';
      } else if (clipTop) {
        statusEl.textContent = 'Top Clipping (Cutoff!)';
        wave.setAttribute('stroke', '#ff6b7a');
        statusChip.className = 'ro-chip red';
      } else if (clipBot) {
        statusEl.textContent = 'Bottom Clipping (Triode!)';
        wave.setAttribute('stroke', '#ffd166');
        statusChip.className = 'ro-chip';
      } else {
        statusEl.textContent = 'Clean Sine! (No Clipping)';
        wave.setAttribute('stroke', '#4ce0b3');
        statusChip.className = 'ro-chip mint';
      }
    }
    qEl.addEventListener('input', update);
    aEl.addEventListener('input', update);
    update();
  })();

  // =========================================================================
  // SLIDE 11: Interactive CMOS Gate Builder
  // =========================================================================
  (function initSlide11() {
    var gateWrap = document.getElementById('s11-gate');
    var btnA = document.getElementById('s11-a');
    var btnB = document.getElementById('s11-b');
    var btnC = document.getElementById('s11-c');
    var stage = document.getElementById('s11-stage');
    var outEl = document.getElementById('s11-out');
    var netEl = document.getElementById('s11-net');

    var gate = 'nand', A = 0, B = 0, C = 0;

    function swBox(x, y, lbl, isOn, isPmos) {
      var col = isOn ? (isPmos ? '#4ce0b3' : '#ff8f5a') : '#34425a';
      var fill = isOn ? (isPmos ? 'rgba(76,224,179,0.18)' : 'rgba(255,143,90,0.18)') : '#141a24';
      var txt = isOn ? 'ON' : 'OFF';
      return '<rect x="' + x + '" y="' + y + '" width="68" height="28" rx="6" fill="' + fill + '" stroke="' + col + '" stroke-width="2"/>' +
             '<text x="' + (x + 34) + '" y="' + (y + 18) + '" fill="' + (isOn ? '#f4f6fa' : '#7b8798') + '" font-size="11" font-family="monospace" font-weight="700" text-anchor="middle">' + lbl + ' ' + txt + '</text>';
    }

    function render() {
      btnA.textContent = 'A = ' + A;
      btnB.textContent = 'B = ' + B;
      btnC.textContent = 'C = ' + C;
      btnC.style.display = gate === 'complex' ? '' : 'none';

      var Y = 1;
      if (gate === 'nand') Y = (A && B) ? 0 : 1;
      else if (gate === 'nor') Y = (A || B) ? 0 : 1;
      else Y = (A && (B || C)) ? 0 : 1;

      outEl.textContent = Y ? '1 (HIGH — V_DD)' : '0 (LOW — GND)';
      netEl.textContent = Y ? 'PUN (PMOS pulls UP)' : 'PDN (NMOS pulls DOWN)';

      var punCol = Y ? '#4ce0b3' : '#2b3545';
      var pdnCol = !Y ? '#ff8f5a' : '#2b3545';
      var punCls = Y ? 'anim-flow' : '';
      var pdnCls = !Y ? 'anim-flow' : '';

      var s = '<rect x="10" y="8" width="460" height="209" rx="10" fill="#0d1118" stroke="#232c3a"/>' +
              '<text x="240" y="26" fill="#4ce0b3" font-size="11" font-family="monospace" font-weight="700" text-anchor="middle">V_DD (HIGH RAIL)</text>' +
              '<line x1="120" y1="32" x2="360" y2="32" stroke="#4ce0b3" stroke-width="2.5"/>' +
              '<text x="240" y="210" fill="#ff8f5a" font-size="11" font-family="monospace" font-weight="700" text-anchor="middle">GND (0 V RAIL)</text>' +
              '<line x1="120" y1="196" x2="360" y2="196" stroke="#ff8f5a" stroke-width="2.5"/>' +
              '<line x1="130" y1="114" x2="430" y2="114" stroke="' + (Y ? '#4ce0b3' : '#ff8f5a') + '" stroke-width="2.5"/>' +
              '<circle cx="430" cy="114" r="14" fill="#141a24" stroke="' + (Y ? '#4ce0b3' : '#ff8f5a') + '" stroke-width="2"/>' +
              '<text x="430" y="118" fill="#f4f6fa" font-size="11.5" font-family="monospace" font-weight="700" text-anchor="middle">Y=' + Y + '</text>';

      if (gate === 'nand') {
        // PUN: P(A) || P(B); PDN: N(A) series N(B)
        s += '<line x1="175" y1="32" x2="175" y2="114" stroke="' + (!A ? '#4ce0b3' : '#2b3545') + '" stroke-width="2.5" class="' + (!A ? 'anim-flow' : '') + '"/>' +
             '<line x1="285" y1="32" x2="285" y2="114" stroke="' + (!B ? '#4ce0b3' : '#2b3545') + '" stroke-width="2.5" class="' + (!B ? 'anim-flow' : '') + '"/>' +
             swBox(141, 58, 'P(A)', !A, true) + swBox(251, 58, 'P(B)', !B, true) +
             '<line x1="230" y1="114" x2="230" y2="196" stroke="' + pdnCol + '" stroke-width="2.5" class="' + pdnCls + '"/>' +
             swBox(196, 124, 'N(A)', !!A, false) + swBox(196, 160, 'N(B)', !!B, false);
      } else if (gate === 'nor') {
        // PUN: P(A) series P(B); PDN: N(A) || N(B)
        s += '<line x1="230" y1="32" x2="230" y2="114" stroke="' + punCol + '" stroke-width="2.5" class="' + punCls + '"/>' +
             swBox(196, 40, 'P(A)', !A, true) + swBox(196, 76, 'P(B)', !B, true) +
             '<line x1="175" y1="114" x2="175" y2="196" stroke="' + (A ? '#ff8f5a' : '#2b3545') + '" stroke-width="2.5" class="' + (A ? 'anim-flow' : '') + '"/>' +
             '<line x1="285" y1="114" x2="285" y2="196" stroke="' + (B ? '#ff8f5a' : '#2b3545') + '" stroke-width="2.5" class="' + (B ? 'anim-flow' : '') + '"/>' +
             swBox(141, 140, 'N(A)', !!A, false) + swBox(251, 140, 'N(B)', !!B, false);
      } else {
        // Complex: Y = (A*(B+C))' -> PDN: N(A) in series with (N(B) || N(C)); PUN: P(A) || (P(B) series P(C))
        var pBC = (!B && !C);
        s += '<line x1="165" y1="32" x2="165" y2="114" stroke="' + (!A ? '#4ce0b3' : '#2b3545') + '" stroke-width="2.5" class="' + (!A ? 'anim-flow' : '') + '"/>' +
             '<line x1="290" y1="32" x2="290" y2="114" stroke="' + (pBC ? '#4ce0b3' : '#2b3545') + '" stroke-width="2.5" class="' + (pBC ? 'anim-flow' : '') + '"/>' +
             swBox(131, 58, 'P(A)', !A, true) + swBox(256, 40, 'P(B)', !B, true) + swBox(256, 76, 'P(C)', !C, true) +
             '<line x1="230" y1="114" x2="230" y2="156" stroke="' + pdnCol + '" stroke-width="2.5" class="' + pdnCls + '"/>' +
             '<line x1="175" y1="156" x2="285" y2="156" stroke="' + pdnCol + '" stroke-width="2"/>' +
             '<line x1="175" y1="156" x2="175" y2="196" stroke="' + (A && B ? '#ff8f5a' : '#2b3545') + '" stroke-width="2.5" class="' + (A && B ? 'anim-flow' : '') + '"/>' +
             '<line x1="285" y1="156" x2="285" y2="196" stroke="' + (A && C ? '#ff8f5a' : '#2b3545') + '" stroke-width="2.5" class="' + (A && C ? 'anim-flow' : '') + '"/>' +
             swBox(196, 122, 'N(A)', !!A, false) + swBox(141, 162, 'N(B)', !!B, false) + swBox(251, 162, 'N(C)', !!C, false);
      }
      stage.innerHTML = s;
    }

    gateWrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      gateWrap.querySelectorAll('button').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      gate = b.getAttribute('data-g');
      render();
    });
    btnA.addEventListener('click', function () { A = A ? 0 : 1; render(); });
    btnB.addEventListener('click', function () { B = B ? 0 : 1; render(); });
    btnC.addEventListener('click', function () { C = C ? 0 : 1; render(); });
    render();
  })();

  // =========================================================================
  // SLIDE 12: CMOS Inverter VTC & Noise Margin Lab
  // =========================================================================
  (function initSlide12() {
    var ratioEl = document.getElementById('s12-ratio');
    var ratioVal = document.getElementById('s12-ratio-val');
    var matchBtn = document.getElementById('s12-match');
    var vtc = document.getElementById('s12-vtc');
    var vmLine = document.getElementById('s12-vm-line');
    var vmDot = document.getElementById('s12-vm-dot');
    var vmLbl = document.getElementById('s12-vm-lbl');
    var nmhBar = document.getElementById('s12-nmh-bar');
    var nmlBar = document.getElementById('s12-nml-bar');
    var nmhVal = document.getElementById('s12-nmh-val');
    var nmlVal = document.getElementById('s12-nml-val');
    var vmEl = document.getElementById('s12-vm');
    var tipEl = document.getElementById('s12-tip');

    var VDD = 1.8, Vt = 0.45;
    function update() {
      var r = parseFloat(ratioEl.value); // beta_n / beta_p
      var sq = Math.sqrt(r);
      var vm = (VDD - Vt + sq * Vt) / (1 + sq);
      ratioVal.textContent = r.toFixed(2) + (Math.abs(r - 1) < 0.06 ? ' (Matched)' : (r > 1 ? ' (NMOS↑)' : ' (PMOS↑)'));
      vmEl.textContent = vm.toFixed(2) + ' V';

      // Approximate V_IL and V_IH around V_M
      var vil = Math.max(0.25, vm - 0.16);
      var vih = Math.min(VDD - 0.25, vm + 0.16);
      var nml = vil;
      var nmh = VDD - vih;

      nmhVal.textContent = nmh.toFixed(2) + ' V';
      nmlVal.textContent = nml.toFixed(2) + ' V';
      nmhBar.setAttribute('width', Math.round((nmh / 1.2) * 164));
      nmlBar.setAttribute('width', Math.round((nml / 1.2) * 164));

      var xVm = 44 + (vm / VDD) * 210;
      var yVm = 190 - (vm / VDD) * 172;
      vmLine.setAttribute('x1', xVm.toFixed(1)); vmLine.setAttribute('x2', xVm.toFixed(1));
      vmDot.setAttribute('cx', xVm.toFixed(1)); vmDot.setAttribute('cy', yVm.toFixed(1));
      vmLbl.setAttribute('x', (xVm + 7).toFixed(1)); vmLbl.setAttribute('y', (yVm - 6).toFixed(1));

      // Smooth S-curve VTC centered on xVm
      var pts = [];
      for (var i = 0; i <= 60; i++) {
        var vin = (i / 60) * VDD;
        var vout = VDD / (1 + Math.exp(14 * (vin - vm)));
        var px = 44 + (vin / VDD) * 210;
        var py = 190 - (vout / VDD) * 172;
        pts.push((i === 0 ? 'M ' : 'L ') + px.toFixed(1) + ' ' + py.toFixed(1));
      }
      vtc.setAttribute('d', pts.join(' '));

      if (Math.abs(r - 1) < 0.08) tipEl.textContent = 'Symmetric! Max equal noise immunity.';
      else if (r > 1) tipEl.textContent = 'Stronger NMOS shifts V_M left → smaller NM_L.';
      else tipEl.textContent = 'Stronger PMOS shifts V_M right → smaller NM_H.';
    }
    ratioEl.addEventListener('input', update);
    matchBtn.addEventListener('click', function () { ratioEl.value = 1; update(); });
    update();
  })();

  // =========================================================================
  // SLIDE 13: Delay & Power Visualizer
  // =========================================================================
  (function initSlide13() {
    var mWrap = document.getElementById('s13-method');
    var vddEl = document.getElementById('s13-vdd');
    var vddVal = document.getElementById('s13-vdd-val');
    var vout = document.getElementById('s13-vout');
    var tline = document.getElementById('s13-tline');
    var span = document.getElementById('s13-span');
    var tlbl = document.getElementById('s13-tlbl');
    var delayEl = document.getElementById('s13-delay');
    var pwrEl = document.getElementById('s13-pwr');
    var noteEl = document.getElementById('s13-note');
    var method = 'rc';

    function update() {
      var vdd = parseFloat(vddEl.value);
      vddVal.textContent = vdd.toFixed(1) + ' V';
      var Vt = 0.45;
      // Realistic delay scaling: t_p ~ V_DD / (V_DD - V_t)^2
      var baseFactor = 1.8 / Math.pow(1.8 - Vt, 2);
      var curFactor = vdd / Math.pow(vdd - Vt, 2);
      var tPs = 34.7 * (curFactor / baseFactor);
      var pRatio = Math.pow(vdd / 1.8, 2);

      delayEl.textContent = tPs.toFixed(1) + ' ps';
      pwrEl.textContent = pRatio.toFixed(2) + '×';
      noteEl.textContent = method === 'iavg'
        ? 'Method 1 tracks V_DD changes accurately!'
        : 'Method 2: 0.693 · R_eq · C_tot (fast at fixed V_DD)';

      var xMid = Math.max(150, Math.min(340, 120 + tPs * 2.4));
      tline.setAttribute('x1', xMid.toFixed(1)); tline.setAttribute('x2', xMid.toFixed(1));
      span.setAttribute('x2', xMid.toFixed(1));
      tlbl.setAttribute('x', ((120 + xMid) / 2).toFixed(1));
      vout.setAttribute('d', 'M 26 128 L 120 128 Q ' + (120 + (xMid - 120) * 0.45).toFixed(1) + ' 128 ' + xMid.toFixed(1) + ' 158 T 452 190');
    }
    mWrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      mWrap.querySelectorAll('button').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      method = b.getAttribute('data-m');
      update();
    });
    vddEl.addEventListener('input', update);
    update();
  })();

  // =========================================================================
  // SLIDE 14: 6T SRAM Cell Animator
  // =========================================================================
  (function initSlide14() {
    var wrap = document.getElementById('s14-mode');
    var wLine = document.getElementById('s14-w-line');
    var wLbl = document.getElementById('s14-w-lbl');
    var a1 = document.getElementById('s14-a1'), a2 = document.getElementById('s14-a2');
    var wg1 = document.getElementById('s14-wg1'), wg2 = document.getElementById('s14-wg2');
    var bV = document.getElementById('s14-b-v'), bbV = document.getElementById('s14-bb-v');
    var tug = document.getElementById('s14-tug');
    var banner = document.getElementById('s14-banner');
    var phip = document.getElementById('s14-phip');
    var phis = document.getElementById('s14-phis');
    var rule = document.getElementById('s14-rule');
    var qTxt = document.getElementById('s14-q-txt'), qbTxt = document.getElementById('s14-qb-txt');

    function setMode(m) {
      if (m === 'hold') {
        wLine.setAttribute('stroke', '#a9b4c4'); wg1.setAttribute('stroke', '#3a475c'); wg2.setAttribute('stroke', '#3a475c');
        wLbl.textContent = 'Wordline W = 0 (Access OFF)'; wLbl.setAttribute('fill', '#a9b4c4');
        a1.setAttribute('stroke', '#3a475c'); a2.setAttribute('stroke', '#3a475c');
        bV.textContent = 'V_DD/2'; bbV.textContent = 'V_DD/2';
        qTxt.textContent = 'Q=0'; qbTxt.textContent = 'Q̄=1';
        tug.setAttribute('opacity', '0');
        phip.textContent = 'OFF'; phis.textContent = 'OFF';
        rule.textContent = 'Sizing Rule: — (Cell isolated)';
        banner.textContent = 'Hold: W = 0 isolates the cell; cross-coupled inverters lock Q = 0 and Q̄ = 1.';
      } else if (m === 'read') {
        wLine.setAttribute('stroke', '#ffd166'); wg1.setAttribute('stroke', '#ffd166'); wg2.setAttribute('stroke', '#ffd166');
        wLbl.textContent = 'Wordline W = V_DD (Access ON!)'; wLbl.setAttribute('fill', '#ffd166');
        a1.setAttribute('stroke', '#ffd166'); a2.setAttribute('stroke', '#5cb8ff');
        bV.textContent = 'V_DD/2 − ΔV'; bbV.textContent = 'V_DD/2 + ΔV';
        qTxt.textContent = 'Q<V_tn'; qbTxt.textContent = 'Q̄=1';
        tug.setAttribute('d', 'M 48 64 V 118 H 206 V 176');
        tug.setAttribute('stroke', '#ffd166');
        tug.setAttribute('opacity', '0.95');
        phip.textContent = '1st (ON→OFF)'; phis.textContent = '3rd (ON!)';
        rule.textContent = 'READ: N1 (Tri) ≥ A1 (Sat) → caps W_a';
        banner.textContent = 'READ 0: Current flows B → A1 → N1 → GND. Keep bump V_Q < V_tn!';
      } else {
        wLine.setAttribute('stroke', '#ffd166'); wg1.setAttribute('stroke', '#ffd166'); wg2.setAttribute('stroke', '#ffd166');
        wLbl.textContent = 'Wordline W = V_DD (Write Drivers ON!)'; wLbl.setAttribute('fill', '#ffd166');
        a1.setAttribute('stroke', '#5cb8ff'); a2.setAttribute('stroke', '#ff6b7a');
        bV.textContent = 'V_DD (1)'; bbV.textContent = '0 V (0)';
        qTxt.textContent = 'Q→1'; qbTxt.textContent = 'Q̄→0';
        tug.setAttribute('d', 'M 314 62 V 118 H 472 V 196');
        tug.setAttribute('stroke', '#ff6b7a');
        tug.setAttribute('opacity', '0.95');
        phip.textContent = 'OFF (0)'; phis.textContent = 'OFF (0)';
        rule.textContent = 'WRITE: A2 (Tri) ≥ P2 (Sat) → caps W_p';
        banner.textContent = 'WRITE 1: A2 overpowers P2 to yank Q̄ below V_t → cell flips!';
      }
    }

    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      wrap.querySelectorAll('button').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      setMode(b.getAttribute('data-m'));
    });
  })();

  // =========================================================================
  // SLIDE 15: Interactive Exam-Day Checklist
  // =========================================================================
  (function initSlide15() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('#s15-grid .chk-card'));
    var scoreEl = document.getElementById('s15-score');
    var restartBtn = document.getElementById('s15-restart');

    function updateScore() {
      var done = cards.filter(function (c) { return c.classList.contains('is-done'); }).length;
      scoreEl.textContent = done + ' / ' + cards.length + ' Ready' + (done === cards.length ? ' ★' : '');
    }
    function toggle(c) {
      var on = c.classList.toggle('is-done');
      c.setAttribute('aria-checked', on ? 'true' : 'false');
      c.querySelector('.chk-box').textContent = on ? '✓' : '';
      updateScore();
    }
    cards.forEach(function (c) {
      c.addEventListener('click', function () { toggle(c); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(c); }
      });
    });
    restartBtn.addEventListener('click', function () { goTo(0); });
  })();

  // Initial slide from URL hash (#s=N)
  var m = (location.hash || '').match(/s=(\d+)/);
  goTo(m ? parseInt(m[1], 10) - 1 : 0, true);
})();
