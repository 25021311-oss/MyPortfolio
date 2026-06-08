document.addEventListener('DOMContentLoaded', () => {
  // --- TAB NAVIGATION SYSTEM ---
  const tabs = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');

  function setActiveTab(tabId) {
    // Determine which button and panel to activate
    let activeTabBtn = null;
    let targetPanelId = null;

    if (tabId === 'intro') {
      activeTabBtn = document.getElementById('tab-btn-intro');
      targetPanelId = 'panel-intro';
    } else if (tabId === 'direction') {
      activeTabBtn = document.getElementById('tab-btn-direction');
      targetPanelId = 'panel-direction';
    } else if (tabId === 'goals') {
      activeTabBtn = document.getElementById('tab-btn-goals');
      targetPanelId = 'panel-goals';
    }

    if (!activeTabBtn) return;

    // Remove active class from all tabs and panels
    tabs.forEach(tab => {
      tab.classList.remove('active');
      tab.setAttribute('aria-selected', 'false');
    });

    panels.forEach(panel => {
      panel.classList.remove('active');
    });

    // Add active class to selected tab and panel
    activeTabBtn.classList.add('active');
    activeTabBtn.setAttribute('aria-selected', 'true');
    
    const activePanel = document.getElementById(targetPanelId);
    if (activePanel) {
      activePanel.classList.add('active');
    }
  }

  // Add click listeners to tabs
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      let tabId = 'intro';
      if (tab.id === 'tab-btn-direction') tabId = 'direction';
      if (tab.id === 'tab-btn-goals') tabId = 'goals';
      setActiveTab(tabId);
    });
  });

  // --- CONNECT HEADER NAV TO HERO CONSOLE ---
  const navLinkAbout = document.getElementById('nav-link-about');
  const navLinkProjects = document.getElementById('nav-link-projects');
  const navLinkSummary = document.getElementById('nav-link-summary');

  if (navLinkAbout) {
    navLinkAbout.addEventListener('click', (e) => {
      e.preventDefault();
      setActiveTab('intro');
      scrollToCard();
    });
  }

  if (navLinkProjects) {
    navLinkProjects.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (navLinkSummary) {
    navLinkSummary.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('summary')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // --- CONNECT CALL-TO-ACTION BUTTONS ---
  const ctaDiscover = document.getElementById('cta-discover');
  if (ctaDiscover) {
    ctaDiscover.addEventListener('click', () => {
      const projectsSection = document.getElementById('projects');
      if (projectsSection) {
        projectsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // --- CONTACT INFO TOGGLE ---
  const ctaContact = document.getElementById('cta-contact');
  if (ctaContact) {
    ctaContact.addEventListener('click', () => {
      const info = document.getElementById('contact-info');
      if (info) {
        const isVisible = info.style.display !== 'none';
        info.style.display = isVisible ? 'none' : 'block';
      }
    });
  }

  function scrollToCard() {
    const consoleCard = document.getElementById('profile-console');
    if (consoleCard) {
      consoleCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Temporary high-intensity glow effect when jumped to
      consoleCard.style.borderColor = 'var(--accent-cyan)';
      setTimeout(() => {
        consoleCard.style.borderColor = '';
      }, 1000);
    }
  }

  // --- DYNAMIC GLASS CARD GLOW EFFECT ---
  const card = document.getElementById('profile-console');
  if (card) {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x position inside the card
      const y = e.clientY - rect.top;  // y position inside the card

      // Update custom properties on the card element
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  }

  // --- SCROLL-REVEAL ANIMATION (Intersection Observer) ---
  const revealElements = document.querySelectorAll('.reveal-up');

  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Once revealed, stop observing this element
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,       // Trigger when 15% of element is visible
        rootMargin: '0px 0px -60px 0px', // Slightly before element enters viewport
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // --- ACCORDION LOGIC FOR PROJECT CARDS ---
  const accordionBtns = document.querySelectorAll('.card-section-btn');
  accordionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      
      // Toggle the clicked button
      btn.setAttribute('aria-expanded', !isExpanded);
      
      // Find the corresponding body (which is the next sibling element)
      const body = btn.nextElementSibling;
      if (!isExpanded) {
        body.style.maxHeight = body.scrollHeight + "px";
        body.style.opacity = "1";
        body.style.paddingTop = "0.5rem";
      } else {
        body.style.maxHeight = "0";
        body.style.opacity = "0";
        body.style.paddingTop = "0";
      }
    });
  });

  // --- INDEXEDDB FOR PDF FILES ---
  let db;
  let activeUploadId = null;
  const dbName = "PortfolioDB";
  const storeName = "pdfFiles";

  const request = indexedDB.open(dbName, 1);
  
  request.onupgradeneeded = (event) => {
    db = event.target.result;
    if (!db.objectStoreNames.contains(storeName)) {
      db.createObjectStore(storeName);
    }
  };

  request.onsuccess = (event) => {
    db = event.target.result;
    updateAllDocButtons();
  };

  request.onerror = (event) => {
    console.error("IndexedDB error:", event.target.error);
  };

  function savePdfToDB(id, file, callback) {
    if (!db) return;
    const transaction = db.transaction([storeName], "readwrite");
    const store = transaction.objectStore(storeName);
    const putRequest = store.put(file, id);
    putRequest.onsuccess = () => {
      if (callback) callback();
    };
  }

  function getPdfFromDB(id, callback) {
    if (!db) return callback(null);
    const transaction = db.transaction([storeName], "readonly");
    const store = transaction.objectStore(storeName);
    const getRequest = store.get(id);
    getRequest.onsuccess = () => {
      callback(getRequest.result);
    };
  }

  function deletePdfFromDB(id, callback) {
    if (!db) return;
    const transaction = db.transaction([storeName], "readwrite");
    const store = transaction.objectStore(storeName);
    const deleteRequest = store.delete(id);
    deleteRequest.onsuccess = () => {
      if (callback) callback();
    };
  }

  const globalUpload = document.getElementById('global-pdf-upload');
  if (globalUpload) {
    globalUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file || !activeUploadId) return;
      
      savePdfToDB(activeUploadId, file, () => {
        updateAllDocButtons();
        // Reset input so the same file can be uploaded again if deleted
        globalUpload.value = '';
        activeUploadId = null;
      });
    });
  }

  const defaultPdfs = {
    'doc-bt1-b1': 'Dự án/Bài tập 1.pdf',
    'doc-bt2-b2': 'Dự án/Bai_tap_2.pdf',
    'doc-bt2-b3': 'Dự án/Bai_tap_3.pdf',
    'doc-bt3-b4': 'Dự án/Bai_Tap_4.pdf',
    'doc-bt2-b5': 'Dự án/Bai_tap_5.pdf',
    'doc-bt4-b6': 'Dự án/Bai_tap_6.pdf'
  };

  function updateAllDocButtons() {
    const docBtns = document.querySelectorAll('.card-doc-btn');
    docBtns.forEach(btn => {
      const id = btn.id;
      getPdfFromDB(id, (file) => {
        const textSpan = btn.querySelector('.doc-btn-text');
        const deleteBtn = btn.nextElementSibling;
        const hasDefault = defaultPdfs[id];
        
        if (file || hasDefault) {
          btn.classList.add('has-file');
          if (textSpan) textSpan.textContent = 'Mở Tài Liệu';
          if (file && deleteBtn && deleteBtn.classList.contains('card-doc-delete')) {
            deleteBtn.style.display = 'inline-flex';
          } else if (deleteBtn && deleteBtn.classList.contains('card-doc-delete')) {
            deleteBtn.style.display = 'none';
          }
        } else {
          btn.classList.remove('has-file');
          if (textSpan) textSpan.textContent = 'Xem Tài Liệu';
          if (deleteBtn && deleteBtn.classList.contains('card-doc-delete')) {
            deleteBtn.style.display = 'none';
          }
        }
      });
    });
  }

  // Handle doc button clicks
  document.querySelectorAll('.card-doc-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.id;
      
      getPdfFromDB(id, (file) => {
        if (file) {
          // File exists, open it
          const fileURL = URL.createObjectURL(file);
          window.open(fileURL, '_blank');
        } else if (defaultPdfs[id]) {
          // Fallback to local default file
          window.open(defaultPdfs[id], '_blank');
        } else {
          // No file, trigger upload
          activeUploadId = id;
          if (globalUpload) globalUpload.click();
        }
      });
    });
  });

  // Handle delete button clicks
  document.querySelectorAll('.card-doc-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('data-target');
      if (targetId) {
        deletePdfFromDB(targetId, () => {
          updateAllDocButtons();
        });
      }
    });
  });
});