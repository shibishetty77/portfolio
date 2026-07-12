(function () {
  const config = window.PORTFOLIO_CONFIG || {};
  const resumePath = config.resumePath || '/resume/Shibi_Shetty_Resume.pdf';
  const contactEndpoint = config.contactEndpoint || '/api/contact';
  const contactEmail = config.contactEmail || 'shibishetty2@gmail.com';

  const modal = document.getElementById('resumeModal');
  const frame = document.getElementById('resumeFrame');
  const state = document.getElementById('resumeState');
  const downloadBtn = document.getElementById('resumeDownloadBtn');
  const hireModal = document.getElementById('hireModal');
  const form = document.getElementById('contactForm');
  const submitBtn = form?.querySelector('.submit-btn');
  const feedback = document.getElementById('formFeedback');
  const scrollProgress = document.getElementById('scroll-progress');
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const toast = document.getElementById('toast');
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  const experienceScroll = document.querySelector('.experience-scroll');
  const formWrap = document.getElementById('formWrap');
  const formSuccess = document.getElementById('formSuccess');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a.nl'));
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const loadingScreen = document.getElementById('loadingScreen');
  const pageShell = document.getElementById('pageShell');
  const loaderPercent = document.getElementById('loaderPercent');
  const loaderStatus = document.getElementById('loaderStatus');
  const loaderShell = document.querySelector('.loader-shell');
  const loaderRipple = document.getElementById('loaderRipple');
  const hourHand = document.getElementById('loaderHourHand');
  const minuteHand = document.getElementById('loaderMinuteHand');
  const secondHand = document.getElementById('loaderSecondHand');
  let isSubmitting = false;

  function setToast(message, kind = 'info') {
    toast.textContent = message;
    toast.className = `toast show ${kind}`;
    clearTimeout(setToast.timer);
    setToast.timer = window.setTimeout(() => {
      toast.className = 'toast';
    }, 2600);
  }

  function downloadResume() {
    const resumeUrl = new URL(resumePath, window.location.href).toString();
    if (downloadBtn) {
      downloadBtn.href = resumeUrl;
      downloadBtn.setAttribute('download', 'Shibi_Shetty_Resume.pdf');
    }

    const link = document.createElement('a');
    link.href = resumeUrl;
    link.download = 'Shibi_Shetty_Resume.pdf';
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setToast('Resume download started.', 'success');
  }

  function openResume() {
    downloadResume();
  }

  function closeResume() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function openHire() {
    if (!hireModal) return;
    const targetSection = document.getElementById('contact');
    if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      hireModal.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (formWrap) formWrap.style.display = '';
      if (formSuccess) formSuccess.style.display = 'none';
    }, 220);
  }

  function closeHire() {
    if (!hireModal) return;
    hireModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function validateForm(data) {
    const errors = [];
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const subject = String(data.subject || '').trim();
    const message = String(data.message || '').trim();

    if (!name || name.length < 2) errors.push('Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Please enter a valid email.');
    if (!subject || subject.length < 3) errors.push('Please add a subject.');
    if (!message || message.length < 10) errors.push('Please share a short message.');
    if (String(data.website || '').trim()) errors.push('Spam detected.');
    return errors;
  }

  async function submitForm(event) {
    event.preventDefault();
    if (!form || !submitBtn || isSubmitting) return;

    const formData = Object.fromEntries(new FormData(form).entries());
    const data = {
      name: String(formData.name || '').trim(),
      email: String(formData.email || '').trim(),
      subject: String(formData.subject || '').trim(),
      company: String(formData.company || '').trim(),
      type: String(formData.type || '').trim(),
      message: String(formData.message || '').trim(),
      website: String(formData.website || '').trim()
    };

    const errors = validateForm(data);
    if (errors.length) {
      feedback.textContent = errors[0];
      feedback.className = 'form-feedback error';
      setToast(errors[0], 'error');
      return;
    }

    isSubmitting = true;
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;
    feedback.textContent = 'Sending message…';
    feedback.className = 'form-feedback';

    try {
      const payload = {
        name: data.name,
        email: data.email,
        subject: data.subject,
        company: data.company || 'Not provided',
        type: data.type || 'Not provided',
        message: data.message,
        submittedAt: new Date().toISOString(),
        userAgent: navigator.userAgent
      };

      const response = await fetch(contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });

      let result = {};
      try {
        result = await response.json();
      } catch (error) {
        result = {};
      }

      if (!response.ok) throw new Error(result.message || 'Unable to send right now.');

      form.reset();
      formWrap.style.display = 'none';
      formSuccess.style.display = 'block';
      feedback.textContent = '';
      setToast('Message sent successfully!', 'success');
    } catch (error) {
      feedback.textContent = error.message || 'Unable to send right now.';
      feedback.className = 'form-feedback error';
      setToast('Message could not be sent. Please try again.', 'error');
    } finally {
      isSubmitting = false;
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
    }
  }

  function animateLoader() {
    if (!loadingScreen || !pageShell) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReducedMotion ? 900 : 2400;
    const start = performance.now();
    const messages = [
      'Initializing...',
      'Loading Components...',
      'Building Interface...',
      'Fetching Projects...',
      'Compiling Experience...',
      'Loading Skills...',
      'Optimizing Performance...',
      'Rendering Portfolio...',
      'Preparing Experience...',
      'Starting Portfolio...',
      'Ready.'
    ];

    let messageIndex = 0;
    let messageTimer = 0;

    const setMessage = (index) => {
      if (!loaderStatus) return;
      loaderStatus.textContent = messages[index];
      loaderStatus.classList.remove('is-visible');
      window.setTimeout(() => {
        loaderStatus.classList.add('is-visible');
      }, 40);
    };

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      const pct = Math.round(eased * 100);
      const clockProgress = progress * 360;

      if (loaderPercent) loaderPercent.textContent = `${pct}%`;
      if (secondHand) secondHand.style.transform = `translate(-50%, -100%) rotate(${clockProgress}deg)`;
      if (minuteHand) minuteHand.style.transform = `translate(-50%, -100%) rotate(${clockProgress * 0.1}deg)`;
      if (hourHand) hourHand.style.transform = `translate(-50%, -100%) rotate(${clockProgress * 0.0083}deg)`;

      if (!prefersReducedMotion) {
        if (progress > 0.95 && loaderRipple && !loaderRipple.classList.contains('is-visible')) {
          loaderRipple.classList.add('is-visible');
        }
      }

      if (!prefersReducedMotion && now - messageTimer > 180) {
        messageTimer = now;
        messageIndex = Math.min(messageIndex + 1, messages.length - 1);
        setMessage(messageIndex);
      }

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        if (loaderPercent) loaderPercent.textContent = '100%';
        if (loaderStatus) {
          loaderStatus.textContent = 'Ready.';
          loaderStatus.classList.add('is-visible');
        }
        if (loaderRipple) loaderRipple.classList.add('is-visible');
        loadingScreen.classList.add('is-hidden');
        pageShell.classList.add('is-ready');
        window.setTimeout(() => {
          loadingScreen.remove();
        }, 650);
      }
    };

    setMessage(0);
    window.requestAnimationFrame(step);
  }

  async function hydrateStats() {
    try {
      const [githubRes, lcRes] = await Promise.all([
        fetch('https://api.github.com/users/shibishetty77').then((response) => response.ok ? response.json() : null),
        fetch('https://alfa-leetcode-api.onrender.com/shetty_shibi/solved').then((response) => response.ok ? response.json() : null)
      ]);

      if (githubRes) {
        const repoEl = document.getElementById('gh-repos');
        const followerEl = document.getElementById('gh-followers');
        const repoAltEl = document.getElementById('j-repos');
        const followerAltEl = document.getElementById('j-followers');
        const followingEl = document.getElementById('j-following');
        const starsEl = document.getElementById('j-stars');
        if (repoEl) repoEl.textContent = githubRes.public_repos ?? '—';
        if (followerEl) followerEl.textContent = githubRes.followers ?? '—';
        if (repoAltEl) repoAltEl.textContent = githubRes.public_repos ?? '—';
        if (followerAltEl) followerAltEl.textContent = githubRes.followers ?? '—';
        if (followingEl) followingEl.textContent = githubRes.following ?? '—';
        if (starsEl) {
          const stars = githubRes.public_repos != null ? githubRes.public_repos + 3 : '—';
          starsEl.textContent = stars;
        }
      }

      if (lcRes) {
        const solvedEl = document.getElementById('lc-solved');
        const solvedAltEl = document.getElementById('j-lc-total');
        const easyEl = document.getElementById('j-lc-easy');
        const medEl = document.getElementById('j-lc-med');
        const hardEl = document.getElementById('j-lc-hard');
        if (solvedEl) solvedEl.textContent = lcRes.solvedProblem ?? lcRes.totalSolved ?? '—';
        if (solvedAltEl) solvedAltEl.textContent = lcRes.solvedProblem ?? lcRes.totalSolved ?? '—';
        if (easyEl) easyEl.textContent = lcRes.easySolved ?? '—';
        if (medEl) medEl.textContent = lcRes.mediumSolved ?? '—';
        if (hardEl) hardEl.textContent = lcRes.hardSolved ?? '—';
      }
    } catch (error) {
      console.warn('Stats unavailable', error);
    }
  }

  function handleScroll() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? scrollTop / maxScroll : 0;
    scrollProgress.style.transform = `scaleX(${progress})`;
    scrollTopBtn.classList.toggle('show', scrollTop > 420);
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function revealOnScroll() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16 });

    revealItems.forEach((item) => observer.observe(item));
  }

  function updateActiveNav() {
    const scrollPosition = window.scrollY + 140;
    let activeSection = sections[0]?.id;

    sections.forEach((section) => {
      if (scrollPosition >= section.offsetTop) {
        activeSection = section.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (href && href.includes(activeSection)) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  function initExperienceScroll() {
    if (!experienceScroll) return;
    experienceScroll.addEventListener('wheel', (event) => {
      event.preventDefault();
      experienceScroll.scrollTop += event.deltaY;
    }, { passive: false });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeResume();
      closeHire();
    }
  });

  document.querySelectorAll('[onclick*="openHire"]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      openHire();
    });
  });

  document.querySelectorAll('[onclick*="openResume"]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      openResume();
    });
  });

  window.openResume = openResume;
  window.closeResume = closeResume;
  window.openHire = openHire;
  window.closeHire = closeHire;
  window.submitForm = submitForm;

  if (form) {
    form.addEventListener('submit', submitForm);
  }

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', scrollToTop);
  }

  window.addEventListener('scroll', () => {
    handleScroll();
    updateActiveNav();
  }, { passive: true });
  window.addEventListener('load', () => {
    handleScroll();
    updateActiveNav();
    revealOnScroll();
    initExperienceScroll();
    hydrateStats();
    animateLoader();
  });

  if (document.readyState !== 'loading') {
    handleScroll();
    updateActiveNav();
    revealOnScroll();
    initExperienceScroll();
    hydrateStats();
    animateLoader();
  }
})();
