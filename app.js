// 
// Platinum Ciberseguridad - Interactivity
//

document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.main-header');

    // Header scroll background
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.glass-card, section h2, .hero-content').forEach(el => {
        el.classList.add('animate-on-scroll');
        observer.observe(el);
    });
});
