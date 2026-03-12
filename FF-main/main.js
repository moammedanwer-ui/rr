// ═══════════════════════════════════════
// TIRAZ — Main JavaScript (Optimized)
// ═══════════════════════════════════════

// Initialize Lucide Icons safely
try {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
} catch (e) {
    console.warn('Lucide icons failed to load');
}

// ── Header Scroll Effect ──
const header = document.getElementById('main-header');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

// ── Mobile Menu ──
const initMobileMenu = () => {
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navBackdrop = document.getElementById('nav-backdrop');
    const sidebarClose = document.getElementById('sidebar-close');

    if (!menuToggle || !navMenu) return;

    const openMenu = () => {
        navMenu.classList.add('active');
        navBackdrop?.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeMenu = () => {
        navMenu.classList.remove('active');
        navBackdrop?.classList.remove('active');
        document.body.style.overflow = '';
    };

    menuToggle.addEventListener('click', openMenu);
    sidebarClose?.addEventListener('click', closeMenu);
    navBackdrop?.addEventListener('click', closeMenu);

    // Close on any link click
    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });
};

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

// ── Preloader Removal (Fail-safe) ──
const removePreloader = () => {
    if (!document.body.classList.contains('loaded')) {
        document.body.classList.add('loaded');
        setTimeout(reveal, 150); // Start scroll reveals
    }
};

// Trigger as soon as DOM is ready OR window is fully loaded
document.addEventListener('DOMContentLoaded', () => { setTimeout(removePreloader, 500); });
window.addEventListener('load', removePreloader);

// Absolute fallback: 2 seconds max for preloader
setTimeout(removePreloader, 2000);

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
                    const lang = document.documentElement.lang || 'en';
                    if (isFemale) {
                        header.textContent = translations[lang].slider_womens_shawls;
                    } else {
                        header.textContent = translations[lang].slider_shatush;
                    }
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

    // Globalize filterCards to be callable on language change
    window.filterCardsGlobal = filterCards;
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
// ── Contact Modal Logic ──
function openContact() {
    const overlay = document.getElementById('contact-overlay');
    if (overlay) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock scrolling
        
        // Close mobile menu if it was open
        const navMenu = document.getElementById('nav-menu');
        const navBackdrop = document.getElementById('nav-backdrop');
        if (navMenu?.classList.contains('active')) {
            navMenu.classList.remove('active');
            navBackdrop?.classList.remove('active');
            const menuToggle = document.getElementById('menu-toggle');
            if (menuToggle) menuToggle.innerHTML = '<i data-lucide="menu"></i>';
            lucide.createIcons();
        }

        // Reset all reveals first
        document.querySelectorAll('#contact-overlay .reveal-up').forEach(el => el.classList.remove('active'));
        
        // Trigger Reveal Animations with a sophisticated staggered delay
        setTimeout(() => {
            const reveals = document.querySelectorAll('#contact-overlay .reveal-up');
            reveals.forEach((el, index) => {
                setTimeout(() => {
                    el.classList.add('active');
                }, index * 150);
            });
        }, 600);
    }
}

function openMindfulness() {
    const overlay = document.getElementById('mindfulness-overlay');
    if (overlay) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Close mobile menu if it was open
        const navMenu = document.getElementById('nav-menu');
        const navBackdrop = document.getElementById('nav-backdrop');
        if (navMenu?.classList.contains('active')) {
            navMenu.classList.remove('active');
            navBackdrop?.classList.remove('active');
        }

        // Reset all reveals first
        document.querySelectorAll('#mindfulness-overlay .reveal-up').forEach(el => el.classList.remove('active'));
        
        // Trigger Reveal Animations with a sophisticated staggered delay
        setTimeout(() => {
            const reveals = document.querySelectorAll('#mindfulness-overlay .reveal-up');
            reveals.forEach((el, index) => {
                setTimeout(() => {
                    el.classList.add('active');
                }, index * 150);
            });
        }, 600);
    }
}

