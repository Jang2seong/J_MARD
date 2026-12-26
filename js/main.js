if (
  (location.hostname === 'jang-mard.com' || location.hostname === 'www.jang-mard.com') &&
  (location.protocol !== 'https:' || location.hostname !== 'www.jang-mard.com')
) {
  location.replace(`https://www.jang-mard.com${location.pathname}${location.search}${location.hash}`);
}

const archiveButtons = document.querySelectorAll('.archive-submenu-link');
const interactionLabel = document.createElement('div');
const heroSection = document.getElementById('heroSection');
const heroTitle = document.getElementById('heroTitle');
const heroSubtitle = document.getElementById('heroSubtitle');
const projectStatement = document.getElementById('projectStatement');
const projectBackgroundVideo = document.getElementById('projectBackgroundVideo');
interactionLabel.className = 'interaction-label';
document.body.appendChild(interactionLabel);

const blockedKeyCombos = [
  'PrintScreen',
  'F12',
  'F9',
  'F10',
  'F11',
  'Meta+Shift+3',
  'Meta+Shift+4',
  'Ctrl+Shift+I',
  'Ctrl+Shift+J',
  'Ctrl+Shift+C',
  'Ctrl+Shift+K',
  'Ctrl+U',
  'Ctrl+S',
  'Ctrl+P',
  'Meta+S',
  'Meta+P',
  'Meta+Option+I'
];

function isCaptureBlockedKey(event) {
  const modifier = event.ctrlKey ? 'Ctrl' : event.metaKey ? 'Meta' : event.altKey ? 'Alt' : '';
  const shift = event.shiftKey ? '+Shift' : '';
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  if (event.key === 'PrintScreen' || event.key === 'F12') return true;
  if ((event.ctrlKey || event.metaKey) && ['s', 'c', 'x', 'p', 'u', 'i', 'j'].includes(key.toLowerCase())) return true;
  if (event.altKey && event.key === 'Tab') return true;

  if (modifier) {
    const combo = `${modifier}${shift}+${key}`;
    return blockedKeyCombos.includes(combo) || blockedKeyCombos.includes(`${modifier}${shift}`);
  }

  return false;
}

const heroMedia = document.getElementById('heroMedia');
const paintingImage = document.getElementById('paintingImage');
const paintingCaption = document.getElementById('paintingCaption');
const paintingPrev = document.getElementById('paintingPrev');
const paintingNext = document.getElementById('paintingNext');
const mainArea = document.querySelector('.main-area');
const menuToggle = document.getElementById('mobileMenuToggle');
const sidebar = document.getElementById('mobileSidebar');
const page = document.querySelector('.page');
const dividerLine = document.querySelector('.divider-line');
const projectsMenu = document.querySelector('.menu-item[data-target="projects"]');
const worksContextMenu = document.getElementById('worksContextMenu');
const projectSecondArtwork = document.querySelector('.project-second-artwork');
const imageBase = './images/optimized/';
const originalImageBase = './images/';
const paintingAvifSource = document.getElementById('paintingAvifSource');
const paintingWebpSource = document.getElementById('paintingWebpSource');
const paintingSlides = [
  {
    image: 'cloud',
    fallback: 'cloud.png',
    alt: 'Cumulus Cloud painting',
    caption: 'Cumulus Cloud'
  },
  {
    image: 'blossom',
    fallback: 'blossom.png',
    alt: 'Blossom painting',
    caption: 'Blossom'
  },
  {
    image: 'sea-weve',
    fallback: 'sea weve.png',
    alt: 'Sea Wave painting',
    caption: 'Sea Wave'
  }
];

