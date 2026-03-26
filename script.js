// ===== SmileCare Dental Clinic - JavaScript =====
document.addEventListener('DOMContentLoaded', () => {

  // ===== STICKY HEADER =====
  const header = document.querySelector('.header');
  const handleScroll = () => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll);

  // ===== MOBILE NAV =====
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');

  mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close nav on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileToggle.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // ===== SMOOTH SCROLL =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const headerHeight = header.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  // ===== FADE-IN ON SCROLL (IntersectionObserver) =====
  const fadeElements = document.querySelectorAll('.fade-in');
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  fadeElements.forEach(el => fadeObserver.observe(el));

  // ===== BOOKING MODAL =====
  const modalOverlay = document.getElementById('bookingModal');
  const modalCloseBtn = modalOverlay.querySelector('.modal-close');

  const openModal = () => {
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-open-modal]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  modalCloseBtn.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // ===== BOOKING FORMS (both inline + modal) =====
  const handleFormSubmit = (form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formFields = form.querySelector('.form-grid');
      const successMsg = form.querySelector('.form-success');
      if (formFields && successMsg) {
        formFields.style.display = 'none';
        successMsg.classList.add('show');
      }

      // Reset after 5s
      setTimeout(() => {
        form.reset();
        if (formFields) formFields.style.display = '';
        if (successMsg) successMsg.classList.remove('show');
      }, 5000);
    });
  };

  document.querySelectorAll('.booking-form').forEach(handleFormSubmit);

  // ===== CHATBOT =====
  const chatbotBtn = document.getElementById('chatbotFab');
  const chatbotWindow = document.getElementById('chatbotWindow');
  const chatClose = chatbotWindow.querySelector('.chat-close');
  const chatBody = chatbotWindow.querySelector('.chatbot-body');

  let chatOpen = false;

  const chatResponses = {
    'I have a toothache': {
      message: "I'm sorry to hear that! 😟 A toothache can mean anything from a cavity to an infection. Our doctors can diagnose and relieve your pain quickly. We offer same-day emergency appointments!",
      followUp: ['Book an appointment', 'Call the clinic']
    },
    'I want whiter teeth': {
      message: "Great choice! ✨ Our professional teeth whitening treatments can brighten your smile by up to 8 shades in just one session. We use the latest Zoom whitening technology for safe, lasting results.",
      followUp: ['Book a consultation', 'View whitening packages']
    },
    'I need braces info': {
      message: "We offer multiple orthodontic options! 🦷\n\n• **Traditional Braces** — effective & affordable\n• **Clear Aligners (Invisalign)** — virtually invisible\n• **Ceramic Braces** — subtle & aesthetic\n\nDr. Priya Sharma (MDS Orthodontics) will recommend the best option for you.",
      followUp: ['Book a consultation', 'Call the clinic']
    },
    'Book an appointment': {
      message: "Perfect! You can book right now using our appointment form. I'll open it for you! 📅",
      action: 'openModal',
      followUp: []
    },
    'Book a consultation': {
      message: "Let me open our booking form for you! 📅",
      action: 'openModal',
      followUp: []
    },
    'Call the clinic': {
      message: "You can reach us at **+91 98765 43210** 📞\nWe're available Mon–Sat: 9 AM – 8 PM and Sunday: 10 AM – 2 PM.",
      followUp: ['Book an appointment']
    },
    'View whitening packages': {
      message: "🎉 **Whitening + Cleaning Combo: ₹2,999** — Our most popular package!\n\nIncludes professional teeth whitening, deep cleaning, and a post-treatment care kit. Scroll down to our Packages section for more details!",
      followUp: ['Book an appointment', 'Call the clinic']
    }
  };

  const addBotMessage = (text) => {
    const msg = document.createElement('div');
    msg.className = 'chat-message bot';
    msg.innerHTML = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    chatBody.appendChild(msg);
    chatBody.scrollTop = chatBody.scrollHeight;
  };

  const addUserMessage = (text) => {
    const msg = document.createElement('div');
    msg.className = 'chat-message user';
    msg.textContent = text;
    chatBody.appendChild(msg);
    chatBody.scrollTop = chatBody.scrollHeight;
  };

  const addOptions = (options) => {
    if (!options || options.length === 0) return;
    const container = document.createElement('div');
    container.className = 'chat-options';
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'chat-option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleChatOption(opt));
      container.appendChild(btn);
    });
    chatBody.appendChild(container);
    chatBody.scrollTop = chatBody.scrollHeight;
  };

  const handleChatOption = (option) => {
    // Remove previous options
    chatBody.querySelectorAll('.chat-options').forEach(el => el.remove());

    addUserMessage(option);

    const response = chatResponses[option];
    if (response) {
      setTimeout(() => {
        addBotMessage(response.message);
        if (response.action === 'openModal') {
          setTimeout(() => openModal(), 800);
        }
        setTimeout(() => addOptions(response.followUp), 400);
      }, 500);
    }
  };

  const initChat = () => {
    chatBody.innerHTML = '';
    addBotMessage("Hi! I'm SmileBot 🦷 — How can I help you today?");
    setTimeout(() => {
      addOptions([
        'I have a toothache',
        'I want whiter teeth',
        'I need braces info',
        'Book an appointment'
      ]);
    }, 400);
  };

  chatbotBtn.addEventListener('click', () => {
    chatOpen = !chatOpen;
    if (chatOpen) {
      chatbotWindow.classList.add('open');
      initChat();
    } else {
      chatbotWindow.classList.remove('open');
    }
  });

  chatClose.addEventListener('click', () => {
    chatOpen = false;
    chatbotWindow.classList.remove('open');
  });

  // ===== ACTIVE NAV HIGHLIGHT =====
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

  const highlightNav = () => {
    const scrollPos = window.scrollY + 120;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navItems.forEach(item => {
          item.style.color = '';
          if (item.getAttribute('href') === '#' + id) {
            item.style.color = 'var(--gold)';
          }
        });
      }
    });
  };

  window.addEventListener('scroll', highlightNav);
});