function closeMindfulness() {
    const overlay = document.getElementById('mindfulness-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        
        const reveals = document.querySelectorAll('#mindfulness-overlay .reveal-up');
        reveals.forEach(el => el.classList.remove('active'));
    }
}

function closeContact() {
    const overlay = document.getElementById('contact-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = ''; // Unlock scrolling
        
        // Reset reveal animations
        const reveals = document.querySelectorAll('.reveal-up');
        reveals.forEach(el => el.classList.remove('active'));
    }
}

function initContactReveal() {
    const reveals = document.querySelectorAll('.reveal-up');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.1,
        root: document.querySelector('.contact-modal-scroll-area')
    });

    reveals.forEach(el => observer.observe(el));
}

// Global aliases for inline onclick handlers
function openShatushModal() { openModal('shatush-modal'); }
function closeShatushModal() { closeModal('shatush-modal'); }
function openPashminaModal() { openModal('pashmina-modal'); }
function closePashminaModal() { closeModal('pashmina-modal'); }
function openTurmaModal() { openModal('turma-modal'); }
function closeTurmaModal() { closeModal('turma-modal'); }

// Close modals/overlays on backdrop click
window.addEventListener('click', (e) => {
    ['shatush-modal', 'pashmina-modal', 'turma-modal'].forEach(id => {
        if (e.target === document.getElementById(id)) closeModal(id);
    });
    
    // Close overlays on backdrop click
    const contactOverlay = document.getElementById('contact-overlay');
    if (e.target === contactOverlay) closeContact();

    const mindfulnessOverlay = document.getElementById('mindfulness-overlay');
    if (e.target === mindfulnessOverlay) closeMindfulness();
});

// ── DOMContentLoaded ──

