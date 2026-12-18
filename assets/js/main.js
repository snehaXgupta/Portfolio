document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Projects Data Store for Interactive Modal
  const projectsData = {
    'lunarlander-rl': {
      title: 'LunarLander-RL | Reward Shaping & Robustness Testing',
      category: 'Reinforcement Learning & AI Safety',
      icon: 'fa-solid fa-rocket',
      desc: 'A PPO reinforcement learning research and engineering project trained on Gymnasium LunarLander-v3 (Box2D + Stable-Baselines3) investigating how reward design causes reward hacking, how potential-based reward shaping restores landing performance, and how trained policies degrade under sensor faults.',
      stack: ['Python', 'PyTorch', 'Stable-Baselines3', 'Gymnasium (Box2D)', 'Gradio', 'Matplotlib', 'TensorBoard', 'GitHub Actions'],
      highlights: [
        'Demonstrated reward hacking across 3 seeds × 100 episodes: adding +1/frame for hovering upright cut landing success from 99% to 3% as agents hovered until the 1000-frame time limit.',
        'Engineered potential-based reward shaping (10 × (γ·φ(s\') - φ(s)) - 0.05) that restored 98% landing success and landed ~16% faster (274 vs 326 mean frames).',
        'Built an adversarial sensor-fault evaluation suite (Gaussian noise, height offset, frozen vertical velocity), uncovering 0% success across all 6 policies when vertical speed observation freezes.',
        'Deployed an interactive Gradio demo on Hugging Face Spaces and automated Pytest and pip-audit checks in GitHub Actions CI.'
      ],
      github: 'https://github.com/snehaXgupta/lunarlander-rl',
      live: 'https://huggingface.co/spaces/SnehawithWifi/lunarlander-rl-demo'
    },
    'fraudlens': {
      title: 'FraudLens (AuthentiX) | AI Fake Review Detection',
      category: 'AI & Natural Language Processing',
      icon: 'fa-solid fa-shield-halved',
      desc: 'An AI-powered fake review verification and analytics platform built with Flask, Scikit-learn, and NLTK to detect fraudulent, synthetic, and biased e-commerce reviews across multiple input channels with interactive Chart.js telemetry.',
      stack: ['Python', 'Flask', 'Gunicorn', 'Scikit-learn', 'TF-IDF', 'NLTK', 'BeautifulSoup4', 'Selenium', 'Chart.js'],
      highlights: [
        'Trained a Logistic Regression classification pipeline with TF-IDF vectorization and NLTK stopword/regex preprocessing for high-speed review authenticity scoring.',
        'Built 4 scanning modes: Manual Text Scanner, live Product URL Crawler (Amazon, Flipkart, eBay via BeautifulSoup/Selenium), Web Speech API Voice Scanner, and parallel Bulk CSV Batch Scanner with downloadable annotated reports.',
        'Designed a glassmorphic analytics dashboard with Chart.js visualizations, verification logs, and an interactive help chatbot.',
        'Configured for production deployment on Render using Gunicorn and Procfile.'
      ],
      github: 'https://github.com/snehaXgupta/FraudLens'
    },
    'infrax': {
      title: 'InfraX | Multi-Cloud Server Management Control Plane',
      category: 'Cloud Infrastructure & Real-Time Telemetry',
      icon: 'fa-solid fa-server',
      desc: 'A full-stack multi-cloud infrastructure control plane and fleet monitoring platform (InfraCloud) featuring a lightweight host telemetry agent, Prometheus metric ingestion, browser-based SSH terminal, RBAC, automated resize workflows, and cost/replication tracking.',
      stack: ['React 19', 'Vite', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'Prometheus', 'WebSockets', 'xterm.js', 'Docker', 'Caddy'],
      highlights: [
        'Built a custom host agent (infra-agent.js) streaming CPU, memory, disk, uptime, and database replication lag heartbeats, executing only signature-verified catalog operation jobs.',
        'Integrated live browser SSH access via xterm.js, ssh2, and WebSockets alongside Recharts telemetry dashboards and Prometheus remote-write queries.',
        'Implemented granular Role-Based Access Control (Platform Admin, DevOps / Infrastructure, Client Admin), encrypted secret storage, audit logging, and threshold alert sweepers.',
        'Containerized the full control plane stack (App, MongoDB, Prometheus, Caddy reverse proxy) with Docker Compose and automated verification scripts for RBAC, metrics, and resizing.'
      ],
      github: 'https://github.com/snehaXgupta/InfraCloud'
    }
  };

  // 2. Project Modal Interaction Logic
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
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }

  function closeProjectModal() {
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Attach Click Handlers to All Project Cards
  const projectCards = document.querySelectorAll('.project-card');
  projectCards.forEach(card => {
    const projectId = card.getAttribute('data-project-id');
    
    card.addEventListener('click', (e) => {
      // If user clicked directly on git or live link buttons, let the link open normally
      if (e.target.closest('.git-btn') || e.target.closest('.live-btn')) return;
      openProjectModal(projectId);
    });

    // Keyboard Accessibility (Enter or Space to open)
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProjectModal(projectId);
      }
    });
  });

  // Close handlers
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProjectModal);
  if (modalDismissBtn) modalDismissBtn.addEventListener('click', closeProjectModal);

  // Close on backdrop click (outside container)
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        closeProjectModal();
      }
    });
  }

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalBackdrop && modalBackdrop.classList.contains('open')) closeProjectModal();
      if (awsGalleryBackdrop && awsGalleryBackdrop.classList.contains('open')) closeAwsGalleryModal();
    }
  });

  // 3. AWS Cloud Captain Event Gallery Modal Logic
  const awsLeadershipCard = document.getElementById('aws-leadership-card');
  const awsGalleryBackdrop = document.getElementById('aws-gallery-modal-backdrop');
  const awsGalleryCloseBtn = document.getElementById('aws-gallery-close-btn');
  const awsGalleryDismissBtn = document.getElementById('aws-gallery-dismiss-btn');

  function openAwsGalleryModal() {
    if (!awsGalleryBackdrop) return;
    awsGalleryBackdrop.classList.add('open');
    awsGalleryBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAwsGalleryModal() {
    if (!awsGalleryBackdrop) return;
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

  // 4. Scroll Reveal Effect (Intersection Observer)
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


  // 5. Mobile Burger Navigation Menu
  const navToggle = document.getElementById('nav-toggle');
  const navPillContainer = document.getElementById('nav-pill-container');

  if (navToggle && navPillContainer) {
    navToggle.addEventListener('click', () => {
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

  // 6. Simpel Experience Card Minimal Arrow Toggle
  const simpelToggleBtn = document.getElementById('simpel-toggle-btn');
  const simpelMoreContent = document.getElementById('simpel-more-content');

  if (simpelToggleBtn && simpelMoreContent) {
    simpelToggleBtn.addEventListener('click', () => {
      const isExpanded = simpelMoreContent.classList.toggle('expanded');
      simpelToggleBtn.classList.toggle('expanded', isExpanded);
      simpelToggleBtn.setAttribute('aria-expanded', isExpanded);
      simpelToggleBtn.setAttribute('title', isExpanded ? 'Show less' : 'View more details');
    });
  }

});
