const roleIssuesLists = Array.from(document.querySelectorAll(".role-issues"));
roleIssuesLists.forEach((list) => {
  // Wrap the list if not already wrapped
  if (!list.parentElement?.classList.contains('role-issues-wrapper')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'role-issues-wrapper';
    list.parentNode.insertBefore(wrapper, list);
    wrapper.appendChild(list);
    
    // Create fade elements
    const fadeRight = document.createElement('div');
    fadeRight.className = 'role-issues-fade-right';
    wrapper.appendChild(fadeRight);
    
    const fadeLeft = document.createElement('div');
    fadeLeft.className = 'role-issues-fade-left';
    wrapper.appendChild(fadeLeft);
  }
  
  const wrapper = list.parentElement;
  const fadeRight = wrapper.querySelector('.role-issues-fade-right');
  const fadeLeft = wrapper.querySelector('.role-issues-fade-left');
  
  const updateFadeState = () => {
    if (!list || !fadeRight || !fadeLeft) return;
    const scrollLeft = list.scrollLeft;
    const scrollWidth = list.scrollWidth;
    const clientWidth = list.clientWidth;
    const nearEnd = scrollLeft + clientWidth >= scrollWidth - 5;
    const hasScrolled = scrollLeft > 5;
    const canScroll = scrollWidth > clientWidth;
    
    // Update right fade (show when not at end and can scroll)
    if (canScroll && !nearEnd) {
      fadeRight.classList.remove('hidden');
    } else {
      fadeRight.classList.add('hidden');
    }
    
    // Update left fade (show when scrolled)
    if (hasScrolled) {
      fadeLeft.classList.add('visible');
    } else {
      fadeLeft.classList.remove('visible');
    }
  };
  
  const handler = () => updateFadeState();
  list.addEventListener("scroll", handler, { passive: true });
  window.addEventListener("resize", handler);
  // Initial check after a small delay to ensure layout is complete
  setTimeout(() => updateFadeState(), 100);
  updateFadeState();
});

const setupAccordion = (accordion) => {
  const helpItems = Array.from(accordion.querySelectorAll(".role-help-item"));
  const helpImage = accordion.closest(".role-help")?.querySelector(".role-help-image");
  const setItemHeight = (item, shouldOpen) => {
    const content = item.querySelector("p");
    if (!content) return;
    
    if (shouldOpen) {
      // Add class first to enable content visibility for measurement
      item.classList.add("is-open");
      // Update icon immediately when class is added
      updateHelpIcons();
      // Temporarily remove max-height to get accurate measurement
      item.style.setProperty('--accordion-height', '');
      // Get the natural height
      const height = content.scrollHeight;
      // Set to 0 for animation start
      item.style.setProperty('--accordion-height', '0px');
      // Force reflow to ensure 0px is applied
      void content.offsetHeight;
      // Then animate to full height
      requestAnimationFrame(() => {
        item.style.setProperty('--accordion-height', `${height}px`);
      });
    } else {
      // Get current height for smooth collapse
      const height = content.scrollHeight || content.offsetHeight;
      if (height > 0) {
        item.style.setProperty('--accordion-height', `${height}px`);
        // Force reflow
        void content.offsetHeight;
      }
      // Then collapse
      requestAnimationFrame(() => {
        item.style.setProperty('--accordion-height', '0px');
        item.classList.remove("is-open");
        // Update icon immediately when class is removed
        updateHelpIcons();
      });
    }
  };
  const setHelpImage = (item) => {
    if (!helpImage || !item) return;
    const nextSrc = item.getAttribute("data-image");
    if (nextSrc) {
      helpImage.src = nextSrc;
    }
  };
  const updateHelpIcons = () => {
    helpItems.forEach((item) => {
      const icon = item.querySelector(".role-help-icon");
      if (!icon) return;
      icon.textContent = item.classList.contains("is-open") ? "–" : "+";
    });
  };
  if (!helpItems.length) return;
  helpItems.forEach((item) => {
    const trigger = item.querySelector(".role-help-trigger");
    const content = item.querySelector("p");
    if (!trigger || !content) return;
    
    // Clean up CSS custom property after transition completes (only for collapsed state)
    const handleTransitionEnd = (e) => {
      // Only handle max-height transitions and ensure it's for this specific content element
      if (e.propertyName === 'max-height' && e.target === content) {
        // Only clear custom property if it's collapsed (to allow natural height when open)
        const currentHeight = getComputedStyle(item).getPropertyValue('--accordion-height');
        if (!item.classList.contains("is-open") && parseFloat(currentHeight) === 0) {
          item.style.removeProperty('--accordion-height');
        }
      }
    };
    content.addEventListener('transitionend', handleTransitionEnd);
    
    trigger.addEventListener("click", () => {
      if (item.classList.contains("is-open")) {
        setItemHeight(item, false);
        return;
      }
      helpItems.forEach((other) => {
        if (other !== item) setItemHeight(other, false);
      });
      setItemHeight(item, true);
      setHelpImage(item);
    });
  });
  const initialItem =
    helpItems.find((item) => item.classList.contains("is-open")) || helpItems[0];
  if (initialItem) {
    setItemHeight(initialItem, true);
    setHelpImage(initialItem);
  }
  updateHelpIcons();
  window.addEventListener("resize", () => {
    helpItems.forEach((item) => {
      if (!item.classList.contains("is-open")) return;
    });
  });
};