// ── Translation Data ──
const translations = {
    en: {
        nav_home: "Home",
        nav_collections: "COLLECTIONS",
        nav_mindfulness: "Mindfulness",
        nav_contact: "Contact",
        heritage_title: "Heritage & Modernity",
        heritage_desc: "At Tiraz: Merging ancient weaving heritage with modern elegance through meticulous craftsmanship and cultural depth.",
        feature_1_title: "Worldwide",
        feature_1_desc: "TIRAZ excellence, delivered to you.",
        feature_2_title: "Unique Handcraft",
        feature_2_desc: "Signature of rare, refined craftsmanship.",
        feature_3_title: "Classic Threads",
        feature_3_desc: "Pure expressions of nature's legacy.",
        products_title: "Our Products",
        btn_inquire: "Inquire Now",
        care_title: "Art of Care",
        care_1_title: "MANUAL CLEANSING",
        care_1_desc: "Immerse in cold water with non-alkaline silk wash. Gently massage the fibers; never wring.",
        care_2_title: "SHADOW DRYING",
        care_2_desc: "Lay flat on a cream towel in a cool, shaded area. Avoid direct sunlight to lock in the vibrant hues.",
        care_3_title: "ETHEREAL STEAM",
        care_3_desc: "Use a vertical steamer from a distance. Let the steam relax the noble fibers naturally.",
        care_4_title: "SACRED STORAGE",
        care_4_desc: "Envelop in breathable TIRAZ cotton bags. Place with cedar balls for eternal freshness.",
        hero_tagline: "WHERE HERITAGE MEETS ELEGANCE",
        footer_logo: "TIRAZ",
        footer_copyright: "&copy; 2026 TIRAZ. All Rights Reserved.",
        ai_popup_title: "Personal Assistant",
        ai_popup_text: "Would you like help choosing the perfect piece for your collection?",
        ai_popup_btn: "Consult on WhatsApp",
        modal_highlight: "Collection Highlighting",
        shatush_modal_title: "Shahtoosh Heritage",
        shatush_modal_subtitle: "The \"King of Wools\", Shahtoosh represents the pinnacle of luxury weaving, sourced from the exotic Tibetan Antelope.",
        shatush_fact_1_title: "Ultimate Warmth",
        shatush_fact_1_desc: "Fibers so fine they can pass through a wedding ring, yet provide unparalleled natural warmth.",
        shatush_fact_2_title: "Rare Craftsmanship",
        shatush_fact_2_desc: "Each shawl takes months of dedicated hand-spinning and meticulous weaving by master artisans.",
        pashmina_modal_title: "Pashmina Elegance",
        pashmina_modal_subtitle: "Regarded for centuries as the standard of luxury, our Pashmina is sourced from the finest Himalayan goats.",
        pashmina_fact_1_title: "Weightless Luxury",
        pashmina_fact_1_desc: "Incredibly soft and lightweight texture that feels like a second skin.",
        turma_modal_title: "Turma Tradition",
        turma_modal_subtitle: "A classic choice representing durability and timeless style in traditional weaving.",
        contact_hero_title: "Contact Us",
        contact_hero_subtitle: "We’d love to hear from you",
        contact_phone_title: "Phone",
        contact_whatsapp_title: "WhatsApp",
        contact_whatsapp_cta: "Direct Chat",
        contact_instagram_title: "Instagram",
        contact_tiktok_title: "TikTok",
        contact_snapchat_title: "Snapchat",
        slider_shatush: "Shatush",
        slider_pashmina: "Pashmina",
        slider_turma: "Turma",
        slider_womens_shawls: "WOMEN'S SHAWLS",
        whatsapp_shatush: "Hello TIRAZ, I am interested in the Shatush collection.",
        whatsapp_pashmina: "Hello TIRAZ, I am interested in the Pashmina collection.",
        whatsapp_turma: "Hello TIRAZ, I am interested in the Turma collection.",
        whatsapp_general: "Hello TIRAZ, I'd like a personal recommendation for a luxury shawl."
    },
    ar: {
        nav_home: "الرئيسية",
        nav_collections: "المجموعات",
        nav_mindfulness: "عناية",
        nav_contact: "اتصل بنا",
        heritage_title: "التراث والحداثة",
        heritage_desc: "في طراز: ندمج تراث النسيج العريق مع الأناقة الحديثة من خلال الحرفية الدقيقة والعمق الثقافي.",
        feature_1_title: "عالمـي",
        feature_1_desc: "تميز طراز يصل إليكم عالمياً",
        feature_2_title: "حرفية فريدة",
        feature_2_desc: "بصمة فريدة من الحرفية النادرة",
        feature_3_title: "خيوط كلاسيكية",
        feature_3_desc: "أرقى تعبيرات عن أنسجة الطبيعة",
        products_title: "منتجاتنا",
        btn_inquire: "استفسر الآن",
        care_title: "فن العناية",
        care_1_title: "التنظيف اليدوي",
        care_1_desc: "اغمرها في الماء البارد مع غسيل حريري غير قلو؛ دلك الألياف برفق، لا تعصرها أبدًا.",
        care_2_title: "التجفيف في الظل",
        care_2_desc: "ضعها بشكل مسطح على منشفة كريمية في منطقة باردة ومظللة. تجنب أشعة الشمس المباشرة للحفاظ على الألوان.",
        care_3_title: "البخار الأثيري",
        care_3_desc: "استخدم مكواة بخار عمودية عن بعد. اترك البخار يريح الألياف النبيلة بشكل طبيعي.",
        care_4_title: "التخزين المقدس",
        care_4_desc: "غلفها في أكياس طراز القطنية المسامية. ضعها مع كرات الأرز لنضارة دائمة.",
        hero_tagline: "WHERE HERITAGE MEETS ELEGANCE",
        footer_logo: "TIRAZ",
        footer_copyright: "&copy; 2026 TIRAZ. ALL RIGHTS RESERVED.",
        ai_popup_title: "مساعد شخصي",
        ai_popup_text: "هل تود المساعدة في اختيار القطعة المثالية لمجموعتك؟",
        ai_popup_btn: "استشرنا عبر واتساب",
        modal_highlight: "تسليط الضوء على المجموعة",
        shatush_modal_title: "Shatush Heritage",
        shatush_modal_subtitle: "شاهتوش، الملقب بـ \"ملك الصوف\"، يمثل قمة نسيج الفخامة، مستخلص من ظباء التبت النادرة.",
        shatush_fact_1_title: "دفء استثنائي",
        shatush_fact_1_desc: "ألياف رقيقة جداً يمكنها المرور عبر خاتم زفاف، ومع ذلك توفر دفئاً طبيعياً لا يضاهى.",
        shatush_fact_2_title: "حرفية نادرة",
        shatush_fact_2_desc: "تستغرق كل شال شهوراً من الغزل اليدوي المخصص والنسيج الدقيق على يد كبار الحرفيين.",
        pashmina_modal_title: "أناقة الباشمينا",
        pashmina_modal_subtitle: "تعتبر الباشمينا معياراً للفخامة منذ قرون، وهي مستخلصة من أجود ماعز الهيمالايا.",
        pashmina_fact_1_title: "فخامة خفيفة الوزن",
        pashmina_fact_1_desc: "ملمس ناعم وخفيف الوزن بشكل مذهل يبدو كبشرة ثانية.",
        turma_modal_title: "تقليد تورما",
        turma_modal_subtitle: "خيار كلاسيكي يمثل المتانة والأسلوب الخالد في النسيج التقليدي.",
        contact_hero_title: "تواصل معنا",
        contact_hero_subtitle: "يسعدنا دائماً سماع رأيك",
        contact_phone_title: "الهاتف",
        contact_whatsapp_title: "واتساب",
        contact_whatsapp_cta: "محادثة مباشرة",
        contact_instagram_title: "إنستجرام",
        contact_tiktok_title: "تيك توك",
        contact_snapchat_title: "سناب شات",
        contact_facebook_title: "فيسبوك",
        contact_pinterest_title: "بنترست",
        slider_shatush: "شاتوش",
        slider_pashmina: "باشمينا",
        slider_turma: "تورما",
        slider_womens_shawls: "شالات نسائية",
        whatsapp_shatush: "مرحباً طراز، أنا مهتم بمجموعة شاتوش.",
        whatsapp_pashmina: "مرحباً طراز، أنا مهتم بمجموعة باشمينا.",
        whatsapp_turma: "مرحباً طراز، أنا مهتم بمجموعة تورما.",
        whatsapp_general: "مرحباً طراز، أود الحصول على توصية شخصية لشال فاخر."
    }
};

