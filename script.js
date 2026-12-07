const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

/* ─── Navbar, scroll progress & active link ─── */
const navbar = document.getElementById('navbar');
const progress = document.getElementById('scrollProgress');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
const sections = [...navAnchors]
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

function onScroll() {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 50);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    let current = null;
    sections.forEach(sec => {
        if (sec.getBoundingClientRect().top <= window.innerHeight * 0.35) current = sec.id;
    });
    navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ─── Mobile menu ─── */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function setMenu(open) {
    navLinks.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
}

navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ─── Reveal on scroll (staggered) ─── */
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

const staggerGroups = ['.project-card', '.stat', '.trailer-list li', '.timeline li'];

document.querySelectorAll('.section-header, .about-card, .about-lead, .stat, .timeline li, .project-card, .player-wrap, .trailer-list li, .contact-content')
    .forEach(el => {
        el.classList.add('reveal');
        const group = staggerGroups.find(sel => el.matches(sel));
        if (group) {
            const index = [...el.parentElement.children].indexOf(el);
            el.style.setProperty('--delay', `${(index % 3) * 0.1}s`);
        }
        observer.observe(el);
    });

/* ─── Typing effect ─── */
const typedEl = document.getElementById('typed');

if (typedEl && !prefersReducedMotion) {
    const words = typedEl.dataset.words.split('|');
    let wordIndex = 0;
    let charIndex = words[0].length;
    let deleting = true;

    const tick = () => {
        const word = words[wordIndex];
        charIndex += deleting ? -1 : 1;
        typedEl.textContent = word.slice(0, charIndex);

        let delay = deleting ? 40 : 80;

        if (!deleting && charIndex === word.length) {
            deleting = true;
            delay = 1800;
        } else if (deleting && charIndex === 0) {
            deleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            delay = 300;
        }
        setTimeout(tick, delay);
    };

    setTimeout(tick, 2200);
}

/* ─── Animated counters ─── */
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const prefix = el.dataset.prefix || '';
        const duration = 1400;
        const start = performance.now();

        const step = (now) => {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = prefix + Math.round(eased * target);
            if (t < 1) requestAnimationFrame(step);
        };
        if (!prefersReducedMotion) requestAnimationFrame(step);
        counterObserver.unobserve(el);
    });
}, { threshold: 0.6 });

document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

/* ─── Mouse parallax for hero doodles & stickers (desktop only) ─── */
if (finePointer && !prefersReducedMotion) {
    const hero = document.querySelector('.hero');
    const layers = hero.querySelectorAll('[data-depth]');
    let tx = 0, ty = 0, cx = 0, cy = 0, running = false;

    const animate = () => {
        cx += (tx - cx) * 0.08;
        cy += (ty - cy) * 0.08;
        layers.forEach(el => {
            const d = Number(el.dataset.depth);
            el.style.translate = `${cx * d}px ${cy * d}px`;
        });
        if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) {
            requestAnimationFrame(animate);
        } else {
            running = false;
        }
    };

    hero.addEventListener('pointermove', (e) => {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
        if (!running) { running = true; requestAnimationFrame(animate); }
    });

    hero.addEventListener('pointerleave', () => {
        tx = 0; ty = 0;
        if (!running) { running = true; requestAnimationFrame(animate); }
    });
}

/* ─── Game trailers: lazy YouTube player ─── */
const player = document.getElementById('player');

if (player) {
    const titleEl = document.getElementById('playerTitle');
    const subEl = document.getElementById('playerSub');
    const items = document.querySelectorAll('.trailer-item');
    let current = items[0];

    const embed = (item) => {
        const { id, start, title } = item.dataset;
        const params = new URLSearchParams({ autoplay: '1', rel: '0', modestbranding: '1' });
        if (Number(start) > 0) params.set('start', start);
        player.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?${params}" title="${title} trailer" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    };

    const select = (item, autoplay) => {
        items.forEach(i => { i.classList.remove('active'); i.removeAttribute('aria-current'); });
        item.classList.add('active');
        item.setAttribute('aria-current', 'true');
        titleEl.textContent = item.dataset.title;
        subEl.textContent = item.dataset.sub;
        current = item;
        if (autoplay) embed(item);
    };

    document.getElementById('playerPoster').addEventListener('click', () => embed(current));

    items.forEach(item => item.addEventListener('click', () => {
        select(item, true);
        if (window.innerWidth <= 960) player.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));

    /* Fall back to the always-available thumbnail if maxres doesn't exist */
    const posterImg = document.getElementById('playerImg');
    posterImg.addEventListener('error', () => {
        posterImg.src = posterImg.src.replace('maxresdefault', 'hqdefault');
    }, { once: true });
}

/* ─── Footer year ─── */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
