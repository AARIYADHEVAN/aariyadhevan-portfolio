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
  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#visitorName').value.trim(), email = $('#visitorEmail').value.trim(), scope = $('#visitorScope').value.trim();
    if (!name || !email || !scope) { showToast('Please complete all fields before continuing.'); return; }
    const subject = encodeURIComponent('Portfolio enquiry from ' + name);
    const body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\nProject scope:\n' + scope);
    showToast('Opening your email app with the message prepared…');
    window.location.href = `mailto:vjaariya@gmail.com?subject=${subject}&body=${body}`;
  });

  // Lightweight ember particles; disabled when reduced motion is preferred.
  const canvas = $('#embers'), ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles = [], width=0, height=0, raf;
  function resize(){ width=canvas.width=window.innerWidth*devicePixelRatio; height=canvas.height=window.innerHeight*devicePixelRatio; canvas.style.width=window.innerWidth+'px'; canvas.style.height=window.innerHeight+'px'; particles = Array.from({length:Math.min(42,Math.floor(window.innerWidth/24))},()=>({x:Math.random()*width,y:Math.random()*height,r:(Math.random()*1.5+.35)*devicePixelRatio,v:(Math.random()*.23+.07)*devicePixelRatio,a:Math.random()*.55+.1,dr:(Math.random()-.5)*.12})); }
  function draw(){ ctx.clearRect(0,0,width,height); for(const p of particles){ p.y-=p.v; p.x+=p.dr; if(p.y<0){p.y=height+5;p.x=Math.random()*width;} if(p.x<0||p.x>width)p.dr*=-1; ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(255,55,70,${p.a})`;ctx.shadowBlur=10*devicePixelRatio;ctx.shadowColor='rgba(255,25,45,.8)';ctx.fill(); } raf=requestAnimationFrame(draw); }
  resize(); window.addEventListener('resize', resize); if(!reduced) draw();
  window.addEventListener('pagehide',()=>cancelAnimationFrame(raf));
})();