// ── Translation Logic ──
const updateLanguage = (lang) => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('preferredLang', lang);

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang][key]) {
            el.innerHTML = translations[lang][key];
        }
    });

    // Handle Localized WhatsApp Links
    document.querySelectorAll('[data-whatsapp-token]').forEach(el => {
        const token = el.getAttribute('data-whatsapp-token');
        const messageKey = `whatsapp_${token}`;
        if (translations[lang][messageKey]) {
            const message = translations[lang][messageKey];
            const baseUrl = "https://wa.me/96894441554";
            el.href = `${baseUrl}?text=${encodeURIComponent(message)}`;
        }
    });

    // Re-filter slider to update dynamic titles like "Women's Shawls"
    if (typeof filterCardsGlobal === 'function') {
        filterCardsGlobal();
    }

    // Update active button state
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
};

// Initialize Language Switcher
const initLangSwitcher = () => {
    const savedLang = localStorage.getItem('preferredLang') || 'en';
    updateLanguage(savedLang);

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            updateLanguage(lang);
        });
    });
};

// ── DOMContentLoaded Updates ──
document.addEventListener('DOMContentLoaded', () => {
    initLangSwitcher();
    initMobileMenu();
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

    if (closeAiPopupBtn && aiPopup) {
        closeAiPopupBtn.addEventListener('click', () => {
            aiPopup.classList.remove('show');
            sessionStorage.setItem('aiPopupDismissed', 'true');
        });
    }
});
