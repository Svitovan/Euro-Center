document.addEventListener('DOMContentLoaded', () => {
    // 0. Hero Gallery Slider
    const heroSlider = document.getElementById('hero-slider');
    if (heroSlider) {
        const heroSlides = Array.from(heroSlider.querySelectorAll('.hero-slide'));
        const heroDots = Array.from(heroSlider.querySelectorAll('.hero-dot'));
        const autoplayToggle = document.getElementById('hero-autoplay-toggle');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let currentHeroSlide = 0;
        let heroAutoPlayTimer = null;
        let userPaused = reducedMotion.matches;
        let pointerIsOverSlider = false;
        let focusIsWithinSlider = false;

        const stopHeroAutoPlay = () => {
            if (heroAutoPlayTimer !== null) {
                clearInterval(heroAutoPlayTimer);
                heroAutoPlayTimer = null;
            }
        };

        const startHeroAutoPlay = () => {
            stopHeroAutoPlay();
            if (userPaused || pointerIsOverSlider || focusIsWithinSlider || document.hidden || heroSlides.length < 2) return;

            heroAutoPlayTimer = setInterval(() => {
                goToHeroSlide((currentHeroSlide + 1) % heroSlides.length);
            }, 5000);
        };

        const updateAutoplayToggle = () => {
            if (!autoplayToggle) return;
            autoplayToggle.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
            autoplayToggle.textContent = userPaused ? 'Resume slideshow' : 'Pause slideshow';
        };

        const goToHeroSlide = (index, focusDot = false) => {
            if (index < 0 || index >= heroSlides.length) return;

            heroSlides.forEach((slide, idx) => {
                const isActive = idx === index;
                slide.classList.toggle('active', isActive);
                slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
                slide.toggleAttribute('inert', !isActive);

                if (isActive && !reducedMotion.matches) {
                    const animatedElements = slide.querySelectorAll('.hero-content, .hero-image');
                    animatedElements.forEach((element) => {
                        element.style.animation = 'none';
                        void element.offsetWidth;
                        element.style.animation = '';
                    });
                }
            });

            heroDots.forEach((dot, idx) => {
                const isActive = idx === index;
                dot.classList.toggle('active', isActive);
                dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
                dot.setAttribute('tabindex', isActive ? '0' : '-1');
            });

            currentHeroSlide = index;
            if (focusDot) heroDots[index].focus();
        };

        const handleHeroDotKeydown = (event) => {
            let targetIndex;
            if (event.key === 'ArrowRight') targetIndex = (currentHeroSlide + 1) % heroDots.length;
            if (event.key === 'ArrowLeft') targetIndex = (currentHeroSlide - 1 + heroDots.length) % heroDots.length;
            if (event.key === 'Home') targetIndex = 0;
            if (event.key === 'End') targetIndex = heroDots.length - 1;
            if (targetIndex === undefined) return;

            event.preventDefault();
            goToHeroSlide(targetIndex, true);
        };

        heroDots.forEach((dot, index) => {
            dot.addEventListener('click', () => goToHeroSlide(index));
            dot.addEventListener('keydown', handleHeroDotKeydown);
        });

        if (autoplayToggle) {
            autoplayToggle.addEventListener('click', () => {
                userPaused = !userPaused;
                updateAutoplayToggle();
                if (userPaused) stopHeroAutoPlay();
                else startHeroAutoPlay();
            });
        }

        heroSlider.addEventListener('mouseenter', () => {
            pointerIsOverSlider = true;
            stopHeroAutoPlay();
        });
        heroSlider.addEventListener('mouseleave', () => {
            pointerIsOverSlider = false;
            startHeroAutoPlay();
        });
        heroSlider.addEventListener('focusin', () => {
            focusIsWithinSlider = true;
            stopHeroAutoPlay();
        });
        heroSlider.addEventListener('focusout', (event) => {
            if (heroSlider.contains(event.relatedTarget)) return;
            focusIsWithinSlider = false;
            startHeroAutoPlay();
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopHeroAutoPlay();
            else startHeroAutoPlay();
        });

        reducedMotion.addEventListener('change', (event) => {
            if (event.matches) {
                userPaused = true;
                stopHeroAutoPlay();
                updateAutoplayToggle();
            }
        });

        goToHeroSlide(0);
        updateAutoplayToggle();
        startHeroAutoPlay();
    }

    // 1. Mobile Navigation Hamburger Menu
    const hamburger = document.getElementById('hamburger-btn');
    const mobileNav = document.getElementById('mobile-nav-overlay');

    if (hamburger && mobileNav) {
        const mobileCloseBtn = document.getElementById('mobile-nav-close-btn');
        const mobileLinks = mobileNav.querySelectorAll('.mobile-nav-link');
        const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

        const openMobileNav = () => {
            hamburger.classList.add('active');
            mobileNav.classList.add('active');
            hamburger.setAttribute('aria-expanded', 'true');
            mobileNav.setAttribute('aria-hidden', 'false');
            mobileNav.removeAttribute('inert');
            document.body.style.overflow = 'hidden';
            if (mobileCloseBtn) mobileCloseBtn.focus();
        };

        const closeMobileNav = (restoreFocus = true) => {
            const wasOpen = mobileNav.classList.contains('active');
            hamburger.classList.remove('active');
            mobileNav.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            mobileNav.setAttribute('aria-hidden', 'true');
            mobileNav.setAttribute('inert', '');
            document.body.style.overflow = '';
            if (wasOpen && restoreFocus) hamburger.focus();
        };

        hamburger.addEventListener('click', () => {
            if (mobileNav.classList.contains('active')) closeMobileNav();
            else openMobileNav();
        });

        if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', () => closeMobileNav());
        mobileLinks.forEach((link) => link.addEventListener('click', () => closeMobileNav(false)));

        document.addEventListener('keydown', (event) => {
            if (!mobileNav.classList.contains('active')) return;

            if (event.key === 'Escape') {
                event.preventDefault();
                closeMobileNav();
                return;
            }

            if (event.key !== 'Tab') return;
            const focusableElements = Array.from(mobileNav.querySelectorAll(focusableSelector));
            if (focusableElements.length === 0) {
                event.preventDefault();
                return;
            }

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 992 && mobileNav.classList.contains('active')) closeMobileNav(false);
        });
    }


    // 2. Case Studies Carousel
    const track = document.querySelector('.carousel-track');
    const prevBtn = document.querySelector('.carousel-btn.prev');
    const nextBtn = document.querySelector('.carousel-btn.next');
    const dots = Array.from(document.querySelectorAll('.carousel-dot'));

    if (track && prevBtn && nextBtn && dots.length > 0) {
        const slides = Array.from(track.children);
        const viewport = track.closest('.carousel-viewport');
        let currentIndex = 0;
        let pointerStartX = 0;
        let pointerStartY = 0;
        let isPointerDown = false;
        let isHorizontalSwipe = false;
        const mobileCarousel = window.matchMedia('(max-width: 768px)');

        const updateCarouselHeight = () => {
            if (!viewport) return;
            viewport.style.height = mobileCarousel.matches
                ? `${slides[currentIndex].scrollHeight}px`
                : '';
        };

        const updateCarousel = (index, focusDot = false) => {
            if (index < 0 || index >= slides.length) return;
            track.style.transform = `translateX(-${index * 100}%)`;

            slides.forEach((slide, idx) => {
                const isActive = idx === index;
                slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
                slide.toggleAttribute('inert', !isActive);
            });

            dots.forEach((dot, idx) => {
                const isActive = idx === index;
                dot.classList.toggle('active', isActive);
                dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
                dot.setAttribute('tabindex', isActive ? '0' : '-1');
            });

            currentIndex = index;
            updateCarouselHeight();
            if (focusDot) dots[index].focus();
        };

        nextBtn.addEventListener('click', () => updateCarousel((currentIndex + 1) % slides.length));
        prevBtn.addEventListener('click', () => updateCarousel((currentIndex - 1 + slides.length) % slides.length));

        if (viewport) {
            viewport.addEventListener('pointerdown', (event) => {
                if (event.pointerType === 'mouse' && event.button !== 0) return;
                pointerStartX = event.clientX;
                pointerStartY = event.clientY;
                isPointerDown = true;
                isHorizontalSwipe = false;
                viewport.setPointerCapture?.(event.pointerId);
            });

            viewport.addEventListener('pointermove', (event) => {
                if (!isPointerDown) return;
                const deltaX = event.clientX - pointerStartX;
                const deltaY = event.clientY - pointerStartY;
                if (Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) return;
                isHorizontalSwipe = Math.abs(deltaX) > Math.abs(deltaY);
                if (isHorizontalSwipe) event.preventDefault();
            });

            const endSwipe = (event) => {
                if (!isPointerDown) return;
                const deltaX = event.clientX - pointerStartX;
                if (isHorizontalSwipe && Math.abs(deltaX) >= 50) {
                    const direction = deltaX < 0 ? 1 : -1;
                    updateCarousel((currentIndex + direction + slides.length) % slides.length);
                }
                isPointerDown = false;
                isHorizontalSwipe = false;
                if (viewport.hasPointerCapture?.(event.pointerId)) {
                    viewport.releasePointerCapture(event.pointerId);
                }
            };

            viewport.addEventListener('pointerup', endSwipe);
            viewport.addEventListener('pointercancel', endSwipe);
        }

        window.addEventListener('resize', updateCarouselHeight);
        mobileCarousel.addEventListener?.('change', updateCarouselHeight);

        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => updateCarousel(index));
            dot.addEventListener('keydown', (event) => {
                let targetIndex;
                if (event.key === 'ArrowRight') targetIndex = (currentIndex + 1) % dots.length;
                if (event.key === 'ArrowLeft') targetIndex = (currentIndex - 1 + dots.length) % dots.length;
                if (event.key === 'Home') targetIndex = 0;
                if (event.key === 'End') targetIndex = dots.length - 1;
                if (targetIndex === undefined) return;

                event.preventDefault();
                updateCarousel(targetIndex, true);
            });
        });

        track.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        updateCarousel(0);
    }

    // 3. Stat Counter Animation
    const counters = document.querySelectorAll('.stat-count');
    if (counters.length > 0) {
        const animateCounter = (counter) => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            const duration = 2000; // 2 seconds duration
            const startTime = performance.now();

            const update = (now) => {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Ease out cubic function: f(t) = 1 - (1-t)^3
                const easeProgress = 1 - Math.pow(1 - progress, 3);

                const value = Math.floor(easeProgress * target);
                counter.textContent = value;

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    counter.textContent = target;
                }
            };

            requestAnimationFrame(update);
        };

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        counters.forEach(counter => observer.observe(counter));
    }
});
