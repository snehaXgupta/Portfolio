/* ==========================================================================
   CYBER-PIXEL CLIENT INTERACTION CONTROLLER & HAPTIC AUDIO
   Sneha Gupta Portfolio
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 1. Web Audio Subtle Micro-Haptics (Default: OFF for office/recruiter politeness)
  // ==========================================================================
  class CyberAudio {
    constructor() {
      this.ctx = null;
      // Default to OFF for a quiet, professional browsing experience
      this.enabled = localStorage.getItem('sfx_enabled') === 'true';
    }

    init() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    toggle() {
      this.enabled = !this.enabled;
      localStorage.setItem('sfx_enabled', this.enabled ? 'true' : 'false');
      if (this.enabled) {
        this.playChime();
      }
      return this.enabled;
    }

    // Soft UI Click (Subtle mechanical key click, 35ms)
    playClick() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.035);

        gain.gain.setValueAtTime(0.04, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.035);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.035);
      } catch (e) {}
    }

    // Gentle Accent Chime
    playChime() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1174, now + 0.06);

        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } catch (e) {}
    }
  }

  const cyberAudio = new CyberAudio();

  // Audio Toggle Button in HUD
  const sfxToggleBtn = document.getElementById('sfx-toggle-btn');
  const sfxState = document.getElementById('sfx-state');
  const sfxIcon = document.getElementById('sfx-icon');

  function updateSfxButtonUI(enabled) {
    if (sfxState) sfxState.textContent = enabled ? 'ON' : 'OFF';
    if (sfxIcon) sfxIcon.textContent = enabled ? '🔊' : '🔇';
  }

  if (sfxToggleBtn) {
    updateSfxButtonUI(cyberAudio.enabled);
    sfxToggleBtn.addEventListener('click', () => {
      const isEnabled = cyberAudio.toggle();
      updateSfxButtonUI(isEnabled);
    });
  }


  // ==========================================================================
  // 2. Dynamic HUD Section Tracking (Scroll Spy)
  // ==========================================================================
  const hudSection = document.getElementById('hud-section');
  const sectionMap = {
    'home': '// 00. ROOT',
    'about': '// 01. PROFILE',
    'experience': '// 02. EXPERIENCE',
    'skills': '// 03. CAPABILITIES',
    'projects': '// 04. SYSTEMS',
    'certifications': '// 05. ACCREDITATIONS',
    'contact': '// 06. DISPATCH'
  };

  const sections = document.querySelectorAll('section[id]');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        if (hudSection && sectionMap[id]) {
          hudSection.textContent = sectionMap[id];
        }
      }
    });
  }, {
    threshold: 0.3
  });

  sections.forEach(section => sectionObserver.observe(section));


  // ==========================================================================
  // 3. Projects Data Store for Interactive Modal
  // ==========================================================================
  const projectsData = {
    'fraudlens': {
      title: 'FraudLens | Fake Review Detection Platform',
      category: 'AI & Natural Language Processing',
      icon: 'fa-solid fa-shield-halved',
      desc: 'An AI-driven fake review detection engine engineered to classify deceptive e-commerce feedback. The platform extracts multi-dimensional linguistic signals, assesses sentiment polarity discrepancies, and leverages trained classification models to uphold marketplace trust.',
      stack: ['Python', 'NLP', 'Scikit-learn', 'NLTK', 'Flask', 'MySQL', 'BeautifulSoup', 'Chart.js'],
      highlights: [
        'Trained and evaluated supervised ML classification pipelines to distinguish authentic customer feedback from spam/synthetic patterns.',
        'Engineered custom NLP feature extractors incorporating TF-IDF, n-grams, sentiment polarity, and lexical diversity metrics.',
        'Integrated automated web scraping crawlers (BeautifulSoup) for live product review extraction and validation.',
        'Built a high-performance Flask REST API backed by MySQL for persistent logging and verification telemetry.'
      ],
      github: 'https://github.com/snehaXgupta/FraudLens'
    },
    'manager-agent': {
      title: 'Manager Agent | Autonomous AI Workforce Platform',
      category: 'Full-Stack & LLM Analytics Integration',
      icon: 'fa-solid fa-robot',
      desc: 'An enterprise workforce and operations management platform built with PHP Laravel and integrated with local AI inference engines (Ollama running Meta\'s Llama 3.1). Facilitates automated task allocation, workload telemetry, and high-performance relational database synchronization.',
      stack: ['PHP', 'Laravel', 'MySQL', 'Oracle Database', 'PL/SQL', 'Ollama', 'Llama 3.1', 'Bootstrap', 'AJAX', 'jQuery'],
      highlights: [
        'Architected an end-to-end Laravel application encompassing requirements analysis, normalized schema design, and modular MVC services.',
        'Integrated local Ollama inference with Llama 3.1 for automated workforce telemetry and real-time manager workload intelligence.',
        'Migrated core application schema to Oracle Database, writing custom PL/SQL stored procedures and triggers for audit logging.',
        'Implemented asynchronous AJAX/jQuery UI components for live monitoring without page reloads.',
        'Deployed production-ready cloud instance on Render for client evaluation and testing.'
      ],
      github: 'https://github.com/snehaXgupta/manager-agent',
      live: 'https://manager-agent-gedj.onrender.com/'
    },
    'prahari': {
      title: 'Prahari | Secure Transit & Inventory Sentinel',
      category: 'Production Full-Stack Web Application',
      icon: 'fa-solid fa-map-location-dot',
      desc: 'A mission-critical journey tracking and inventory sentinel platform built at Simpel Techlabs. Features granular Role-Based Access Control (RBAC), multi-role security checkpoints, and real-time SMS notification gateways for industrial asset transit.',
      stack: ['PHP', 'Laravel', 'MySQL', 'Leaflet JS', 'REST APIs', 'SMS Gateway', 'Bootstrap', 'RBAC Security'],
      highlights: [
        'Engineered full-stack journey tracking modules with multi-tier role-based authentication and secure session management.',
        'Integrated real-time transit telemetry, spatial map visualization via Leaflet JS, and coordinate persistence.',
        'Connected transactional SMS notification gateways for instant delivery alerts and checkpoint incident updates.',
        'Optimized backend SQL query execution plans and database indexing, minimizing response latency under concurrent load.'
      ],
      github: 'https://github.com/snehaXgupta/prahari-01'
    },
    'anantadrive': {
      title: 'AnantaDrive | Cloud Hosting Infrastructure Platform',
      category: 'Cloud Services & Payments Infrastructure',
      icon: 'fa-solid fa-cloud',
      desc: 'Contributed to AnantaDrive at Codevirus Security, engineering accessible, mobile-first dashboards for cloud resource provisioning. Integrated automated checkout systems via Razorpay and optimized API payload caching.',
      stack: ['React.js', 'Tailwind CSS', 'Node.js', 'Express.js', 'Razorpay API', 'RESTful Services', 'JavaScript'],
      highlights: [
        'Built fluid, responsive front-end interfaces with React.js and Tailwind CSS for cloud server management.',
        'Integrated Razorpay payment gateway workflows for automated recurring subscription checkouts.',
        'Improved data fetch times and frontend rendering speed by 18% through optimized JSON payloads and client caching.',
        'Engineered reusable component hierarchies adhering to strict UI accessibility and component design tokens.'
      ],
      github: null
    },
    'bookwise': {
      title: 'BookWise | Digital Catalog & Discovery Portal',
      category: 'Full-Stack Web Application & Algorithms',
      icon: 'fa-solid fa-book-open',
      desc: 'A full-stack book discovery and personalized reading catalog platform that evaluates reader velocity, user ratings, and literary discovery through custom recommendation algorithms.',
      stack: ['TypeScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'JWT Auth'],
      highlights: [
        'Engineered full-stack TypeScript services with React frontend and Express/MongoDB backend.',
        'Designed personal shelf statistics algorithms tracking reading speeds, genres, and milestones.',
        'Integrated secure JWT user authentication and profile management.',
        'Implemented responsive search filtering with debounce mechanics over MongoDB collections.'
      ],
      github: 'https://github.com/snehaXgupta/Book-Wise'
    },
    'acsg': {
      title: 'Automated Class Schedule Generator',
      category: 'Constraint Logic & Timetable Algorithms',
      icon: 'fa-solid fa-calendar-days',
      desc: 'An algorithmic timetable compiler that eliminates scheduling conflicts for academic institutions. Uses constraint satisfaction rules to balance faculty workloads, room availability, and student period allocations automatically.',
      stack: ['TypeScript', 'JavaScript (ES6)', 'HTML5', 'CSS Grid', 'Constraint Resolution Algorithms'],
      highlights: [
        'Implemented collision-free backtracking and constraint logic to generate balanced semester schedules.',
        'Created an interactive grid interface enabling instructors to dynamically swap or lock specific period slots.',
        'Designed export modules for instant printing and JSON schedule serialization.',
        'Optimized solver performance to handle complex multi-department scheduling constraints in milliseconds.'
      ],
      github: 'https://github.com/snehaXgupta/Automated-Class-Schedule-Generator'
    }
  };


  // ==========================================================================
  // 4. Project Modal Interaction Logic
  // ==========================================================================
  const modalBackdrop = document.getElementById('project-modal-backdrop');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalDismissBtn = document.getElementById('modal-dismiss-btn');
  const modalIcon = document.getElementById('modal-icon');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalStack = document.getElementById('modal-stack');
  const modalHighlights = document.getElementById('modal-highlights');
  const modalGithubLink = document.getElementById('modal-github-link');
  const modalLiveLink = document.getElementById('modal-live-link');

  function openProjectModal(projectId) {
    const project = projectsData[projectId];
    if (!project) return;

    cyberAudio.playChime();

    modalIcon.innerHTML = `<i class="${project.icon}"></i>`;
    modalCategory.textContent = project.category;
    modalTitle.textContent = project.title;
    modalDesc.textContent = project.desc;

    modalStack.innerHTML = '';
    project.stack.forEach(tech => {
      const tag = document.createElement('span');
      tag.className = 'modal-tag-pill';
      tag.textContent = tech;
      modalStack.appendChild(tag);
    });

    modalHighlights.innerHTML = '';
    project.highlights.forEach(highlight => {
      const li = document.createElement('li');
      li.textContent = highlight;
      modalHighlights.appendChild(li);
    });

    if (modalGithubLink) {
      if (project.github) {
        modalGithubLink.href = project.github;
        modalGithubLink.style.display = 'inline-flex';
      } else {
        modalGithubLink.style.display = 'none';
      }
    }

    if (modalLiveLink) {
      if (project.live) {
        modalLiveLink.href = project.live;
        modalLiveLink.style.display = 'inline-flex';
      } else {
        modalLiveLink.style.display = 'none';
      }
    }

    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    cyberAudio.playClick();
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  const projectCards = document.querySelectorAll('.project-card');
  projectCards.forEach(card => {
    const projectId = card.getAttribute('data-project-id');
    
    card.addEventListener('click', (e) => {
      if (e.target.closest('.git-btn') || e.target.closest('.live-btn')) return;
      openProjectModal(projectId);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProjectModal(projectId);
      }
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProjectModal);
  if (modalDismissBtn) modalDismissBtn.addEventListener('click', closeProjectModal);

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        closeProjectModal();
      }
    });
  }


  // ==========================================================================
  // 5. AWS Cloud Captain Event Gallery Modal Logic
  // ==========================================================================
  const awsLeadershipCard = document.getElementById('aws-leadership-card');
  const awsGalleryBackdrop = document.getElementById('aws-gallery-modal-backdrop');
  const awsGalleryCloseBtn = document.getElementById('aws-gallery-close-btn');
  const awsGalleryDismissBtn = document.getElementById('aws-gallery-dismiss-btn');

  function openAwsGalleryModal() {
    if (!awsGalleryBackdrop) return;
    cyberAudio.playChime();
    awsGalleryBackdrop.classList.add('open');
    awsGalleryBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAwsGalleryModal() {
    if (!awsGalleryBackdrop) return;
    cyberAudio.playClick();
    awsGalleryBackdrop.classList.remove('open');
    awsGalleryBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (awsLeadershipCard) {
    awsLeadershipCard.addEventListener('click', openAwsGalleryModal);
    awsLeadershipCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openAwsGalleryModal();
      }
    });
  }

  if (awsGalleryCloseBtn) awsGalleryCloseBtn.addEventListener('click', closeAwsGalleryModal);
  if (awsGalleryDismissBtn) awsGalleryDismissBtn.addEventListener('click', closeAwsGalleryModal);

  if (awsGalleryBackdrop) {
    awsGalleryBackdrop.addEventListener('click', (e) => {
      if (e.target === awsGalleryBackdrop) {
        closeAwsGalleryModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalBackdrop && modalBackdrop.classList.contains('open')) closeProjectModal();
      if (awsGalleryBackdrop && awsGalleryBackdrop.classList.contains('open')) closeAwsGalleryModal();
    }
  });


  // ==========================================================================
  // 6. Tactile Click Haptics for Buttons & Navigation
  // ==========================================================================
  const buttons = document.querySelectorAll('.btn-primary, .btn-secondary, .nav-links a');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => cyberAudio.playClick());
  });


  // ==========================================================================
  // 7. Scroll Reveal Observer
  // ==========================================================================
  const revealElements = document.querySelectorAll('.reveal-el');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });


  // ==========================================================================
  // 8. Mobile Burger Navigation Menu
  // ==========================================================================
  const navToggle = document.getElementById('nav-toggle');
  const navPillContainer = document.getElementById('nav-pill-container');

  if (navToggle && navPillContainer) {
    navToggle.addEventListener('click', () => {
      cyberAudio.playClick();
      const isVisible = navPillContainer.classList.contains('mobile-visible');
      if (isVisible) {
        navPillContainer.classList.remove('mobile-visible');
        navToggle.innerHTML = '&#9776;';
      } else {
        navPillContainer.classList.add('mobile-visible');
        navToggle.innerHTML = '&times;';
      }
    });

    const links = navPillContainer.querySelectorAll('a');
    links.forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          navPillContainer.classList.remove('mobile-visible');
          navToggle.innerHTML = '&#9776;';
        }
      });
    });
  }


  // ==========================================================================
  // 9. Simpel Experience Collapsible Toggle
  // ==========================================================================
  const simpelToggleBtn = document.getElementById('simpel-toggle-btn');
  const simpelMoreContent = document.getElementById('simpel-more-content');

  if (simpelToggleBtn && simpelMoreContent) {
    simpelToggleBtn.addEventListener('click', () => {
      cyberAudio.playClick();
      const isExpanded = simpelMoreContent.classList.toggle('expanded');
      simpelToggleBtn.classList.toggle('expanded', isExpanded);
      simpelToggleBtn.setAttribute('aria-expanded', isExpanded);
      simpelToggleBtn.setAttribute('title', isExpanded ? 'Show less' : 'View more details');
    });
  }

});