function setSidebarOpen(isOpen) {
  if (!menuToggle || !sidebar || !page) return;
  page.classList.toggle('sidebar-open', isOpen);
  sidebar.classList.toggle('is-open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
}

if (menuToggle && sidebar) {
  const mobileViewport = window.matchMedia('(max-width: 700px)');
  setSidebarOpen(!mobileViewport.matches);
  mobileViewport.addEventListener('change', () => setSidebarOpen(!mobileViewport.matches));
  menuToggle.addEventListener('click', () => {
    setSidebarOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  mainArea?.addEventListener('click', () => setSidebarOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setSidebarOpen(false);
  });
}

if (projectsMenu) {
  projectsMenu.addEventListener('mouseenter', () => projectsMenu.classList.add('is-hovered'));
  projectsMenu.addEventListener('mouseleave', () => projectsMenu.classList.remove('is-hovered'));
}
const sectionOrder = ['home', 'archive', 'painting', 'media', 'about', 'projects', 'contact'];
let currentPaintingIndex = 0;
let selectedProjectTitle = '';
let worksPopupActive = false;
let scrollTimeout = null;

function updatePaintingSlide(index, animate = true) {
  if (!paintingSlides.length || !paintingImage) return;
  currentPaintingIndex = ((index % paintingSlides.length) + paintingSlides.length) % paintingSlides.length;
  const slide = paintingSlides[currentPaintingIndex];

  paintingImage.classList.remove('fade-in');
  paintingImage.onload = () => {
    requestAnimationFrame(() => {
      paintingImage.classList.add('fade-in');
    });
  };
  paintingImage.onerror = () => {
    paintingImage.classList.add('fade-in');
  };

  if (paintingAvifSource) {
    paintingAvifSource.srcset = `${imageBase}${slide.image}-desktop.avif 1680w, ${imageBase}${slide.image}-mobile.avif 840w`;
  }
  if (paintingWebpSource) {
    paintingWebpSource.srcset = `${imageBase}${slide.image}-desktop.webp 1680w, ${imageBase}${slide.image}-mobile.webp 840w`;
  }
  paintingImage.src = `${originalImageBase}${slide.fallback}`;
  paintingImage.alt = slide.alt;
  if (paintingCaption) {
    paintingCaption.textContent = slide.caption;
  }
}

if (paintingPrev) {
  paintingPrev.addEventListener('click', () => updatePaintingSlide(currentPaintingIndex - 1));
}

if (paintingNext) {
  paintingNext.addEventListener('click', () => updatePaintingSlide(currentPaintingIndex + 1));
}

updatePaintingSlide(currentPaintingIndex);

function scrollToSection(target) {
  setHeroSection(target);
  window.location.hash = target;
}

function handleDividerWheel(event) {
  if (!dividerLine) return;
  event.preventDefault();

  const delta = event.deltaY;
  if (Math.abs(delta) < 10) return;
  if (scrollTimeout) return;

  const currentHash = (window.location.hash || '#home').replace('#', '') || 'home';
  const currentIndex = sectionOrder.indexOf(currentHash);
  if (currentIndex === -1) return;

  let nextIndex = currentIndex;
  if (delta > 0) nextIndex = Math.min(currentIndex + 1, sectionOrder.length - 1);
  if (delta < 0) nextIndex = Math.max(currentIndex - 1, 0);
  if (nextIndex === currentIndex) return;

  scrollToSection(sectionOrder[nextIndex]);
  scrollTimeout = setTimeout(() => { scrollTimeout = null; }, 600);
}

if (dividerLine) {
  dividerLine.addEventListener('wheel', handleDividerWheel, { passive: false });
}

function setHeroSection(target) {
  const sectionMap = {
    home: { title: 'J_MARD', subtitle: '' },
    painting: { title: 'PAINTING', subtitle: '회화' },
    media: { title: 'MEDIA ART', subtitle: '미디어 아트 아카이브' },
    about: { title: 'PROFILE', subtitle: 'Jang seong Lee' },
    archive: { title: 'ARTIST STATEMENT', subtitle: '작품 아카이브' },
    projects: { title: 'PROJECTS', subtitle: '프로젝트' },
    contact: { title: 'CONTACT', subtitle: 'mail: ssyaaa3578@naver.com' }
  };

  document.querySelectorAll('.side-menu .menu-item[data-target]').forEach((item) => {
    const menuTarget = item.getAttribute('data-target');
    const isCurrent = menuTarget === target || (
      menuTarget === 'archive' && ['painting', 'media', 'projects'].includes(target)
    );
    if (isCurrent) {
      item.setAttribute('aria-current', 'page');
    } else {
      item.removeAttribute('aria-current');
    }

  });
  archiveButtons.forEach((button) => {
    if (button.getAttribute('data-target') === target) {
      button.setAttribute('aria-current', 'page');
    } else {
      button.removeAttribute('aria-current');
    }
  });

  const section = sectionMap[target] || sectionMap.home;
  const showsArtwork = target === 'painting';
  const showsFluidWorld = target === 'projects' && selectedProjectTitle === 'FLUID WORLD';
  const showsMutantSea = target === 'projects' && selectedProjectTitle === 'MUTANT SEA';
  const showsProjectOverview = target === 'projects' && !selectedProjectTitle;
  const showsWorksContent = showsProjectOverview && worksPopupActive;
  const showsProjectsTitleOnly = showsProjectOverview && !worksPopupActive;
  const showsProjectVideoBackground = showsFluidWorld;
  let title = section.title;
  if (showsWorksContent) {
    title = 'WORKS';
  } else if (showsMutantSea) {
    title = '心海';
  } else if (showsFluidWorld) {
    title = selectedProjectTitle;
  }
  setHeroTitle(title);
  if (heroSubtitle) {
    const subtitle = showsMutantSea ? 'THE OCEAN WITHIN' : section.subtitle;
    heroSubtitle.hidden = showsProjectsTitleOnly || showsFluidWorld;
    setHeroText(heroSubtitle, showsFluidWorld ? '' : subtitle);
  }
  if (heroSection) heroSection.classList.toggle('hero--section', target !== 'home');
  if (mainArea) {
    mainArea.classList.toggle('home-visible', target === 'home');
    mainArea.classList.toggle('profile-visible', target === 'about');
    mainArea.classList.toggle('artwork-visible', showsArtwork);
    mainArea.classList.toggle('contact-visible', target === 'contact');
    mainArea.classList.toggle('fluid-world-visible', showsFluidWorld);
    mainArea.classList.toggle('fluid-world-project-visible', showsFluidWorld);
    mainArea.classList.toggle('mutant-sea-visible', showsMutantSea);
    mainArea.classList.toggle('projects-visible', showsWorksContent);
    mainArea.classList.toggle('projects-title-only', showsProjectsTitleOnly);
    mainArea.classList.toggle('project-video-background-visible', showsProjectVideoBackground);
  }
  if (projectStatement) projectStatement.setAttribute('aria-hidden', String(!showsWorksContent));
  const mutantSeaGallery = document.querySelector('.mutant-sea-gallery');
  if (mutantSeaGallery) mutantSeaGallery.setAttribute('aria-hidden', String(!showsMutantSea));
  if (projectBackgroundVideo) {
    if (showsProjectVideoBackground) {
      const mediaSource = './video/2.mov';
      const posterSource = './video/2-mobile.webp';
      if (projectBackgroundVideo.poster !== new URL(posterSource, location.href).href) {
        projectBackgroundVideo.poster = posterSource;
      }
      if (!projectBackgroundVideo.currentSrc.endsWith(mediaSource)) {
        projectBackgroundVideo.src = mediaSource;
        projectBackgroundVideo.load();
      }
      projectBackgroundVideo.play().catch(() => {});
    } else {
      projectBackgroundVideo.pause();
      projectBackgroundVideo.removeAttribute('src');
      projectBackgroundVideo.removeAttribute('poster');
      projectBackgroundVideo.load();
    }
  }

  if (heroMedia) {
    heroMedia.classList.toggle('show', showsArtwork);
    heroMedia.setAttribute('aria-hidden', String(!showsArtwork));
  }

  const contactCard = document.getElementById('contactCard');
  const showContact = target === 'contact';
  if (contactCard) {
    contactCard.classList.toggle('show', showContact);
    contactCard.setAttribute('aria-hidden', String(!showContact));
  }
}

function showWorksContextMenu() {
  if (!worksContextMenu || !projectSecondArtwork) return;
  worksPopupActive = true;
  setHeroSection('projects');
  window.location.hash = 'projects';
  worksContextMenu.classList.add('show');
  worksContextMenu.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => {
    projectSecondArtwork.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function hideWorksContextMenu() {
  if (!worksContextMenu) return;
  worksContextMenu.classList.remove('show');
  worksContextMenu.setAttribute('aria-hidden', 'true');
}

function setHeroText(element, text) {
  if (element.getAttribute('aria-label') === text) return;

  const fragment = document.createDocumentFragment();

  Array.from(text).forEach((character, index) => {
    const span = document.createElement('span');
    span.className = 'text-char';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = character;
    fragment.appendChild(span);
  });

  element.setAttribute('aria-label', text);
  element.replaceChildren(fragment);
}

function setHeroTitle(title) {
  if (!heroTitle) return;
  setHeroText(heroTitle, title);
}

archiveButtons.forEach((button) => {
  button.addEventListener('click', (event) => {
    const target = button.getAttribute('data-target') || 'home';
    const label = button.getAttribute('data-label');

    event.preventDefault();
    event.stopPropagation();
    setHeroSection(target);
    if (target) {
      window.location.hash = target;
    }

    interactionLabel.textContent = `${label} 섹션으로 이동했습니다.`;
    interactionLabel.classList.add('show');
    setTimeout(() => {
      interactionLabel.classList.remove('show');
    }, 1400);
  });
});

document.querySelectorAll('a.menu-item, .menu-link, .top-nav a').forEach((item) => {
  item.addEventListener('click', (event) => {
    const target = item.getAttribute('data-target') || 'home';
    if (item.closest('.works-item')) {
      event.preventDefault();
      event.stopPropagation();
      showWorksContextMenu();
      return;
    }
    if (target === 'projects') {
      selectedProjectTitle = '';
      worksPopupActive = false;
    }
    setHeroSection(target);
    if (target) {
      event.preventDefault();
      const safeTarget = String(target).trim().toLowerCase();
      if (safeTarget === 'home' || ['about', 'archive', 'projects', 'contact'].includes(safeTarget)) {
        window.location.hash = safeTarget;
      }
    }
  });
});

worksContextMenu?.querySelectorAll('[data-action]').forEach((button) => {
  button.addEventListener('click', async () => {
    const action = button.dataset.action;
    if (action === 'back') {
      history.back();
    } else if (action === 'reload') {
      location.reload();
    } else if (action === 'bookmark') {
      try {
        await navigator.clipboard.writeText(location.href);
      } catch {
        interactionLabel.textContent = '링크를 복사할 수 없습니다.';
        interactionLabel.classList.add('show');
        setTimeout(() => interactionLabel.classList.remove('show'), 1400);
      }
    } else if (action === 'save' || action === 'print') {
      window.print();
    }
    hideWorksContextMenu();
  });
});

document.addEventListener('click', (event) => {
  if (!worksContextMenu?.classList.contains('show')) return;
  if (worksContextMenu.contains(event.target) || event.target.closest('.works-item')) return;
  hideWorksContextMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') hideWorksContextMenu();
});

document.querySelectorAll('.project-detail-item').forEach((projectItem) => {
  const selectProject = () => {
    const projectTitle = projectItem.dataset.projectTitle || '';
    selectedProjectTitle = projectTitle;
    worksPopupActive = false;
    setHeroSection('projects');
  };

  projectItem.addEventListener('click', selectProject);
});

const initialTarget = (window.location.hash || '#home').slice(1).trim().toLowerCase();
setHeroSection(sectionOrder.includes(initialTarget) ? initialTarget : 'home');

window.addEventListener('hashchange', () => {
  const target = (window.location.hash || '#home').slice(1).trim().toLowerCase();
  setHeroSection(sectionOrder.includes(target) ? target : 'home');
});

document.addEventListener('contextmenu', (event) => {
  if (event.target.closest('.hero-media') || event.target.closest('.painting-left') || event.target.closest('img') || event.target.closest('canvas')) {
    event.preventDefault();
  }
});

document.addEventListener('dragstart', (event) => {
  if (event.target.closest('.painting-left') || event.target.closest('img') || event.target.closest('canvas') || event.target.classList.contains('painting-image')) {
    event.preventDefault();
  }
});

document.addEventListener('selectstart', (event) => {
  if (event.target.closest('img, canvas, .painting-left, .hero-media')) {
    event.preventDefault();
  }
});

document.addEventListener('copy', (event) => {
  event.preventDefault();
});

document.addEventListener('cut', (event) => {
  event.preventDefault();
});

document.addEventListener('paste', (event) => {
  event.preventDefault();
});

document.addEventListener('keydown', (event) => {
  if (isCaptureBlockedKey(event)) {
    event.preventDefault();
    event.stopPropagation();
    return false;
  }

  if (event.key === 'F12' || event.key === 'PrintScreen') {
    event.preventDefault();
    event.stopPropagation();
  }
});

window.addEventListener('blur', () => {
  document.body.classList.add('capture-focus-lost');
});

window.addEventListener('focus', () => {
  document.body.classList.remove('capture-focus-lost');
});

if (navigator.mediaDevices && 'getDisplayMedia' in navigator.mediaDevices) {
  const originalGetDisplayMedia = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getDisplayMedia = function() {
    return Promise.reject(new DOMException('Screen capture is disabled on this page.', 'NotAllowedError'));
  };
  navigator.mediaDevices.getDisplayMedia = Object.defineProperty(navigator.mediaDevices, 'getDisplayMedia', {
    configurable: true,
    writable: true,
    value: function() {
      return Promise.reject(new DOMException('Screen capture is disabled on this page.', 'NotAllowedError'));
    }
  });
}
