/**
 * ============================================
 * ROMANTIC VALENTINE'S PAGE - JAVASCRIPT
 * ============================================
 * Handles collage animations, form submission,
 * celebration effects, and accessibility
 * ============================================
 */

// ==================== CONFIGURATION ====================
// Add your image filenames here (relative to the HTML file)
// NOTE: HEIC files may not work in all browsers. Convert to JPG/PNG for best compatibility.
const CONFIG = {
    // Array of image filenames for background collage
    // Replace these with your actual image filenames
    images: [
        'IMG_0212.jpg',
        'IMG_1367.jpg',
        'IMG_1672.jpg',
        'IMG_2096.jpg',
        'IMG_3166.jpg',
        'IMG_3920.jpg',
        'IMG_4240.jpg',
        'IMG_7205.jpg',
        'IMG_8021.jpg',
        'IMG_8134.jpg'
    ],
    
    // Collage settings
    collageInterval: 6000,      // milliseconds between collage changes
    tilesPerLayout: 10,         // number of tiles (8-12 recommended)
    crossfadeDuration: 1500,    // milliseconds for crossfade
    
    // Formspree endpoint - REPLACE THIS with your actual endpoint
    formspreeEndpoint: 'https://formspree.io/f/xvzbkvgg'
};

// ==================== STATE ====================
let activeLayer = 1;
let collageIntervalId = null;
let prefersReducedMotion = false;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    // Check for reduced motion preference
    prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    // Initialize all components
    initCollage();
    initFadeInSections();
    initChoiceButtons();
    initForm();
    initSlideshow();
    initLightbox();
    
    // Listen for reduced motion changes
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
        prefersReducedMotion = e.matches;
        if (prefersReducedMotion && collageIntervalId) {
            clearInterval(collageIntervalId);
        } else if (!prefersReducedMotion) {
            startCollageAnimation();
        }
    });
});

// ==================== BACKGROUND COLLAGE ====================
/**
 * Initialize the background collage with animated tiles
 */
function initCollage() {
    const layer1 = document.getElementById('collageLayer1');
    const layer2 = document.getElementById('collageLayer2');
    
    if (!layer1 || !layer2) return;
    
    // Generate initial layouts
    generateCollageLayout(layer1);
    layer1.classList.add('fade-in');
    
    // Start animation cycle (only if motion is allowed)
    if (!prefersReducedMotion) {
        startCollageAnimation();
    }
}

/**
 * Start the collage animation interval
 */
function startCollageAnimation() {
    if (collageIntervalId) clearInterval(collageIntervalId);
    
    collageIntervalId = setInterval(() => {
        transitionCollage();
    }, CONFIG.collageInterval);
}

/**
 * Generate a random collage layout with tiles
 * @param {HTMLElement} layer - The layer element to populate
 */
function generateCollageLayout(layer) {
    layer.innerHTML = '';
    
    // Get viewport dimensions
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    
    // Randomly select images for this layout
    const shuffledImages = shuffleArray([...CONFIG.images]);
    const selectedImages = shuffledImages.slice(0, CONFIG.tilesPerLayout);
    
    selectedImages.forEach((imageSrc, index) => {
        const tile = document.createElement('div');
        tile.className = 'collage-tile';
        
        // Random size (varying for visual interest)
        const sizeVariants = [
            { width: vw * 0.25, height: vh * 0.3 },
            { width: vw * 0.3, height: vh * 0.25 },
            { width: vw * 0.2, height: vh * 0.35 },
            { width: vw * 0.35, height: vh * 0.2 },
            { width: vw * 0.28, height: vh * 0.28 }
        ];
        const size = sizeVariants[index % sizeVariants.length];
        
        // Random position (ensuring coverage)
        const maxX = vw - size.width;
        const maxY = vh - size.height;
        const x = Math.random() * maxX;
        const y = Math.random() * maxY;
        
        // Random rotation (-15 to 15 degrees)
        const rotation = (Math.random() - 0.5) * 30;
        
        // Apply styles - increased opacity for better visibility
        tile.style.cssText = `
            width: ${size.width}px;
            height: ${size.height}px;
            left: ${x}px;
            top: ${y}px;
            transform: rotate(${rotation}deg);
            background-image: url('${imageSrc}');
            opacity: 0.85;
        `;
        
        layer.appendChild(tile);
    });
}

