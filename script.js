// Backup archive: mirrored on signup via sendBeacon (Formspree inbox + export).
const WAITLIST_EMAIL_ARCHIVE_ENDPOINT = 'https://formspree.io/f/mgojrglp';

function archiveWaitlistEmail(email) {
  const backup = new FormData();
  backup.append('email', email);
  backup.append('_subject', 'Let Them Cook waitlist signup');
  backup.append('source', 'website-waitlist');
  backup.append('referral_tool', 'LaunchList');
  navigator.sendBeacon(WAITLIST_EMAIL_ARCHIVE_ENDPOINT, backup);
}

function initMotion() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    document.querySelectorAll('.reveal-on-load, .reveal').forEach((el) => {
      el.classList.add('is-visible');
    });
    return;
  }

  document.querySelectorAll('.reveal-on-load').forEach((el, index) => {
    window.setTimeout(() => el.classList.add('is-visible'), 60 + index * 90);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initMotion();

  const yearSpan = document.getElementById('current-year');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  const toggle = document.querySelector('.nav-toggle');
  const panel = document.querySelector('.nav__panel');
  if (toggle && panel) {
    toggle.addEventListener('click', () => {
      const open = panel.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    panel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        panel.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.addEventListener('gesturestart', (event) => {
    event.preventDefault();
  }, { passive: false });

  document.querySelectorAll('.flow-row__visual').forEach((visual) => {
    const video = visual.querySelector('video');
    if (!video) return;

    const playVideo = () => {
      video.play().catch(() => {});
    };

    const pauseVideo = () => {
      video.pause();
      video.currentTime = 0;
    };

    visual.addEventListener('mouseenter', playVideo);
    visual.addEventListener('mouseleave', pauseVideo);
    visual.addEventListener('focusin', playVideo);
    visual.addEventListener('focusout', pauseVideo);
  });

  const waitlistForm = document.getElementById('waitlist-form');
  if (waitlistForm) {
    waitlistForm.addEventListener('submit', () => {
      const emailInput = waitlistForm.querySelector('[name="email"]');
      const email = emailInput instanceof HTMLInputElement ? emailInput.value.trim() : '';
      if (email) archiveWaitlistEmail(email);
      // Native POST to LaunchList opens the thank-you page (rank + referral link) in a new tab.
    });
  }

  const copyRssBtn = document.getElementById('copy-rss-url');
  if (copyRssBtn) {
    copyRssBtn.addEventListener('click', async () => {
      const feedUrl = copyRssBtn.getAttribute('data-rss-url');
      const status = document.getElementById('rss-copy-status');
      if (!feedUrl) return;

      try {
        await navigator.clipboard.writeText(feedUrl);
        if (status) {
          status.classList.add('is-copied');
          const label = status.querySelector('.blog-subscribe-url__label');
          if (label) label.textContent = 'Copied to clipboard';
        }
        copyRssBtn.textContent = 'Copied!';
        window.setTimeout(() => {
          copyRssBtn.textContent = 'Copy feed URL';
          if (status) {
            status.classList.remove('is-copied');
            const label = status.querySelector('.blog-subscribe-url__label');
            if (label) label.textContent = 'Feed URL';
          }
        }, 2200);
      } catch {
        copyRssBtn.textContent = 'Select and copy URL below';
      }
    });
  }
});
