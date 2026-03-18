/* ============================================================
   Royal Palace Banquet Hall - Main JavaScript
   Features:
   - Sticky Navbar with scroll effects
   - Hamburger Menu for mobile
   - Smooth scrolling and active link highlighting
   - Scroll Reveal animation (IntersectionObserver)
   - Animated counters (hero stats)
   - Gallery filter tabs
   - Lightbox with keyboard navigation
   - Contact form validation + success message
   - Back to Top button
   - Dynamic footer year
============================================================ */

/* ── Utility: run code after DOM is ready ──────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // 1. NAVBAR — Scroll behaviour & active link
  // ============================================================
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  function updateNavbar() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  function updateActiveLink() {
    let currentSection = '';
    sections.forEach(section => {
      const sectionTop    = section.offsetTop - 100;
      const sectionBottom = sectionTop + section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === `#${currentSection}`
      );
    });
  }

  window.addEventListener('scroll', () => {
    updateNavbar();
    updateActiveLink();
  }, { passive: true });

  updateNavbar();

  // ============================================================
  // 2. HAMBURGER MENU (Mobile)
  // ============================================================
  const hamburger     = document.getElementById('hamburger');
  const mobileNav     = document.getElementById('navLinks');
  const mobileOverlay = document.getElementById('mobileOverlay');

  function openMenu() {
    hamburger.classList.add('active');
    mobileNav.classList.add('open');
    mobileOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('active');
    mobileNav.classList.remove('open');
    mobileOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    if (mobileNav.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  mobileOverlay.addEventListener('click', closeMenu);

  // Close menu on nav link click
  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });

  // ============================================================
  // 3. SMOOTH SCROLLING (anchor links)
  // ============================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navHeight = navbar.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ============================================================
  // 4. SCROLL REVEAL (IntersectionObserver)
  // ============================================================
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // animate once
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });

  // ============================================================
  // 5. ANIMATED COUNTERS (Hero Stats)
  // ============================================================
  function animateCounter(el, target, duration = 2000) {
    let start     = null;
    const step    = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      // Ease-out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(ease * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const statsEl  = document.querySelector('.hero-stats');
  let statsAnimated = false;

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !statsAnimated) {
        statsAnimated = true;
        document.querySelectorAll('.stat-num').forEach(el => {
          const target = parseInt(el.dataset.target, 10);
          animateCounter(el, target);
        });
      }
    });
  }, { threshold: 0.5 });

  if (statsEl) statsObserver.observe(statsEl);

  // ============================================================
  // 6. GALLERY FILTER TABS
  // ============================================================
  const filterBtns  = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Active button state
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      galleryItems.forEach(item => {
        const category = item.dataset.category;

        if (filter === 'all' || category === filter) {
          item.classList.remove('hidden');
          // Small stagger for reappear
          item.style.animation = 'none';
          requestAnimationFrame(() => {
            item.style.animation = '';
          });
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // ============================================================
  // 7. GALLERY LIGHTBOX
  // ============================================================
  const lightbox       = document.getElementById('lightbox');
  const lightboxImg    = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose  = document.getElementById('lightboxClose');
  const lightboxPrev   = document.getElementById('lightboxPrev');
  const lightboxNext   = document.getElementById('lightboxNext');

  // Build array of visible gallery images
  let galleryImages = [];
  let currentIndex  = 0;

  function buildGalleryImages() {
    galleryImages = [];
    document.querySelectorAll('.gallery-item:not(.hidden)').forEach(item => {
      const img = item.querySelector('img');
      const caption = item.querySelector('.gallery-overlay span')?.textContent || '';
      galleryImages.push({ src: img.src, alt: img.alt, caption });
    });
  }

  function openLightbox(index) {
    buildGalleryImages();
    currentIndex = index;
    showLightboxImage(currentIndex);
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function showLightboxImage(index) {
    const data = galleryImages[index];
    if (!data) return;
    lightboxImg.style.opacity = '0';
    lightboxImg.style.transform = 'scale(0.96)';
    setTimeout(() => {
      lightboxImg.src     = data.src;
      lightboxImg.alt     = data.alt;
      lightboxCaption.textContent = data.caption;
      lightboxImg.style.opacity   = '1';
      lightboxImg.style.transform = 'scale(1)';
    }, 150);
    lightboxImg.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
  }

  function prevImage() {
    currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
    showLightboxImage(currentIndex);
  }

  function nextImage() {
    currentIndex = (currentIndex + 1) % galleryImages.length;
    showLightboxImage(currentIndex);
  }

  // Attach click to each gallery item
  document.querySelectorAll('.gallery-item').forEach((item, idx) => {
    item.addEventListener('click', () => {
      // Re-compute index among visible items
      const visibleItems = [...document.querySelectorAll('.gallery-item:not(.hidden)')];
      const visibleIdx   = visibleItems.indexOf(item);
      if (visibleIdx > -1) openLightbox(visibleIdx);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', prevImage);
  lightboxNext.addEventListener('click', nextImage);

  // Close on background click
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   prevImage();
    if (e.key === 'ArrowRight')  nextImage();
  });

  // Touch swipe for lightbox (mobile)
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) {
      dx < 0 ? nextImage() : prevImage();
    }
  });

  // ============================================================
  // 8. CONTACT FORM — Validation + Demo Success Message
  // ============================================================
  const contactForm  = document.getElementById('contactForm');
  const formSuccess  = document.getElementById('formSuccess');
  const submitBtn    = document.getElementById('submitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();

      // Basic validation
      const name  = document.getElementById('name').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const email = document.getElementById('email').value.trim();
      const date  = document.getElementById('eventDate').value;

      if (!name || !phone || !email || !date) {
        shakeForm();
        return;
      }

      // Simulate async sending
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending…';

      setTimeout(() => {
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Inquiry';
        submitBtn.disabled  = false;
        formSuccess.classList.add('show');
        contactForm.reset();

        // Hide success after 6 seconds
        setTimeout(() => formSuccess.classList.remove('show'), 6000);
      }, 1800);
    });
  }

  function shakeForm() {
    const wrap = document.querySelector('.contact-form-wrap');
    wrap.style.animation = 'none';
    requestAnimationFrame(() => {
      wrap.style.animation = 'shake 0.4s ease';
    });
  }

  // Inject shake keyframes dynamically
  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = `
    @keyframes shake {
      0%,100% { transform: translateX(0); }
      20%      { transform: translateX(-8px); }
      40%      { transform: translateX(8px); }
      60%      { transform: translateX(-5px); }
      80%      { transform: translateX(5px); }
    }
  `;
  document.head.appendChild(shakeStyle);

  // ============================================================
  // 9. BACK TO TOP BUTTON
  // ============================================================
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ============================================================
  // 10. DYNAMIC FOOTER YEAR
  // ============================================================
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ============================================================
  // 11. NAVBAR LOGO — subtle parallax on hero scroll
  // ============================================================
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    window.addEventListener('scroll', () => {
      if (window.scrollY < window.innerHeight) {
        heroImg.style.transform = `scale(1.08) translateY(${window.scrollY * 0.15}px)`;
      }
    }, { passive: true });
  }

  // ============================================================
  // 12. SERVICE CARDS — staggered entrance
  // ============================================================
  // Already handled by the .reveal class + IntersectionObserver above.
  // Service cards have --delay CSS variables for stagger timing.

  console.log('🏰 Royal Palace Banquet — Website Loaded Successfully');
});