/**
 * Transition between collage layouts with crossfade
 */
function transitionCollage() {
    const layer1 = document.getElementById('collageLayer1');
    const layer2 = document.getElementById('collageLayer2');
    
    if (!layer1 || !layer2) return;
    
    if (activeLayer === 1) {
        // Generate new layout on layer 2
        generateCollageLayout(layer2);
        
        // Crossfade: fade out layer 1, fade in layer 2
        layer1.classList.add('fade-out');
        layer1.classList.remove('fade-in');
        layer2.classList.add('fade-in');
        layer2.classList.remove('fade-out');
        
        activeLayer = 2;
    } else {
        // Generate new layout on layer 1
        generateCollageLayout(layer1);
        
        // Crossfade: fade out layer 2, fade in layer 1
        layer2.classList.add('fade-out');
        layer2.classList.remove('fade-in');
        layer1.classList.add('fade-in');
        layer1.classList.remove('fade-out');
        
        activeLayer = 1;
    }
}

// ==================== FADE-IN SECTIONS ====================
/**
 * Initialize intersection observer for fade-in animations
 */
function initFadeInSections() {
    const sections = document.querySelectorAll('.fade-in-section');
    
    if (prefersReducedMotion) {
        // Skip animations, show all sections
        sections.forEach(section => section.classList.add('visible'));
        return;
    }
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: unobserve after animation
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    sections.forEach(section => observer.observe(section));
}

// ==================== CHOICE BUTTONS ====================
/**
 * Initialize choice button interactions
 */
function initChoiceButtons() {
    const yesButtons = document.querySelectorAll('.yes-btn');
    const thinkButton = document.querySelector('.think-btn');
    const thinkMessage = document.getElementById('thinkMessage');
    const formSection = document.getElementById('formSection');
    const celebrationContainer = document.getElementById('celebrationContainer');
    
    // YES buttons
    yesButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Show celebration
            showCelebration(celebrationContainer);
            
            // Reveal form section
            setTimeout(() => {
                formSection.classList.remove('hidden');
                
                // Smooth scroll to form
                setTimeout(() => {
                    formSection.scrollIntoView({ 
                        behavior: prefersReducedMotion ? 'auto' : 'smooth',
                        block: 'start'
                    });
                }, 300);
            }, 800);
        });
    });
    
    // "Let me think" button
    if (thinkButton && thinkMessage) {
        thinkButton.addEventListener('click', () => {
            thinkMessage.classList.remove('hidden');
            thinkMessage.scrollIntoView({ 
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'center'
            });
        });
    }
}

/**
 * Show celebration hearts burst animation
 * @param {HTMLElement} container - Container for celebration elements
 */
function showCelebration(container) {
    if (!container || prefersReducedMotion) return;
    
    container.classList.remove('hidden');
    container.innerHTML = '';
    
    const hearts = ['❤️', '💕', '💗', '💖', '💘', '💝', '💓', '💞'];
    const numHearts = 30;
    
    for (let i = 0; i < numHearts; i++) {
        const heart = document.createElement('span');
        heart.className = 'celebration-heart';
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        
        // Random position from center
        const startX = window.innerWidth / 2;
        const startY = window.innerHeight / 2;
        
        // Random end position (spread outward)
        const angle = (Math.PI * 2 * i) / numHearts + (Math.random() - 0.5);
        const distance = 100 + Math.random() * 200;
        const endX = startX + Math.cos(angle) * distance;
        const endY = startY + Math.sin(angle) * distance - 150;
        
        heart.style.cssText = `
            left: ${startX}px;
            top: ${startY}px;
            --end-x: ${endX - startX}px;
            --end-y: ${endY - startY}px;
            animation-delay: ${Math.random() * 0.3}s;
            font-size: ${1.5 + Math.random() * 1.5}rem;
        `;
        
        container.appendChild(heart);
    }
    
    // Clean up after animation
    setTimeout(() => {
        container.classList.add('hidden');
        container.innerHTML = '';
    }, 2000);
}

