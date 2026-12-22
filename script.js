(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  $('#year').textContent = new Date().getFullYear();

  // Mobile navigation
  const menuToggle = $('#menuToggle'), navLinks = $('#navLinks');
  menuToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  $$('.nav-links a').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open'); menuToggle.setAttribute('aria-expanded','false');
  }));

  // Reveal on entry and reverse smoothly when scrolling back.
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
      else entry.target.classList.remove('visible');
    }), { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    $$('.reveal').forEach(el => revealObserver.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('visible'));

  // Count up only to verified profile metrics.
  const metricObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target, end = Number(el.dataset.count), decimals = Number(el.dataset.decimals || 0), start = performance.now(), duration = 1150;
    const tick = now => {
      const t = Math.min(1, (now-start)/duration), eased = 1-Math.pow(1-t,3);
      el.textContent = (end*eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick); metricObserver.unobserve(el);
  }), {threshold:.6});
  $$('.metric-number').forEach(el => metricObserver.observe(el));

  // Project category filters.
  $$('.filter-btn').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter-btn').forEach(b => b.classList.toggle('active', b===btn));
    const value = btn.dataset.filter;
    $$('.project-card').forEach(card => {
      const match = value === 'all' || card.dataset.category.split(' ').includes(value);
      card.style.display = match ? '' : 'none';
    });
  }));

  // Project details modal.
  const modal = $('#projectModal');
  const openModal = () => { modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; $('.modal-close').focus(); };
  const closeModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow=''; };
  $('.project-card').addEventListener('click', openModal);
  $('.project-card').addEventListener('keydown', e => { if (e.key==='Enter' || e.key===' ') {e.preventDefault();openModal();} });
  $$('[data-close]').forEach(el => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });

  // Contact form: opens an email draft; it does not pretend to send through a backend.
  const toast = $('#toast'); let toastTimer;
  function showToast(message) { toast.textContent=message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),4200); }
 // WhatsApp and Email contact options

function getContactMessage() {
  const form = $('#contactForm');

  if (!form.reportValidity()) return null;

  const name = $('#visitorName').value.trim();
  const email = $('#visitorEmail').value.trim();
  const scope = $('#visitorScope').value.trim();

  return `Hello Aariyadhevan!

Name: ${name}
Email: ${email}

Project Scope:
${scope}`;
}

$('#sendWhatsApp').addEventListener('click', () => {
  const message = getContactMessage();
  if (!message) return;

  const url = 'https://wa.me/916369180531?text='
    + encodeURIComponent(message);

  window.open(url, '_blank');
});

$('#sendEmail').addEventListener('click', () => {
  const message = getContactMessage();
  if (!message) return;

  const subject = encodeURIComponent(
    'Portfolio enquiry from ' + $('#visitorName').value.trim()
  );

  const url = 'https://mail.google.com/mail/?view=cm&fs=1'
    + '&to=vjaariya@gmail.com'
    + '&su=' + subject
    + '&body=' + encodeURIComponent(message);

  window.open(url, '_blank');
});

  // Lightweight ember particles; disabled when reduced motion is preferred.
  const canvas = $('#embers'), ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles = [], width=0, height=0, raf;
  function resize(){ width=canvas.width=window.innerWidth*devicePixelRatio; height=canvas.height=window.innerHeight*devicePixelRatio; canvas.style.width=window.innerWidth+'px'; canvas.style.height=window.innerHeight+'px'; particles = Array.from({length:Math.min(42,Math.floor(window.innerWidth/24))},()=>({x:Math.random()*width,y:Math.random()*height,r:(Math.random()*1.5+.35)*devicePixelRatio,v:(Math.random()*.23+.07)*devicePixelRatio,a:Math.random()*.55+.1,dr:(Math.random()-.5)*.12})); }
  function draw(){ ctx.clearRect(0,0,width,height); for(const p of particles){ p.y-=p.v; p.x+=p.dr; if(p.y<0){p.y=height+5;p.x=Math.random()*width;} if(p.x<0||p.x>width)p.dr*=-1; ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(255,55,70,${p.a})`;ctx.shadowBlur=10*devicePixelRatio;ctx.shadowColor='rgba(255,25,45,.8)';ctx.fill(); } raf=requestAnimationFrame(draw); }
  resize(); window.addEventListener('resize', resize); if(!reduced) draw();
  window.addEventListener('pagehide',()=>cancelAnimationFrame(raf));

  // Cinematic motion layer inspired by the supplied reference video.
  // Keeps the existing content and interactions intact.
  const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!motionReduced) {
    document.body.classList.add('cinematic-motion-ready');

    // Thin red scroll-progress beam.
    const progress = document.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progress);

    // Soft red cursor aura on precise-pointer devices only.
    const cursorAura = document.createElement('div');
    cursorAura.className = 'cursor-aura';
    cursorAura.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursorAura);
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover) {
      window.addEventListener('pointermove', event => {
        cursorAura.style.setProperty('--cursor-x', `${event.clientX}px`);
        cursorAura.style.setProperty('--cursor-y', `${event.clientY}px`);
        cursorAura.classList.add('active');
      }, { passive: true });
      document.addEventListener('pointerleave', () => cursorAura.classList.remove('active'));
    } else {
      cursorAura.remove();
    }

    // Smooth parallax and progress updates, throttled to one animation frame.
    const heroVisual = $('.hero-visual');
    let motionFrame = 0;
    const updateScrollMotion = () => {
      if (motionFrame) return;
      motionFrame = requestAnimationFrame(() => {
        motionFrame = 0;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progressValue = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        progress.style.transform = `scaleX(${progressValue})`;
        document.body.classList.toggle('has-scrolled', window.scrollY > 30);
        if (heroVisual) {
          const shift = Math.min(46, window.scrollY * 0.055);
          heroVisual.style.setProperty('--hero-parallax', `${shift}px`);
        }
      });
    };
    window.addEventListener('scroll', updateScrollMotion, { passive: true });
    window.addEventListener('resize', updateScrollMotion, { passive: true });
    updateScrollMotion();

    // Gentle 3D tilt on the project card, with safe reset on touch/leave.
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (finePointer) {
      $$('.project-card').forEach(card => {
        card.addEventListener('pointermove', event => {
          const rect = card.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width;
          const py = (event.clientY - rect.top) / rect.height;
          const rotateY = (px - 0.5) * 5;
          const rotateX = (0.5 - py) * 4;
          card.style.setProperty('--tilt-x', `${rotateX.toFixed(2)}deg`);
          card.style.setProperty('--tilt-y', `${rotateY.toFixed(2)}deg`);
        });
        card.addEventListener('pointerleave', () => {
          card.style.setProperty('--tilt-x', '0deg');
          card.style.setProperty('--tilt-y', '0deg');
        });
      });
    }

    // Staggered motion for rows and tiles when their section enters view.
    $$('.metric-card, .focus-row, .timeline-item, .tool-tile, .skill-chip-list span').forEach((item, index) => {
      item.style.setProperty('--motion-order', index % 6);
      item.classList.add('motion-stagger');
    });

    // Update the active navigation link as sections pass through the viewport.
    const navTargets = $$('.nav-links a[href^="#"]');
    if ('IntersectionObserver' in window && navTargets.length) {
      const navObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          navTargets.forEach(link => link.classList.toggle('current', link.getAttribute('href') === `#${entry.target.id}`));
        });
      }, { rootMargin: '-32% 0px -58% 0px', threshold: 0 });
      navTargets.forEach(link => {
        const target = $(link.getAttribute('href'));
        if (target) navObserver.observe(target);
      });
    }
  }

})();
