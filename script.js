(function () {
  // ============ Billboard scale: fit 400x150 stage into the parent slot ============
  const STAGE_W = 400;
  const STAGE_H = 150;
  const stage = document.getElementById('stage');
  const params = new URLSearchParams(location.search);
  const scaleOverride = parseFloat(params.get('bb_scale'));

  function applyScale() {
    let s;
    if (!isNaN(scaleOverride) && scaleOverride > 0) {
      s = scaleOverride;
    } else {
      s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
      if (!isFinite(s) || s <= 0) s = 1;
    }
    document.documentElement.style.setProperty('--bb-scale', s);
  }
  applyScale();
  window.addEventListener('resize', applyScale);

  const panel = document.getElementById('panel');
  const logo = document.getElementById('logo');
  const logoHalo = document.getElementById('logoHalo');
  const card1 = document.getElementById('card1');
  const card2 = document.getElementById('card2');
  const card3 = document.getElementById('card3');
  const card4 = document.getElementById('card4');
  const cards = [card1, card2, card3, card4];
  const cta = document.getElementById('cta');
  const burst = document.getElementById('burst');
  const brandPanel = document.getElementById('brandPanel');
  const bpNum = document.getElementById('bpNum');
  const bpUnit = document.getElementById('bpUnit');
  const bpSub1Words = document.querySelectorAll('#bpSub1 .bp-word');
  const bpSub2Words = document.querySelectorAll('#bpSub2 .bp-word');

  const toFa = n => String(Math.round(n)).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);

  cta.addEventListener('click', () => fire_tag(ALL_EVENT_TYPES.CLICK2));
  logo.addEventListener('click', () => fire_tag(ALL_EVENT_TYPES.CLICK3));

  // Corner entry positions
  const entries = [
    { x: -260, y: -120, rot: -25 },
    { x:  260, y: -120, rot:  25 },
    { x: -260, y:  120, rot:  20 },
    { x:  260, y:  120, rot: -20 },
  ];
  // Fan spread centered on frame
  const fan = [
    { x: -135, y: 0, rot: -8 },
    { x: -45,  y: -6, rot: -3 },
    { x: 45,   y: -6, rot:  3 },
    { x: 135,  y: 0, rot:  8 },
  ];

  cards.forEach((c, i) => {
    gsap.set(c, { x: entries[i].x, y: entries[i].y, rotation: entries[i].rot, scale: 0.6, opacity: 0 });
  });

  // ====================== SLIDE 1: CARDS (no background) ======================
  fire_tag(ALL_EVENT_TYPES.VISIT_SLIDE01);
  const __seek = new URLSearchParams(location.search).get('t');
  const tl = gsap.timeline({ paused: !!__seek });

  // Logo fades in center-top first (small placeholder)
  tl.fromTo(logo,
    { opacity: 0, scale: 0.6, y: -10 },
    { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'back.out(2)', immediateRender: false }
  );

  // Cards fly in from 4 corners
  tl.add('fly', '+=0.1');
  cards.forEach((c, i) => {
    tl.to(c, {
      x: 0, y: 0, rotation: 0, scale: 1, opacity: 1,
      duration: 0.65, ease: 'back.out(1.7)'
    }, `fly+=${i * 0.1}`);
  });

  // Logo fades to make way for cards stacked center
  tl.to(logo, { opacity: 0, scale: 0.7, duration: 0.35, ease: 'power2.in' }, '-=0.3');

  // Shuffle wiggle
  tl.add('shuffle', '+=0.1');
  cards.forEach((c, i) => {
    tl.to(c, {
      rotation: (i % 2 === 0 ? -8 : 8),
      y: -4, scale: 1.04,
      duration: 0.22, ease: 'power2.inOut'
    }, `shuffle+=${i * 0.05}`);
  });
  tl.to(cards, { rotation: 0, y: 0, scale: 1, duration: 0.28, ease: 'power2.out', stagger: 0.04 });

  // Fan out
  tl.call(() => fire_tag(ALL_EVENT_TYPES.VISIT_SLIDE02));
  tl.add('fan', '+=0.1');
  cards.forEach((c, i) => {
    tl.to(c, {
      x: fan[i].x, y: fan[i].y, rotation: fan[i].rot,
      duration: 0.65, ease: 'power3.out'
    }, `fan+=${i * 0.06}`);
  });

  // Sequential bounce highlights
  cards.forEach((c) => {
    tl.to(c, { scale: 1.12, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.inOut' }, '>-=0.05');
  });

  // Hold fan
  tl.to({}, { duration: 1.6 });

  // ====================== SLIDE 2: LOGO LEFT + PANEL RIGHT ======================
  tl.call(() => fire_tag(ALL_EVENT_TYPES.VISIT_SLIDE03));
  tl.add('morph', '+=0.1');

  // Cards collapse to center with rotation & fade
  cards.forEach((c, i) => {
    tl.to(c, {
      x: 0, y: 0, rotation: 280 + (i * 70), scale: 0.25, opacity: 0,
      duration: 0.55, ease: 'power2.in'
    }, `morph+=${i * 0.05}`);
  });

  // Spark burst at collapse center (stage-local coords)
  tl.call(() => spawnSparks(16, 75, STAGE_W / 2, 55), null, 'morph+=0.4');

  // Right panel slides in from right
  tl.fromTo(panel,
    { opacity: 0, x: 60 },
    { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out', immediateRender: false },
    'morph+=0.45'
  );

  // Logo grows big on LEFT (move from center-top 36px to left-center 74px)
  tl.set(logo, { xPercent: -50 }, 'morph+=0.45');
  tl.to(logo, {
    left: 70,
    top: 50,
    height: 58,
    x: 0,
    opacity: 1,
    scale: 1,
    duration: 0.75,
    ease: 'power3.inOut'
  }, 'morph+=0.45');

  // Logo halo appears + pulses
  tl.to(logoHalo, { opacity: 1, duration: 0.55, ease: 'power2.out' }, 'morph+=0.5');
  tl.call(() => {
    gsap.to(logoHalo, {
      scale: 1.2, opacity: 0.85,
      duration: 1.9, yoyo: true, repeat: -1, ease: 'sine.inOut',
      transformOrigin: 'center'
    });
  });

  // Logo heartbeat — double-beat rhythm
  tl.call(() => {
    gsap.to(logo, {
      keyframes: [
        { scale: 1.08, duration: 0.14, ease: 'power2.out' },
        { scale: 1.0,  duration: 0.14, ease: 'power2.in' },
        { scale: 1.12, duration: 0.16, ease: 'power2.out' },
        { scale: 1.0,  duration: 0.22, ease: 'power2.in' },
        { scale: 1.0,  duration: 0.9 }
      ],
      repeat: -1,
      transformOrigin: 'center'
    });
  });

  // Set up text animation starting states
  gsap.set([...bpSub1Words, ...bpSub2Words], { opacity: 0, y: 8, filter: 'blur(4px)' });
  gsap.set(bpUnit, { opacity: 0, x: -10, scale: 0.7, transformOrigin: 'right center' });
  gsap.set(bpNum, { transformOrigin: 'center center' });

  // Brand panel container fades in
  tl.fromTo(brandPanel,
    { opacity: 0, x: 18 },
    { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out', immediateRender: false },
    'morph+=0.75'
  );

  // Number counter 0 → 500 with scale pop
  const bpCounter = { v: 0 };
  tl.fromTo(bpNum,
    { scale: 0.4, opacity: 0, rotationX: -90 },
    { scale: 1, opacity: 1, rotationX: 0, duration: 0.7, ease: 'back.out(2.2)', immediateRender: false },
    'morph+=0.8'
  );
  tl.to(bpCounter, {
    v: 500,
    duration: 0.95,
    ease: 'power2.out',
    onUpdate: () => { bpNum.textContent = toFa(bpCounter.v); }
  }, '<+=0.05');
  tl.to(bpNum, { scale: 1.22, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.inOut' });

  // Unit "گیگ" slides in from right after number
  tl.to(bpUnit, {
    opacity: 1, x: 0, scale: 1,
    duration: 0.45, ease: 'back.out(2.5)'
  }, '-=0.35');

  // Sub-line 1 words fade-up with blur + stagger
  tl.to(bpSub1Words, {
    opacity: 1, y: 0, filter: 'blur(0px)',
    duration: 0.5, ease: 'power3.out', stagger: 0.12
  }, '-=0.25');

  // Sub-line 2 words
  tl.to(bpSub2Words, {
    opacity: 1, y: 0, filter: 'blur(0px)',
    duration: 0.5, ease: 'power3.out', stagger: 0.12
  }, '-=0.3');

  // Accent words flash
  tl.to('.bp-accent', {
    textShadow: '0 0 16px rgba(34, 211, 238, 1)',
    duration: 0.35, yoyo: true, repeat: 1, ease: 'power2.inOut'
  }, '-=0.2');

  // CTA lands in center of right panel from the first moment of slide 2
  tl.call(() => cta.classList.remove('tapesh'), null, 'morph');
  tl.set(cta, {
    left: 294,
    xPercent: -50,
    top: 108,
    x: 0,
    scale: 0.85,
    padding: '5px 9px',
    fontSize: 10.5,
    opacity: 0
  }, 'morph');
  tl.to(cta, {
    opacity: 1,
    duration: 0.5,
    ease: 'power2.out'
  }, 'morph+=0.45');

  // CTA gentle pulse
  tl.call(() => {
    gsap.to(cta, { scale: 1.04, duration: 0.65, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });

  // Small sparkle around logo
  tl.call(() => spawnSparks(10, 75, 90, 50), null, 'morph+=1.2');

  // Brand panel gentle float
  tl.call(() => brandPanel.classList.add('float'));

  // Hold final
  tl.to({}, { duration: 4 });

  // Spark helper
  function spawnSparks(count, centerY, centerX, spread) {
    const colors = ['#22D3EE', '#FFD966', '#4ADE80', '#A78BFA', '#EF3B32', '#fff'];
    const cx = centerX;
    const cy = centerY;
    const distBase = spread !== undefined ? spread : 50;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      const color = colors[i % colors.length];
      s.style.color = color;
      s.style.background = color;
      s.style.left = cx + 'px';
      s.style.top = cy + 'px';
      burst.appendChild(s);
      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.3);
      const dist = distBase + Math.random() * 30;
      gsap.fromTo(s,
        { opacity: 1, scale: 1 },
        {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          opacity: 0,
          scale: 0.3,
          duration: 0.9,
          ease: 'power2.out',
          onComplete: () => s.remove()
        }
      );
    }
  }

  if (__seek) tl.seek(parseFloat(__seek));

  // Reload
  setTimeout(() => {
    fire_tag(ALL_EVENT_TYPES.LOOP);
    location.reload();
  }, 30000);
})();
