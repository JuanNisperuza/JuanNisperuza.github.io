/* Navbar scroll effect */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

/* Intersection Observer for reveal animations */
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

/* Observe elements */
document.querySelectorAll('.section-header, .about-content, .experience-card, .project-card, .contact-content, .specialty-card').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
});

/* Slideshow auto-rotation */
const slideshows = document.querySelectorAll('.experience-image.slideshow');

slideshows.forEach(slideshow => {
    const slides = slideshow.querySelectorAll('.slide');
    let current = 0;
    
    setInterval(() => {
        const currentSlide = slides[current];
        currentSlide.classList.remove('active');
        if (currentSlide.tagName === 'VIDEO') {
            currentSlide.pause();
        }
        
        current = (current + 1) % slides.length;
        const nextSlide = slides[current];
        nextSlide.classList.add('active');
        if (nextSlide.tagName === 'VIDEO') {
            nextSlide.play();
        }
    }, 4000);
});