document
  .querySelectorAll(".role-help-list")
  .forEach((accordion) => setupAccordion(accordion));

const roleTabs = Array.from(document.querySelectorAll(".roles-tab"));
const rolesTabsContainer = document.querySelector(".roles-tabs");
const roleTabScrollOffset = 80;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const updateIndicator = (activeTab) => {
  if (!rolesTabsContainer || !activeTab) return;
  const containerRect = rolesTabsContainer.getBoundingClientRect();
  const tabRect = activeTab.getBoundingClientRect();
  const left = tabRect.left - containerRect.left;
  const width = tabRect.width;
  
  // Set CSS custom properties instead of inline styles
  rolesTabsContainer.style.setProperty('--indicator-left', `${left}px`);
  rolesTabsContainer.style.setProperty('--indicator-width', `${width}px`);
  rolesTabsContainer.classList.add("has-active");
};

const smoothScrollTo = (target, duration = 1200, offset = 0) => {
  if (!target || prefersReducedMotion.matches) {
    if (target) {
      const targetY = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: targetY, behavior: 'instant' });
    }
    return;
  }
  if (duration <= 0) {
    const targetY = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: targetY, behavior: 'instant' });
    return;
  }
  const startY = window.scrollY;
  const targetY = target.getBoundingClientRect().top + window.scrollY - offset;
  const distance = targetY - startY;
  let startTime = null;
  const easeInOut = (t) => 0.5 * (1 - Math.cos(Math.PI * t));
  const step = (time) => {
    if (!startTime) startTime = time;
    const progress = Math.min((time - startTime) / duration, 1);
    window.scrollTo(0, startY + distance * easeInOut(progress));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
roleTabs.forEach((tab) => {
  tab.addEventListener("click", (event) => {
    event.preventDefault();
    roleTabs.forEach((item) => item.classList.remove("is-active"));
    tab.classList.add("is-active");
    const targetId = tab.getAttribute("href");
    if (targetId) {
      const target = document.querySelector(targetId);
      if (target) {
        const targetY = target.getBoundingClientRect().top + window.scrollY - roleTabScrollOffset;
        window.scrollTo(0, targetY);
        updateIndicator(tab);
      } else {
        updateIndicator(tab);
      }
    } else {
      updateIndicator(tab);
    }
  });
});

const roleTabTargets = roleTabs
  .map((tab) => {
    const targetId = tab.getAttribute("href");
    const target = targetId ? document.querySelector(targetId) : null;
    return target ? { tab, target } : null;
  })
  .filter(Boolean);

const updateActiveRoleTab = () => {
  if (!roleTabTargets.length) return;
  const scrollPosition = window.scrollY + roleTabScrollOffset + 1;
  let activeTarget = roleTabTargets[0];
  roleTabTargets.forEach((item) => {
    const targetTop = item.target.getBoundingClientRect().top + window.scrollY;
    if (targetTop <= scrollPosition) {
      activeTarget = item;
    }
  });
  roleTabs.forEach((item) => item.classList.remove("is-active"));
  activeTarget.tab.classList.add("is-active");
  updateIndicator(activeTarget.tab);
};

let isRoleTabTicking = false;
const handleRoleTabScroll = () => {
  if (isRoleTabTicking) return;
  isRoleTabTicking = true;
  requestAnimationFrame(() => {
    updateActiveRoleTab();
    isRoleTabTicking = false;
  });
};

window.addEventListener("scroll", handleRoleTabScroll, { passive: true });
window.addEventListener("resize", () => {
  handleRoleTabScroll();
  const activeTab = roleTabs.find(tab => tab.classList.contains("is-active"));
  if (activeTab) {
    updateIndicator(activeTab);
  }
});
updateActiveRoleTab();
// Ensure indicator is set after initial render
requestAnimationFrame(() => {
  const activeTab = roleTabs.find(tab => tab.classList.contains("is-active"));
  if (activeTab && rolesTabsContainer) {
    updateIndicator(activeTab);
  }
});

const barcSlides = Array.from(document.querySelectorAll(".barc-slide"));
if (barcSlides.length) {
  let barcIndex = 0;
  let barcTimer = null;
  const setBarcSlide = (index) => {
    barcSlides.forEach((slide) => slide.classList.remove("is-active"));
    const nextSlide = barcSlides[index];
    if (nextSlide) {
      nextSlide.classList.add("is-active");
      const ticks = Array.from(nextSlide.querySelectorAll(".barc-tick"));
      ticks.forEach((tick, tickIndex) => {
        tick.classList.toggle("is-active", tickIndex === index);
        if (tickIndex === index) {
          void tick.offsetWidth;
        }
      });
    }
  };
  const startBarcTimer = () => {
    barcTimer = setInterval(() => {
      barcIndex = (barcIndex + 1) % barcSlides.length;
      setBarcSlide(barcIndex);
    }, 5000);
  };
  const resetBarcTimer = () => {
    if (barcTimer) clearInterval(barcTimer);
    startBarcTimer();
  };
  barcSlides.forEach((slide, index) => {
    const ticks = Array.from(slide.querySelectorAll(".barc-tick"));
    ticks.forEach((tick, tickIndex) => {
      tick.addEventListener("click", () => {
        barcIndex = tickIndex;
        setBarcSlide(barcIndex);
        resetBarcTimer();
      });
    });
  });
  setBarcSlide(barcIndex);
  startBarcTimer();
}
