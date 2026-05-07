// Blue Sky Theme - Full Page Animation JavaScript
(function() {
  'use strict';

  // Initialize when DOM is ready
  document.addEventListener('DOMContentLoaded', function() {
    initParticles();
    initScrollAnimations();
    initSmoothScroll();
    initParallax();
  });

  // Initialize Particles.js with blue sky theme
  function initParticles() {
    if (typeof particlesJS !== 'undefined') {
      particlesJS('particles-js', {
        particles: {
          number: { value: 60, density: { enable: true, value_area: 800 } },
          color: { value: '#ffffff' },
          shape: { type: 'circle' },
          opacity: { value: 0.5, random: true },
          size: { value: 3, random: true },
          line_linked: {
            enable: true,
            distance: 150,
            color: '#ffffff',
            opacity: 0.3,
            width: 1
          },
          move: {
            enable: true,
            speed: 1.5,
            direction: 'top',
            random: true,
            straight: false,
            out_mode: 'out',
            bounce: false
          }
        },
        interactivity: {
          detect_on: 'canvas',
          events: {
            onhover: { enable: true, mode: 'bubble' },
            onclick: { enable: true, mode: 'push' },
            resize: true
          },
          modes: {
            bubble: { distance: 200, size: 6, duration: 2, opacity: 0.8 },
            push: { particles_nb: 4 }
          }
        },
        retina_detect: true
      });
    }
  }

  // Scroll animations for sections
  function initScrollAnimations() {
    var elements = document.querySelectorAll('.animate-on-scroll');
    
    function checkVisibility() {
      var windowHeight = window.innerHeight;
      var triggerBottom = windowHeight * 0.85;

      elements.forEach(function(element) {
        var elementTop = element.getBoundingClientRect().top;
        
        if (elementTop < triggerBottom) {
          element.classList.add('visible');
        }
      });
    }

    // Check on scroll and initial load
    window.addEventListener('scroll', checkVisibility, { passive: true });
    checkVisibility();
  }

  // Smooth scrolling for navigation links
  function initSmoothScroll() {
    document.querySelectorAll('nav a[href^="#"]').forEach(function(anchor) {
      anchor.addEventListener('click', function(e) {
        e.preventDefault();
        var targetId = this.getAttribute('href');
        var targetElement = document.querySelector(targetId);

        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  }

  // Parallax effect for clouds
  function initParallax() {
    var clouds = document.querySelectorAll('.cloud');
    
    window.addEventListener('scroll', function() {
      var scrolled = window.pageYOffset;
      
      clouds.forEach(function(cloud, index) {
        var speed = 0.1 + (index * 0.05);
        cloud.style.transform = 'translateX(' + (scrolled * speed) + 'px)';
      });
    }, { passive: true });
  }
})();
