// Card Swiper App
(function() {
    'use strict';

    // Image sources - using picsum for random beautiful images
    const getImageUrl = (id) => `https://picsum.photos/seed/${id}/400/500`;

    // State
    let currentNumber = 10;
    const MIN_NUMBER = 10;
    const MAX_NUMBER = 60;

    // DOM Elements
    const card = document.getElementById('card');
    const cardImage = document.getElementById('cardImage');
    const cardNumber = document.getElementById('cardNumber');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    // Touch/Swipe handling
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let isDragging = false;
    let isAnimating = false;

    const SWIPE_THRESHOLD = 80;
    const SWIPE_VELOCITY_THRESHOLD = 0.3;
    let startTime = 0;

    // Initialize
    function init() {
        updateCard();
        setupEventListeners();
        registerServiceWorker();
    }

    // Update card display
    function updateCard() {
        cardImage.src = getImageUrl(currentNumber);
        cardNumber.textContent = currentNumber;
    }

    // Navigate to previous card
    function goToPrevious() {
        if (isAnimating || currentNumber <= MIN_NUMBER) return;
        
        isAnimating = true;
        card.classList.add('swipe-right');
        
        setTimeout(() => {
            currentNumber-=10;
            updateCard();
            card.classList.remove('swipe-right');
            card.classList.add('enter-from-left');
            
            setTimeout(() => {
                card.classList.remove('enter-from-left');
                isAnimating = false;
            }, 500);
        }, 250);
    }

    // Navigate to next card
    function goToNext() {
        if (isAnimating || currentNumber >= MAX_NUMBER) return;
        
        isAnimating = true;
        card.classList.add('swipe-left');
        
        setTimeout(() => {
            currentNumber+=10;
            updateCard();
            card.classList.remove('swipe-left');
            card.classList.add('enter-from-right');
            
            setTimeout(() => {
                card.classList.remove('enter-from-right');
                isAnimating = false;
            }, 500);
        }, 250);
    }

    // Touch event handlers
    function handleTouchStart(e) {
        if (isAnimating) return;
        
        const touch = e.touches[0];
        startX = touch.clientX;
        startY = touch.clientY;
        currentX = startX;
        startTime = Date.now();
        isDragging = true;
        
        card.style.transition = 'none';
    }

    function handleTouchMove(e) {
        if (!isDragging || isAnimating) return;
        
        const touch = e.touches[0];
        currentX = touch.clientX;
        const deltaX = currentX - startX;
        const deltaY = Math.abs(touch.clientY - startY);
        
        // Only handle horizontal swipes
        if (deltaY > Math.abs(deltaX)) {
            return;
        }
        
        e.preventDefault();
        
        // Apply transform with resistance at edges
        let translateX = deltaX;
        const rotation = deltaX * 0.02;
        const scale = 1 - Math.abs(deltaX) * 0.0005;
        
        // Add resistance at boundaries
        if ((deltaX > 0 && currentNumber <= MIN_NUMBER) || 
            (deltaX < 0 && currentNumber >= MAX_NUMBER)) {
            translateX = deltaX * 0.2;
        }
        
        card.style.transform = `translateX(${translateX}px) rotateY(${rotation}deg) scale(${Math.max(scale, 0.95)})`;
        card.style.opacity = 1 - Math.abs(deltaX) * 0.002;
    }

    function handleTouchEnd(e) {
        if (!isDragging || isAnimating) return;
        
        isDragging = false;
        const deltaX = currentX - startX;
        const velocity = Math.abs(deltaX) / (Date.now() - startTime);
        
        card.style.transition = '';
        card.style.transform = '';
        card.style.opacity = '';
        
        // Determine if swipe was significant enough
        if (Math.abs(deltaX) > SWIPE_THRESHOLD || velocity > SWIPE_VELOCITY_THRESHOLD) {
            if (deltaX > 0 && currentNumber > MIN_NUMBER) {
                goToPrevious();
            } else if (deltaX < 0 && currentNumber < MAX_NUMBER) {
                goToNext();
            }
        }
    }

    // Mouse event handlers (for desktop)
    function handleMouseDown(e) {
        if (isAnimating) return;
        
        startX = e.clientX;
        currentX = startX;
        startTime = Date.now();
        isDragging = true;
        
        card.style.transition = 'none';
        card.style.cursor = 'grabbing';
    }

    function handleMouseMove(e) {
        if (!isDragging || isAnimating) return;
        
        currentX = e.clientX;
        const deltaX = currentX - startX;
        
        let translateX = deltaX;
        const rotation = deltaX * 0.02;
        const scale = 1 - Math.abs(deltaX) * 0.0005;
        
        if ((deltaX > 0 && currentNumber <= MIN_NUMBER) || 
            (deltaX < 0 && currentNumber >= MAX_NUMBER)) {
            translateX = deltaX * 0.2;
        }
        
        card.style.transform = `translateX(${translateX}px) rotateY(${rotation}deg) scale(${Math.max(scale, 0.95)})`;
        card.style.opacity = 1 - Math.abs(deltaX) * 0.002;
    }

    function handleMouseUp() {
        if (!isDragging || isAnimating) return;
        
        isDragging = false;
        const deltaX = currentX - startX;
        const velocity = Math.abs(deltaX) / (Date.now() - startTime);
        
        card.style.transition = '';
        card.style.transform = '';
        card.style.opacity = '';
        card.style.cursor = '';
        
        if (Math.abs(deltaX) > SWIPE_THRESHOLD || velocity > SWIPE_VELOCITY_THRESHOLD) {
            if (deltaX > 0 && currentNumber > MIN_NUMBER) {
                goToPrevious();
            } else if (deltaX < 0 && currentNumber < MAX_NUMBER) {
                goToNext();
            }
        }
    }

    // Keyboard navigation
    function handleKeyDown(e) {
        switch (e.key) {
            case 'ArrowLeft':
                goToPrevious();
                break;
            case 'ArrowRight':
                goToNext();
                break;
        }
    }

    // Setup event listeners
    function setupEventListeners() {
        // Touch events
        card.addEventListener('touchstart', handleTouchStart, { passive: true });
        card.addEventListener('touchmove', handleTouchMove, { passive: false });
        card.addEventListener('touchend', handleTouchEnd, { passive: true });
        card.addEventListener('touchcancel', handleTouchEnd, { passive: true });

        // Mouse events
        card.addEventListener('mousedown', handleMouseDown);
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        document.addEventListener('mouseleave', handleMouseUp);

        // Button clicks
        prevBtn.addEventListener('click', goToPrevious);
        nextBtn.addEventListener('click', goToNext);

        // Keyboard
        document.addEventListener('keydown', handleKeyDown);

        // Prevent context menu on long press
        card.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    // Register Service Worker
    function registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', async () => {
                try {
                    const registration = await navigator.serviceWorker.register('/sw.js');
                    console.log('ServiceWorker registered:', registration.scope);
                } catch (error) {
                    console.log('ServiceWorker registration failed:', error);
                }
            });
        }
    }

    // Start the app
    init();
})();


