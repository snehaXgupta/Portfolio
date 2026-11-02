/* ==========================================================================
   SUPER MARIO BROS RETRO 8-BIT CLIENT INTERACTIVITY & AUDIO SYNTHESIZER
   Sneha Gupta Portfolio
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 1. Web Audio API Retro 8-bit Sound Synthesizer (0ms Latency, 0 External Files)
  // ==========================================================================
  class RetroAudio {
    constructor() {
      this.ctx = null;
      // SFX enabled by default; respect user setting in localStorage
      this.enabled = localStorage.getItem('mario_sfx_enabled') !== 'false';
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
      localStorage.setItem('mario_sfx_enabled', this.enabled);
      if (this.enabled) {
        this.playCoin();
      }
      return this.enabled;
    }

    // Classic NES Super Mario Bros Coin Sound: B5 (987.77 Hz) -> E6 (1318.51 Hz)
    playCoin() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(987.77, now);
        osc.frequency.setValueAtTime(1318.51, now + 0.08);

        gain.gain.setValueAtTime(0.14, now);
        gain.gain.setValueAtTime(0.14, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.42);
      } catch (e) {
        // AudioContext silent fail
      }
    }

    // Classic Mario Jump: Upward pitch bend (140 Hz -> 580 Hz)
    playJump() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(580, now + 0.16);

        gain.gain.setValueAtTime(0.11, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.16);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
      } catch (e) {}
    }

    // Power-Up Arpeggio: Rapid ascending notes
    playPowerup() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const notes = [330, 392, 523, 587, 659, 784, 880, 1046];
        notes.forEach((freq, idx) => {
          const now = this.ctx.currentTime + idx * 0.05;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();

          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.08);
        });
      } catch (e) {}
    }

    // Pipe / Warp Enter: Descending tone
    playPipe() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.22);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.22);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      } catch (e) {}
    }

    // Block Thud / Bump
    playBump() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);

        gain.gain.setValueAtTime(0.16, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
      } catch (e) {}
    }
  }

  const marioAudio = new RetroAudio();

  // Audio Toggle Button in HUD
  const sfxToggleBtn = document.getElementById('sfx-toggle-btn');
  const sfxState = document.getElementById('sfx-state');
  const sfxIcon = document.getElementById('sfx-icon');

  function updateSfxButtonUI(enabled) {
    if (sfxState) sfxState.textContent = enabled ? 'ON' : 'OFF';
    if (sfxIcon) sfxIcon.textContent = enabled ? '🔊' : '🔇';
  }

  if (sfxToggleBtn) {
    updateSfxButtonUI(marioAudio.enabled);
    sfxToggleBtn.addEventListener('click', () => {
      const isEnabled = marioAudio.toggle();
      updateSfxButtonUI(isEnabled);
    });
  }


  // ==========================================================================
  // 2. Interactive Mystery & Brick Blocks (Hero Section)
  // ==========================================================================
  let currentScore = 84200;
  let currentCoins = 99;
  const hudScore = document.getElementById('hud-score');
  const hudCoins = document.getElementById('hud-coins');

  const interactiveBlocks = document.querySelectorAll('.mario-interactive-block');
  interactiveBlocks.forEach(block => {
    block.addEventListener('click', (e) => {
      // Trigger upward bump animation
      block.classList.remove('bump');
      void block.offsetWidth; // Force reflow
      block.classList.add('bump');

      const isQuestion = block.classList.contains('question');

      if (isQuestion) {
        // Spawn bouncing coin animation
        marioAudio.playCoin();

        const rect = block.getBoundingClientRect();
        const coin = document.createElement('div');
        coin.className = 'floating-coin-effect';
        coin.style.left = `${block.offsetLeft + 10}px`;
        coin.style.top = `${block.offsetTop - 10}px`;
        block.parentElement.appendChild(coin);

        // Floating score popup (+200)
        const scorePopup = document.createElement('div');
        scorePopup.className = 'floating-score-effect';
        scorePopup.textContent = '+200';
        scorePopup.style.left = `${block.offsetLeft + 8}px`;
        scorePopup.style.top = `${block.offsetTop - 15}px`;
        block.parentElement.appendChild(scorePopup);

        // Update score & coins
        currentScore += 200;
        currentCoins += 1;
        if (hudScore) hudScore.textContent = `SNEHA ${String(currentScore).padStart(6, '0')}`;
        if (hudCoins) hudCoins.innerHTML = `&times;${currentCoins}`;

        setTimeout(() => {
          coin.remove();
          scorePopup.remove();
        }, 800);
      } else {
        // Brick block bump
        marioAudio.playBump();
      }
    });
  });


  // ==========================================================================
  // 3. Dynamic HUD World Tracking (Scroll Spy)
  // ==========================================================================
  const hudWorld = document.getElementById('hud-world');
  const worldMap = {
    'home': '1-1',
    'about': '1-1',
    'experience': '1-2',
    'skills': '1-3',
    'projects': '1-4',
    'certifications': '1-5',
    'contact': '1-6'
  };

  const sections = document.querySelectorAll('section[id]');
  const worldObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        if (hudWorld && worldMap[id]) {
          hudWorld.textContent = worldMap[id];
        }
      }
    });
  }, {
    threshold: 0.35
  });

  sections.forEach(section => worldObserver.observe(section));


  // ==========================================================================
  // 4. Projects Data Store for Interactive Modal
  // ==========================================================================
  const projectsData = {
    'fraudlens': {
      title: 'FraudLens | Fake Review Detection System',
      category: 'AI & Natural Language Processing',
      icon: 'fa-solid fa-shield-halved',
      desc: 'An AI-powered fake review detection system engineered to detect fraudulent and deceitful e-commerce customer feedback. The system extracts text features, analyzes sentiment discrepancies, and applies machine learning classification algorithms to safeguard marketplace credibility.',
      stack: ['Python', 'NLP', 'Scikit-learn', 'NLTK', 'Flask', 'MySQL', 'BeautifulSoup', 'Chart.js'],
      highlights: [
        'Trained and evaluated supervised ML classification pipelines to distinguish authentic reviews from synthetic/spam patterns.',
        'Engineered custom NLP feature extractors incorporating TF-IDF, n-grams, sentiment polarity, and lexical diversity metrics.',
        'Integrated automated web scraping crawlers (BeautifulSoup) for live product review retrieval and evaluation.',
        'Built a clean Flask REST API backed by MySQL for persistent logging and verification telemetry.'
      ],
      github: 'https://github.com/snehaXgupta/FraudLens'
    },
    'manager-agent': {
      title: 'Manager Agent | AI Workforce & Analytics Suite',
      category: 'Full-Stack & LLM Analytics Integration',
      icon: 'fa-solid fa-robot',
      desc: 'A comprehensive workforce and operations management platform built with PHP Laravel and enhanced with local AI-driven analytics using Ollama and Meta\'s Llama 3.1 model. Facilitates automated task allocation, productivity analysis, and enterprise database synchronization.',
      stack: ['PHP', 'Laravel', 'MySQL', 'Oracle Database', 'PL/SQL', 'Ollama', 'Llama 3.1', 'Bootstrap', 'AJAX', 'jQuery'],
      highlights: [
        'Engineered an end-to-end Laravel application covering requirements analysis, relational schema design, and modular MVC architecture.',
        'Integrated local Ollama inference with Llama 3.1 for intelligent workforce reporting and automated summary generation.',
        'Migrated core application schema to Oracle Database and developed custom PL/SQL stored procedures and triggers for optimized reporting logic.',
        'Implemented responsive AJAX/jQuery UI components for real-time workload monitoring without page refreshes.',
        'Deployed live production instance on Render cloud platform for real-time access and testing.'
      ],
      github: 'https://github.com/snehaXgupta/manager-agent',
      live: 'https://manager-agent-gedj.onrender.com/'
    },
    'prahari': {
      title: 'Prahari | Secure Transit & Inventory Sentinel',
      category: 'Production Full-Stack Web Application',
      icon: 'fa-solid fa-map-location-dot',
      desc: 'A production-grade journey tracking and inventory management platform developed at Simpel Techlabs. Features robust Role-Based Access Control (RBAC), multi-role security checkpoints, and real-time SMS notification gateways for mission-critical operations.',
      stack: ['PHP', 'Laravel', 'MySQL', 'Leaflet JS', 'REST APIs', 'SMS Gateway', 'Bootstrap', 'RBAC Security'],
      highlights: [
        'Built and deployed end-to-end full-stack modules with secure authentication and granular role-based permissions.',
        'Integrated live transit telemetry, map visualization using Leaflet JS, and real-time coordinate logging.',
        'Connected transactional SMS notification gateways for instant delivery alerts and incident notifications.',
        'Optimized backend SQL queries and indexing, significantly reducing response latency under multi-tenant load.'
      ],
      github: 'https://github.com/snehaXgupta/prahari-01'
    },
    'anantadrive': {
      title: 'AnantaDrive | Web Hosting & Cloud Services Platform',
      category: 'Cloud Services & Payments Infrastructure',
      icon: 'fa-solid fa-cloud',
      desc: 'Contributed to AnantaDrive at Codevirus Security, developing responsive user experiences and cloud resource provisioning dashboards. Integrated automated checkout systems with Razorpay and streamlined API communication.',
      stack: ['React.js', 'Tailwind CSS', 'Node.js', 'Express.js', 'Razorpay API', 'RESTful Services', 'JavaScript'],
      highlights: [
        'Developed fluid, mobile-first frontend interfaces with React.js and Tailwind CSS for cloud hosting management.',
        'Integrated Razorpay payment gateway workflows for seamless recurring subscription checkouts.',
        'Improved data load times and frontend rendering speed by 18% through optimized API payloads and caching.',
        'Constructed reusable component hierarchies adhering to modern design tokens and UI accessibility standards.'
      ],
      github: null
    },
    'bookwise': {
      title: 'BookWise | Digital Catalog & Recommendation Portal',
      category: 'Web Application & Algorithms',
      icon: 'fa-solid fa-book-open',
      desc: 'A full-stack book discovery and personalized cataloging platform that helps readers track their reading velocity, rate volumes, and discover new literary works through custom recommendation logic.',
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
  // 5. Project Modal Interaction Logic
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

    marioAudio.playPowerup();

    // Populate Modal Content
    modalIcon.innerHTML = `<i class="${project.icon}"></i>`;
    modalCategory.textContent = project.category;
    modalTitle.textContent = project.title;
    modalDesc.textContent = project.desc;

    // Populate Tech Badges
    modalStack.innerHTML = '';
    project.stack.forEach(tech => {
      const tag = document.createElement('span');
      tag.className = 'modal-tag-pill';
      tag.textContent = tech;
      modalStack.appendChild(tag);
    });

    // Populate Highlights
    modalHighlights.innerHTML = '';
    project.highlights.forEach(highlight => {
      const li = document.createElement('li');
      li.textContent = highlight;
      modalHighlights.appendChild(li);
    });

    // Populate GitHub Link if available
    if (modalGithubLink) {
      if (project.github) {
        modalGithubLink.href = project.github;
        modalGithubLink.style.display = 'inline-flex';
      } else {
        modalGithubLink.style.display = 'none';
      }
    }

    // Populate Live Link if available
    if (modalLiveLink) {
      if (project.live) {
        modalLiveLink.href = project.live;
        modalLiveLink.style.display = 'inline-flex';
      } else {
        modalLiveLink.style.display = 'none';
      }
    }

    // Open Modal
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    marioAudio.playBump();
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Attach Click Handlers to All Project Cards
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
  // 6. AWS Cloud Captain Event Gallery Modal Logic
  // ==========================================================================
  const awsLeadershipCard = document.getElementById('aws-leadership-card');
  const awsGalleryBackdrop = document.getElementById('aws-gallery-modal-backdrop');
  const awsGalleryCloseBtn = document.getElementById('aws-gallery-close-btn');
  const awsGalleryDismissBtn = document.getElementById('aws-gallery-dismiss-btn');

  function openAwsGalleryModal() {
    if (!awsGalleryBackdrop) return;
    marioAudio.playPowerup();
    awsGalleryBackdrop.classList.add('open');
    awsGalleryBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAwsGalleryModal() {
    if (!awsGalleryBackdrop) return;
    marioAudio.playBump();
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

  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalBackdrop && modalBackdrop.classList.contains('open')) closeProjectModal();
      if (awsGalleryBackdrop && awsGalleryBackdrop.classList.contains('open')) closeAwsGalleryModal();
    }
  });


  // ==========================================================================
  // 7. General UI Sound Effects (Buttons, Links, Nav)
  // ==========================================================================
  const primaryButtons = document.querySelectorAll('.btn-primary');
  primaryButtons.forEach(btn => {
    btn.addEventListener('click', () => marioAudio.playJump());
  });

  const secondaryButtons = document.querySelectorAll('.btn-secondary');
  secondaryButtons.forEach(btn => {
    btn.addEventListener('click', () => marioAudio.playJump());
  });

  const navLinks = document.querySelectorAll('.nav-links a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => marioAudio.playCoin());
  });


  // ==========================================================================
  // 8. Scroll Reveal Effect (Intersection Observer)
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
  // 9. Mobile Burger Navigation Menu
  // ==========================================================================
  const navToggle = document.getElementById('nav-toggle');
  const navPillContainer = document.getElementById('nav-pill-container');

  if (navToggle && navPillContainer) {
    navToggle.addEventListener('click', () => {
      marioAudio.playBump();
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
  // 10. Simpel Experience Card Minimal Arrow Toggle
  // ==========================================================================
  const simpelToggleBtn = document.getElementById('simpel-toggle-btn');
  const simpelMoreContent = document.getElementById('simpel-more-content');

  if (simpelToggleBtn && simpelMoreContent) {
    simpelToggleBtn.addEventListener('click', () => {
      marioAudio.playCoin();
      const isExpanded = simpelMoreContent.classList.toggle('expanded');
      simpelToggleBtn.classList.toggle('expanded', isExpanded);
      simpelToggleBtn.setAttribute('aria-expanded', isExpanded);
      simpelToggleBtn.setAttribute('title', isExpanded ? 'Show less' : 'View more details');
    });
  }

});
