document.documentElement.classList.add('js');
document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const navToggle = document.getElementById("navToggle");
  const primaryMenu = document.getElementById("primaryMenu");

  // Active nav highlight
  const setActiveNav = () => {
    const path = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll(".nav-menu a").forEach((a) => {
      const href = (a.getAttribute("href") || "").toLowerCase();
      const match = href === path || (path === "" && href === "index.html");
      a.classList.toggle("active", match);
    });
  };
  setActiveNav();

  // Sticky header
  const updateSticky = () => {
    if (window.scrollY > 8) {
      header.classList.add("is-sticky");
    } else {
      header.classList.remove("is-sticky");
    }
  };
  updateSticky();
  window.addEventListener("scroll", updateSticky, { passive: true });

  // Scroll progress
  const progressBar = document.querySelector('.scroll-progress > span');
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });

  // Desktop hover intent for submenu
  document.querySelectorAll('.nav-menu li.has-submenu').forEach((li) => {
    let hoverTimer;
    const open = () => li.classList.add('open');
    const close = () => li.classList.remove('open');
    li.addEventListener('mouseenter', () => {
      clearTimeout(hoverTimer);
      open();
    });
    li.addEventListener('mouseleave', () => {
      hoverTimer = setTimeout(close, 120);
    });
    const trigger = li.querySelector('a.dropdown-trigger, > a');
    if (trigger) {
      trigger.addEventListener('click', (e) => {
        // On desktop: toggle open without navigating
        if (!primaryMenu.classList.contains('open')) {
          e.preventDefault();
          li.classList.toggle('open');
        }
      });
    }
  });

  // Inline dropdown in page containers (e.g., courses page)
  document.querySelectorAll('.inline-dropdown').forEach((dd) => {
    let t;
    const open = () => dd.classList.add('open');
    const close = () => dd.classList.remove('open');
    dd.addEventListener('mouseenter', () => { clearTimeout(t); open(); });
    dd.addEventListener('mouseleave', () => { t = setTimeout(close, 120); });
    const trigger = dd.querySelector('.dropdown-trigger');
    if (trigger) {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        dd.classList.toggle('open');
      });
    }
  });

  // Mobile nav toggle
  if (navToggle && primaryMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      primaryMenu.classList.toggle("open");
    });
    // Submenu toggle for mobile (via clicking Courses text)
    primaryMenu.querySelectorAll('li.has-submenu > a').forEach((link) => {
      link.addEventListener('click', (e) => {
        // If menu is in mobile (opened), toggle submenu instead of navigating
        const isMobileMenuOpen = primaryMenu.classList.contains('open');
        if (isMobileMenuOpen) {
          e.preventDefault();
          const li = link.closest('li.has-submenu');
          if (li) li.classList.toggle('open');
        }
      });
    });
    primaryMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        primaryMenu.classList.remove("open");
      });
    });
  }

  // Scroll reveal
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "-10% 0px -10% 0px" });
    revealEls.forEach((el, idx) => {
      el.style.setProperty('--i', String(idx));
      io.observe(el);
    });
    // Ensure above-the-fold content is visible even if IO timing fails
    setTimeout(() => {
      revealEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;
        if (inView) el.classList.add('revealed');
      });
    }, 100);
  } else {
    // Fallback: reveal immediately
    revealEls.forEach((el) => el.classList.add("revealed"));
  }

  // Reviews slider
  const slidesEl = document.querySelector(".slides");
  const slideEls = document.querySelectorAll(".slide");
  const prevBtn = document.querySelector(".slider .prev");
  const nextBtn = document.querySelector(".slider .next");
  let current = 0;
  const total = slideEls.length;

  const goTo = (index) => {
    if (!slidesEl) return;
    current = (index + total) % total;
    slidesEl.style.transform = `translateX(-${current * 100}%)`;
  };
  if (prevBtn) prevBtn.addEventListener("click", () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => goTo(current + 1));
  let auto = setInterval(() => goTo(current + 1), 5000);
  const slider = document.querySelector(".slider");
  if (slider) {
    slider.addEventListener("pointerenter", () => clearInterval(auto));
    slider.addEventListener("pointerleave", () => (auto = setInterval(() => goTo(current + 1), 5000)));
  }

  // Button ripple
  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      btn.style.setProperty('--rx', x + 'px');
      btn.style.setProperty('--ry', y + 'px');
      btn.classList.remove('rippling');
      // force reflow
      void btn.offsetWidth;
      btn.classList.add('rippling');
      setTimeout(() => btn.classList.remove('rippling'), 600);
    });
  });

  // Card tilt
  document.querySelectorAll('.card').forEach((card) => {
    card.setAttribute('data-tilt', '');
    const handle = (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      const max = 10; // deg
      card.style.transform = `rotateX(${(-dy * max).toFixed(2)}deg) rotateY(${(dx * max).toFixed(2)}deg)`;
    };
    const reset = () => { card.style.transform = ''; };
    card.addEventListener('pointermove', handle);
    card.addEventListener('pointerleave', reset);
  });

  // Parallax (home hero)
  const parallax = document.querySelector('[data-parallax] [data-parallax-layer]');
  const updateParallax = () => {
    if (!parallax) return;
    const rect = parallax.getBoundingClientRect();
    const centerY = rect.top + rect.height / 2;
    const viewportCenter = window.innerHeight / 2;
    const dy = (centerY - viewportCenter) / window.innerHeight; // -1..1
    parallax.style.transform = `translateY(${dy * -20}px)`;
  };
  updateParallax();
  window.addEventListener('scroll', updateParallax, { passive: true });

  // FAQ accordion (removed)

  // Newsletter form
  const form = document.querySelector(".newsletter");
  if (form) {
    const emailInput = form.querySelector("#email");
    const successMsg = form.querySelector(".success");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = String(emailInput.value || "").trim();
      const valid = /.+@.+\..+/.test(email);
      if (!valid) {
        emailInput.focus();
        emailInput.setAttribute("aria-invalid", "true");
        emailInput.style.borderColor = getComputedStyle(document.documentElement).getPropertyValue("--danger");
        return;
      }
      emailInput.setAttribute("aria-invalid", "false");
      emailInput.style.borderColor = "";
      if (successMsg) {
        successMsg.hidden = false;
        successMsg.textContent = "Thanks! Please check your inbox to confirm.";
      }
      form.reset();
    });
  }

  // Contact form
  const contactForm = document.querySelector(".contact-form");
  if (contactForm) {
    const nameEl = contactForm.querySelector("#name");
    const emailEl = contactForm.querySelector("#contact-email");
    const msgEl = contactForm.querySelector("#message");
    const ok = contactForm.querySelector(".success");
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = nameEl ? String(nameEl.value || "").trim() : "user";
      const email = String(emailEl.value || "").trim();
      const msg = msgEl ? String(msgEl.value || "").trim() : "";
      const valid = /.+@.+\..+/.test(email) && (msgEl ? msg.length > 4 : true);
      if (!valid) {
        if (emailEl && !/.+@.+\..+/.test(email)) emailEl.focus();
        return;
      }
      if (ok) { ok.hidden = false; ok.textContent = "Message sent! We'll reply soon."; }
      contactForm.reset();
    });
  }

  // Year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Forgot password form handler (demo)
  const forgotForm = document.querySelector('.forgot-form');
  if (forgotForm) {
    const ok = forgotForm.querySelector('.success');
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (ok) { ok.hidden = false; ok.textContent = 'If the account exists, we sent a reset link.'; }
      forgotForm.reset();
    });
  }

  // Signup form handler (demo)
  const signupForm = document.querySelector('.signup-form');
  if (signupForm) {
    const ok = signupForm.querySelector('.success');
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (ok) { ok.hidden = false; ok.textContent = 'Account created! Check your email to verify.'; }
      signupForm.reset();
    });
  }

  // Generic count-up (achievements, fees, etc.)
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const animate = (el) => {
      const target = Number(el.getAttribute('data-count') || '0');
      const decimals = Number(el.getAttribute('data-decimals') || '0');
      const suffix = el.getAttribute('data-suffix') || '';
      const postfix = el.getAttribute('data-postfix') || '';
      const format = el.getAttribute('data-format') || '';
      const duration = 1200;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const raw = Number((target * p).toFixed(decimals));
        const val = format === 'inr' ? raw.toLocaleString('en-IN') : raw.toLocaleString();
        el.textContent = val + suffix + postfix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          if (el.dataset.animated === '1') return;
          animate(el);
          el.dataset.animated = '1';
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => io.observe(c));

    // Start animations immediately on achievements page
    const achvGrid = document.querySelector('.achievements-grid');
    if (achvGrid) {
      achvGrid.querySelectorAll('[data-count]').forEach((el) => {
        if (el.dataset.animated !== '1') {
          animate(el);
          el.dataset.animated = '1';
          io.unobserve(el);
        }
      });
    }
  }

  // Rows reveal for fees tables
  document.querySelectorAll('[data-rows-reveal] tbody').forEach((tbody) => {
    const rows = Array.from(tbody.querySelectorAll('tr'));
    if (!rows.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          rows.forEach((row, idx) => {
            setTimeout(() => row.classList.add('revealed'), 60 * idx);
          });
          io.disconnect();
        }
      });
    }, { threshold: 0.2 });
    io.observe(rows[0]);
  });

  // Social sign-in (using Firebase if configured)
  try {
    const cfg = window.__FIREBASE_CONFIG__;
    if (cfg && cfg.apiKey) {
      // Initialize Firebase app once
      // eslint-disable-next-line no-undef
      const app = firebase.apps?.length ? firebase.apps[0] : firebase.initializeApp(cfg);
      // eslint-disable-next-line no-undef
      const auth = firebase.auth(app);

      const g = document.getElementById('googleSignIn');
      const f = document.getElementById('facebookSignIn');
      const a = document.getElementById('appleSignIn');

      if (g) g.addEventListener('click', async () => {
        // eslint-disable-next-line no-undef
        const provider = new firebase.auth.GoogleAuthProvider();
        await auth.signInWithPopup(provider).catch(console.error);
      });
      if (f) f.addEventListener('click', async () => {
        // eslint-disable-next-line no-undef
        const provider = new firebase.auth.FacebookAuthProvider();
        await auth.signInWithPopup(provider).catch(console.error);
      });
      if (a) a.addEventListener('click', async () => {
        // eslint-disable-next-line no-undef
        const provider = new firebase.auth.OAuthProvider('apple.com');
        await auth.signInWithPopup(provider).catch(console.error);
      });
    }
  } catch (_) {
    // ignore if firebase not loaded
  }
});


