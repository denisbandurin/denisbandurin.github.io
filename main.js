// Main JavaScript - Improved with better practices and security

(function() {
  'use strict';

  // Initialize when DOM is ready
  document.addEventListener('DOMContentLoaded', function() {
    initNavigationEffects();
    initScrollAnimations();
    initSmoothScroll();
  });

  // Navigation hover effects
  function initNavigationEffects() {
    var links = document.querySelectorAll("nav li a");
    
    links.forEach(function(link) {
      link.addEventListener("mouseenter", function() {
        this.classList.add("blink");
      });
      
      link.addEventListener("mouseleave", function() {
        this.classList.remove("blink");
      });
    });
  }

  // Scroll animations for sections
  function initScrollAnimations() {
    var tags = document.querySelectorAll(".tag");
    
    function checkVisibility() {
      var pageTop = window.scrollY || document.documentElement.scrollTop;
      var windowHeight = window.innerHeight;
      
      tags.forEach(function(tag) {
        var tagTop = tag.getBoundingClientRect().top + pageTop;
        
        if (tagTop < pageTop + windowHeight) {
          tag.classList.add("visible");
        }
      });
    }
    
    // Check on scroll and initial load
    window.addEventListener('scroll', checkVisibility);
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
})();