// ==================== FORM HANDLING ====================
/**
 * Initialize form submission handling
 */
function initForm() {
    const form = document.getElementById('valentineForm');
    const submitBtn = document.getElementById('submitBtn');
    const formError = document.getElementById('formError');
    const formSection = document.getElementById('formSection');
    const successSection = document.getElementById('successSection');
    
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Client-side validation
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        // Disable button and show loading state
        setSubmitLoading(submitBtn, true);
        formError.classList.add('hidden');
        
        try {
            const formData = new FormData(form);
            
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                // Success! Show success section
                formSection.classList.add('hidden');
                successSection.classList.remove('hidden');
                
                // Scroll to success message
                successSection.scrollIntoView({ 
                    behavior: prefersReducedMotion ? 'auto' : 'smooth',
                    block: 'center'
                });
                
                // Trigger celebration
                const celebrationContainer = document.getElementById('celebrationContainer');
                showCelebration(celebrationContainer);
            } else {
                // Server error
                throw new Error('Server responded with an error');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            formError.classList.remove('hidden');
            formError.scrollIntoView({ 
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'center'
            });
        } finally {
            setSubmitLoading(submitBtn, false);
        }
    });
}

/**
 * Toggle submit button loading state
 * @param {HTMLElement} btn - Submit button element
 * @param {boolean} isLoading - Whether to show loading state
 */
function setSubmitLoading(btn, isLoading) {
    if (!btn) return;
    
    const btnText = btn.querySelector('.btn-text');
    const btnLoading = btn.querySelector('.btn-loading');
    
    if (isLoading) {
        btn.disabled = true;
        if (btnText) btnText.classList.add('hidden');
        if (btnLoading) btnLoading.classList.remove('hidden');
    } else {
        btn.disabled = false;
        if (btnText) btnText.classList.remove('hidden');
        if (btnLoading) btnLoading.classList.add('hidden');
    }
}

// ==================== UTILITY FUNCTIONS ====================
/**
 * Shuffle an array using Fisher-Yates algorithm
 * @param {Array} array - Array to shuffle
 * @returns {Array} - Shuffled array
 */
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

/**
 * Debounce function for performance optimization
 * @param {Function} func - Function to debounce
 * @param {number} wait - Milliseconds to wait
 * @returns {Function} - Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Handle window resize for collage
window.addEventListener('resize', debounce(() => {
    const layer1 = document.getElementById('collageLayer1');
    const layer2 = document.getElementById('collageLayer2');
    
    if (activeLayer === 1 && layer1) {
        generateCollageLayout(layer1);
    } else if (layer2) {
        generateCollageLayout(layer2);
    }
}, 250));

// ==================== SLIDESHOW ====================
let currentSlide = 0;
let slideshowIntervalId = null;

/**
 * Initialize the memory slideshow
 */
function initSlideshow() {
    const track = document.getElementById('slideshowTrack');
    const prevBtn = document.getElementById('slidePrev');
    const nextBtn = document.getElementById('slideNext');
    const dotsContainer = document.getElementById('slideshowDots');
    const thumbs = document.querySelectorAll('.memory-thumb');
    
    if (!track || !thumbs.length) return;
    
    const totalSlides = thumbs.length;
    
    // Create dots
    for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('button');
        dot.className = 'slideshow-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    }
    
    // Navigation buttons
    prevBtn.addEventListener('click', () => {
        goToSlide(currentSlide - 1);
    });
    
    nextBtn.addEventListener('click', () => {
        goToSlide(currentSlide + 1);
    });
    
    // Auto-play slideshow (if motion allowed)
    if (!prefersReducedMotion) {
        startSlideshowAutoplay();
        
        // Pause on hover
        track.addEventListener('mouseenter', stopSlideshowAutoplay);
        track.addEventListener('mouseleave', startSlideshowAutoplay);
    }
    
    // Keyboard navigation
    track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            goToSlide(currentSlide - 1);
        } else if (e.key === 'ArrowRight') {
            goToSlide(currentSlide + 1);
        }
    });
}

