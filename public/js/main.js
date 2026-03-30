// ==================== NAVIGATION ====================
const navbar = document.getElementById('navbar');
const mobileToggle = document.getElementById('mobile-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const backToTop = document.getElementById('back-to-top');

// Scroll handling
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const currentScroll = window.scrollY;
  
  // Navbar background
  if (currentScroll > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  
  // Back to top button
  if (currentScroll > 500) {
    backToTop.style.opacity = '1';
    backToTop.style.visibility = 'visible';
  } else {
    backToTop.style.opacity = '0';
    backToTop.style.visibility = 'hidden';
  }
  
  // Active nav link
  const sections = document.querySelectorAll('section[id]');
  sections.forEach(section => {
    const top = section.offsetTop - 100;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    
    if (link) {
      if (currentScroll >= top && currentScroll < top + height) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    }
  });
  
  lastScroll = currentScroll;
});

// Mobile menu toggle
if (mobileToggle) {
  mobileToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    const icon = mobileToggle.querySelector('i');
    icon.classList.toggle('fa-bars');
    icon.classList.toggle('fa-times');
  });
}

// Close mobile menu on link click
document.querySelectorAll('.mobile-nav-link').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
    const icon = mobileToggle.querySelector('i');
    icon.classList.add('fa-bars');
    icon.classList.remove('fa-times');
  });
});

// Back to top
if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ==================== SCROLL ANIMATIONS ====================
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      
      // Animate skill bars
      if (entry.target.classList.contains('skill-card')) {
        const bar = entry.target.querySelector('.skill-bar-fill');
        if (bar) {
          setTimeout(() => {
            bar.style.width = bar.dataset.width;
          }, 300);
        }
      }
    }
  });
}, observerOptions);

document.querySelectorAll('.animate-on-scroll').forEach(el => {
  observer.observe(el);
});

// ==================== SKILLS FILTER ====================
const skillFilters = document.querySelectorAll('.skill-filter');
const skillCards = document.querySelectorAll('.skill-card');

skillFilters.forEach(filter => {
  filter.addEventListener('click', () => {
    // Update active filter
    skillFilters.forEach(f => f.classList.remove('active'));
    filter.classList.add('active');
    
    const category = filter.dataset.category;
    
    skillCards.forEach(card => {
      if (category === 'all' || card.dataset.category === category) {
        card.classList.remove('hidden-skill');
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, 50);
      } else {
        card.classList.add('hidden-skill');
      }
    });
  });
});

// ==================== CONTACT FORM ====================
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('contact-submit');
    const statusDiv = document.getElementById('contact-status');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Sending...';
    submitBtn.disabled = true;
    
    try {
      const formData = {
        name: document.getElementById('contact-name').value,
        email: document.getElementById('contact-email').value,
        subject: document.getElementById('contact-subject').value,
        message: document.getElementById('contact-message').value
      };
      
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        statusDiv.className = 'mt-4 p-4 rounded-xl text-center bg-green-500/10 border border-green-500/20 text-green-400';
        statusDiv.textContent = '✅ Message sent successfully! I\'ll get back to you soon.';
        statusDiv.classList.remove('hidden');
        contactForm.reset();
      } else {
        throw new Error(data.error || 'Failed to send message');
      }
    } catch (err) {
      statusDiv.className = 'mt-4 p-4 rounded-xl text-center bg-red-500/10 border border-red-500/20 text-red-400';
      statusDiv.textContent = '❌ ' + err.message;
      statusDiv.classList.remove('hidden');
    } finally {
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
      setTimeout(() => statusDiv.classList.add('hidden'), 5000);
    }
  });
}

// ==================== SMOOTH SCROLL ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ==================== TYPED TEXT EFFECT (Hero) ====================
const heroTitle = document.querySelector('#hero h1 .text-gradient');
if (heroTitle) {
  const originalText = heroTitle.textContent;
  heroTitle.textContent = '';
  let charIndex = 0;
  
  function typeText() {
    if (charIndex < originalText.length) {
      heroTitle.textContent += originalText[charIndex];
      charIndex++;
      setTimeout(typeText, 80);
    }
  }
  
  setTimeout(typeText, 500);
}

// ==================== PARALLAX EFFECT ON ORBS ====================
document.addEventListener('mousemove', (e) => {
  const orbs = document.querySelectorAll('.orb');
  const x = e.clientX / window.innerWidth;
  const y = e.clientY / window.innerHeight;
  
  orbs.forEach((orb, index) => {
    const speed = (index + 1) * 20;
    const dx = (x - 0.5) * speed;
    const dy = (y - 0.5) * speed;
    orb.style.transform = `translate(${dx}px, ${dy}px)`;
  });
});
