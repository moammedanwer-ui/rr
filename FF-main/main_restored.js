// ═══════════════════════════════════════
// TIRAZ — Main JavaScript (Optimized)
// ═══════════════════════════════════════

// Initialize Lucide Icons
lucide.createIcons();

// ── Header Scroll Effect ──
const header = document.getElementById('main-header');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

// ── Mobile Menu ──
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');
const navBackdrop = document.getElementById('nav-backdrop');
const sidebarClose = document.getElementById('sidebar-close');

const closeMenu = () => {
    navMenu.classList.remove('active');
    navBackdrop.classList.remove('active');
    document.body.style.overflow = '';
};

const openMenu = () => {
    navMenu.classList.add('active');
    navBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
};

if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', openMenu);
    if (sidebarClose) sidebarClose.addEventListener('click', closeMenu);
    if (navBackdrop) navBackdrop.addEventListener('click', closeMenu);
    navMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
}

// ── Reveal on Scroll ──
const reveal = () => {
    const reveals = document.querySelectorAll('.reveal');
    const wh = window.innerHeight;
    reveals.forEach(el => {
        if (el.getBoundingClientRect().top < wh - 150) {
            el.classList.add('active');
        }
    });
};
window.addEventListener('scroll', reveal, { passive: true });
reveal();

// ── Initial Reveal ──
reveal();

// ── Collections Dropdown ──
const collectionsToggle = document.getElementById('collections-toggle');
const collectionsSubmenu = document.getElementById('collections-submenu');
if (collectionsToggle && collectionsSubmenu) {
    const toggleIcon = collectionsToggle.querySelector('i');
    if (toggleIcon) {
        toggleIcon.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            collectionsToggle.classList.toggle('open');
            collectionsSubmenu.classList.toggle('open');
        });
    }
}

// ── Care Cards Mobile Snap ──
const initCarouselSnap = () => {
    const careCards = document.querySelectorAll('.care-card');
    const observerOptions = {
        root: document.querySelector('.care-cards-premium'),
        rootMargin: '0px',
        threshold: 0.6
    };
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            entry.target.classList.toggle('in-view', entry.isIntersecting);
        });
    }, observerOptions);

    const handleResize = () => {
        if (window.innerWidth <= 768) {
            careCards.forEach(card => cardObserver.observe(card));
        } else {
            careCards.forEach(card => {
                cardObserver.unobserve(card);
                card.classList.remove('in-view');
            });
        }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
};

// ── Collection Slider ──
const initMegaSlider = () => {
    const track = document.getElementById('slider-track');
    const allCards = Array.from(document.querySelectorAll('.slider-card'));
    const lighting = document.getElementById('slider-lighting');
    const genderToggle = document.getElementById('gender-toggle');

    let visibleCards = [...allCards];
    let currentIndex = 1;
    let total = visibleCards.length;
    let isMoving = false;

    const updateSlider = (index) => {
        if (isMoving || total === 0) return;
        isMoving = true;
        track.classList.add('sliding');

        const prevIndex = (index - 1 + total) % total;
        const nextIndex = (index + 1) % total;

        visibleCards.forEach((card, i) => {
            card.classList.remove('active', 'prev', 'next');
            card.style.transform = '';
            if (i === index) card.classList.add('active');
            else if (i === prevIndex && total > 1) card.classList.add('prev');
            else if (i === nextIndex && total > 1) card.classList.add('next');
        });

        const activeCategory = visibleCards[index].getAttribute('data-category');
        lighting.className = `slider-bg-lighting ${activeCategory}-light`;

        setTimeout(() => {
            track.classList.remove('sliding');
            isMoving = false;
        }, 800);
    };

    const filterCards = () => {
        const isFemale = genderToggle && genderToggle.checked;
        visibleCards = allCards.filter(card => {
            const gender = card.getAttribute('data-gender');
            if (isFemale && gender === 'male') {
                card.style.display = 'none';
                return false;
            }
            if (!isFemale && gender === 'female') {
                card.style.display = 'none';
                return false;
            }

            // Dynamic renaming for Shatush card
            if (card.getAttribute('data-category') === 'shatush') {
                const header = card.querySelector('.card-mega-header');
                if (header) {
                    header.textContent = isFemale ? "WOMEN'S SHAWLS" : "Shatush";
                }
            }

            card.style.display = '';
            return true;
        });
        total = visibleCards.length;
        currentIndex = 0;
        allCards.forEach(card => card.classList.remove('active', 'prev', 'next'));
        updateSlider(currentIndex);
    };

    if (genderToggle) genderToggle.addEventListener('change', filterCards);

    const goNext = () => { if (!isMoving) { currentIndex = (currentIndex + 1) % total; updateSlider(currentIndex); } };
    const goPrev = () => { if (!isMoving) { currentIndex = (currentIndex - 1 + total) % total; updateSlider(currentIndex); } };

    // Swipe
    let touchStartX = 0, touchTarget = null;
    track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; touchTarget = e.target; }, { passive: true });
    track.addEventListener('touchend', e => {
        if (isMoving) return;
        if (touchTarget && touchTarget.closest('.card-action-bar')) return;
        const diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 50) { diff > 0 ? goNext() : goPrev(); }
    }, { passive: true });

    updateSlider(currentIndex);
};

// ── Modal Logic ──
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) { modal.classList.add('active'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) { modal.classList.remove('active'); document.body.style.overflow = ''; }
}
// Global aliases for inline onclick handlers
function openShatushModal() { openModal('shatush-modal'); }
function closeShatushModal() { closeModal('shatush-modal'); }
function openPashminaModal() { openModal('pashmina-modal'); }
function closePashminaModal() { closeModal('pashmina-modal'); }
function openTurmaModal() { openModal('turma-modal'); }
function closeTurmaModal() { closeModal('turma-modal'); }

// Close modals on backdrop click
window.addEventListener('click', (e) => {
    ['shatush-modal', 'pashmina-modal', 'turma-modal'].forEach(id => {
        if (e.target === document.getElementById(id)) closeModal(id);
    });
});

// ── DOMContentLoaded ──
document.addEventListener('DOMContentLoaded', () => {
    initCarouselSnap();
    initMegaSlider();

    // AI Suggestion Popup
    const aiPopup = document.getElementById('aiPopup');
    const closeAiPopupBtn = document.getElementById('closeAiPopup');

    const triggerPopup = () => {
        if (aiPopup && !sessionStorage.getItem('aiPopupDismissed')) {
            aiPopup.classList.add('show');
        }
    };

    setTimeout(triggerPopup, 20000);

    const handleScrollTrigger = () => {
        if (window.scrollY >= document.body.scrollHeight / 2) {
            triggerPopup();
            window.removeEventListener('scroll', handleScrollTrigger);
        }
    };
    window.addEventListener('scroll', handleScrollTrigger, { passive: true });

    if (closeAiPopupBtn) {
        closeAiPopupBtn.addEventListener('click', () => {
            aiPopup.classList.remove('show');
            sessionStorage.setItem('aiPopupDismissed', 'true');
        });
    }
});