/**
 * Go to a specific slide
 * @param {number} index - Slide index
 */
function goToSlide(index) {
    const track = document.getElementById('slideshowTrack');
    const dots = document.querySelectorAll('.slideshow-dot');
    const thumbs = document.querySelectorAll('.memory-thumb');
    
    if (!track || !thumbs.length) return;
    
    const totalSlides = thumbs.length;
    
    // Wrap around
    if (index < 0) index = totalSlides - 1;
    if (index >= totalSlides) index = 0;
    
    currentSlide = index;
    
    // Get thumb width including gap
    const thumb = thumbs[0];
    const thumbWidth = thumb.offsetWidth;
    const gap = parseInt(getComputedStyle(track).gap) || 16;
    
    // Center the current slide
    const containerWidth = track.parentElement.offsetWidth;
    const offset = (containerWidth - thumbWidth) / 2 - (currentSlide * (thumbWidth + gap));
    
    track.style.transform = `translateX(${offset}px)`;
    
    // Update dots
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
    });
}

/**
 * Start slideshow autoplay
 */
function startSlideshowAutoplay() {
    stopSlideshowAutoplay();
    slideshowIntervalId = setInterval(() => {
        goToSlide(currentSlide + 1);
    }, 4000);
}

/**
 * Stop slideshow autoplay
 */
function stopSlideshowAutoplay() {
    if (slideshowIntervalId) {
        clearInterval(slideshowIntervalId);
        slideshowIntervalId = null;
    }
}

// ==================== LIGHTBOX ====================
let lightboxIndex = 0;
const lightboxImages = [
    'IMG_0212.jpg',
    'IMG_1367.jpg',
    'IMG_1672.jpg',
    'IMG_2096.jpg',
    'IMG_3166.jpg'
];

/**
 * Initialize lightbox functionality
 */
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const thumbs = document.querySelectorAll('.memory-thumb');
    
    if (!lightbox || !thumbs.length) return;
    
    // Click on thumbnail to open lightbox
    thumbs.forEach((thumb, index) => {
        thumb.addEventListener('click', () => openLightbox(index));
        thumb.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(index);
            }
        });
    });
    
    // Close lightbox
    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    
    // Navigation
    lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
    lightboxNext.addEventListener('click', () => navigateLightbox(1));
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') navigateLightbox(-1);
        if (e.key === 'ArrowRight') navigateLightbox(1);
    });
}

/**
 * Open lightbox at specific index
 * @param {number} index - Image index
 */
function openLightbox(index) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCounter = document.getElementById('lightboxCounter');
    
    lightboxIndex = index;
    lightboxImg.src = lightboxImages[index];
    lightboxImg.alt = `Us - memory ${index + 1}`;
    lightboxCounter.textContent = `${index + 1} / ${lightboxImages.length}`;
    
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Focus the close button for accessibility
    setTimeout(() => {
        document.getElementById('lightboxClose').focus();
    }, 100);
}

/**
 * Close lightbox
 */
function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

/**
 * Navigate lightbox
 * @param {number} direction - Direction (-1 for prev, 1 for next)
 */
function navigateLightbox(direction) {
    const newIndex = lightboxIndex + direction;
    
    // Wrap around
    if (newIndex < 0) {
        lightboxIndex = lightboxImages.length - 1;
    } else if (newIndex >= lightboxImages.length) {
        lightboxIndex = 0;
    } else {
        lightboxIndex = newIndex;
    }
    
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCounter = document.getElementById('lightboxCounter');
    
    lightboxImg.src = lightboxImages[lightboxIndex];
    lightboxImg.alt = `Us - memory ${lightboxIndex + 1}`;
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${lightboxImages.length}`;
}
