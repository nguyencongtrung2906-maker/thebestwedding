// Header Sticky Logic
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Slider Banner Logic
let currentSlideIndex = 0;
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dot');

function showSlide(index) {
    if (index >= slides.length) currentSlideIndex = 0;
    else if (index < 0) currentSlideIndex = slides.length - 1;
    else currentSlideIndex = index;

    const container = document.querySelector('.slider-container');
    container.style.transform = `translateX(-${(currentSlideIndex * 100) / slides.length}%)`;

    dots.forEach(dot => dot.classList.remove('active'));
    dots[currentSlideIndex].classList.add('active');

    // Add visual reveal to current slide content
    slides.forEach(slide => slide.classList.remove('active'));
    slides[currentSlideIndex].classList.add('active');
}

function changeSlide(n) {
    showSlide(currentSlideIndex + n);
}

function currentSlide(n) {
    showSlide(n - 1);
}

// Auto slider
let autoSlider = setInterval(() => {
    changeSlide(1);
}, 3000);

// Pause auto slider on hover
const heroSlider = document.querySelector('.hero-slider');
if (heroSlider) {
    heroSlider.addEventListener('mouseenter', () => clearInterval(autoSlider));
    heroSlider.addEventListener('mouseleave', () => {
        autoSlider = setInterval(() => {
            changeSlide(1);
        }, 3000);
    });
}

// Modern Scroll Reveal Logic using Intersection Observer
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Unobserve after revealing to prevent repeating if needed
            // revealObserver.unobserve(entry.target); 
        }
    });
}, { 
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px' 
});

// Helper to initialize or re-sync Observer
function initScrollReveal() {
    document.querySelectorAll('.scroll-reveal').forEach(el => {
        revealObserver.observe(el);
    });
}

// Global helper for compatibility
window.revealOnScroll = initScrollReveal;

// Render 8 Products on Home Page with Specific Category Distribution for 'All'
function renderLatestProducts(category = 'all') {
    const latestGrid = document.getElementById('latest-products-grid');
    const tabs = document.querySelectorAll('#latest-tabs .tab-btn');
    if (!latestGrid || typeof products === 'undefined') return;

    // 1. Update active tab UI
    tabs.forEach(btn => {
        btn.classList.remove('active');
        const btnText = btn.textContent.toLowerCase();
        if (category === 'all' && btnText.includes('tất cả')) btn.classList.add('active');
        if (category === 'nam' && btnText === 'nam') btn.classList.add('active');
        if (category === 'nu' && btnText === 'nữ') btn.classList.add('active');
        if (category === 'couple' && btnText.includes('cặp đôi')) btn.classList.add('active');
    });

    // 2. Logic to pick products with specific counts
    let selected = [];
    
    // Fixed counts per gender
    const counts = {
        'nam': 3,
        'nu': 3,
        'couple': 2
    };

    if (category === 'all') {
        // Collect from all categories using their specific counts
        Object.keys(counts).forEach(gender => {
            const genderPool = products.filter(p => p.gender === gender);
            const items = [...genderPool].sort(() => 0.5 - Math.random()).slice(0, counts[gender]);
            selected = [...selected, ...items];
        });
        // Shuffle the combined 8 items
        selected.sort(() => 0.5 - Math.random());
    } else {
        // Individual category: Use its specific count (3 for Nam/Nu, 2 for Couple)
        const count = counts[category] || 8; // Fallback to 8 if category not found
        const pool = products.filter(p => p.gender === category);
        selected = [...pool].sort(() => 0.5 - Math.random()).slice(0, count);
    }

    // 3. Render
    latestGrid.innerHTML = '';
    selected.forEach(product => {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = window.generateProductCardHTML(product);
        latestGrid.appendChild(tempDiv.firstElementChild);
    });

    // Important: Re-initialize observer for newly added products
    if (typeof initScrollReveal === 'function') initScrollReveal();
}

// Initialize everything on DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
    // 1. Render dynamic content
    renderLatestProducts('all');
    
    // 2. Initialize observer for all elements (static and dynamic)
    initScrollReveal();
});

// Mobile Menu Toggle
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        nav.classList.toggle('active');
    });
}
