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

const archiveOverlay = document.getElementById('archiveOverlay');
const archiveTitle = document.getElementById('archiveTitle');
const archiveDescription = document.getElementById('archiveDescription');
const archiveMedia = document.getElementById('archiveMedia');
const archiveClose = document.getElementById('archiveClose');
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
const projectsMenu = document.querySelector('a.menu-item[data-target="projects"]');
const imageBase = './images/';
const paintingSlides = [
  {
    image: 'cloud.png',
    alt: 'Cumulus Cloud painting',
    caption: 'Cumulus Cloud'
  },
  {
    image: 'blossom.png',
    alt: 'Blossom painting',
    caption: 'Blossom'
  },
  {
    image: 'sea weve.png',
    alt: 'Sea Wave painting',
    caption: 'Sea Wave'
  }
];
const paintingPreloadImages = paintingSlides.map((slide) => {
  const img = new Image();
  img.src = `${imageBase}${slide.image}`;
  return img;
});

function setSidebarOpen(isOpen) {
  if (!menuToggle || !sidebar || !page) return;
  if (!isOpen) hideArchiveContent();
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

  paintingImage.src = `${imageBase}${slide.image}`;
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
      menuTarget === 'archive' && ['painting', 'media'].includes(target)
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
  const showsProjectStatement = target === 'projects' && !selectedProjectTitle;
  const showsProjectVideoBackground = showsFluidWorld || showsMutantSea;
  setHeroTitle(section.title);
  if (heroSubtitle) setHeroText(heroSubtitle, section.subtitle);
  if (heroSection) heroSection.classList.toggle('hero--section', target !== 'home');
  if (mainArea) {
    mainArea.classList.toggle('home-visible', target === 'home');
    mainArea.classList.toggle('profile-visible', target === 'about');
    mainArea.classList.toggle('artwork-visible', showsArtwork);
    mainArea.classList.toggle('fluid-world-visible', showsFluidWorld);
    mainArea.classList.toggle('projects-visible', showsProjectStatement);
    mainArea.classList.toggle('project-video-background-visible', showsProjectVideoBackground);
  }
  if (projectStatement) projectStatement.setAttribute('aria-hidden', String(!showsProjectStatement));
  if (projectBackgroundVideo) {
    projectBackgroundVideo.muted = true;
    projectBackgroundVideo.loop = true;
    projectBackgroundVideo.playsInline = true;
    projectBackgroundVideo.setAttribute('playsinline', '');
    projectBackgroundVideo.setAttribute('webkit-playsinline', '');
    if (showsProjectVideoBackground) {
      const videoSource = showsFluidWorld ? './video/2-mobile.mp4' : './video/4-mobile.mp4';
      if (!projectBackgroundVideo.currentSrc.endsWith(videoSource)) {
        projectBackgroundVideo.src = videoSource;
        projectBackgroundVideo.load();
      }
      if (!archiveOverlay.classList.contains('show')) {
        projectBackgroundVideo.play().catch((error) => {
          if (error.name !== 'AbortError') {
            console.error('Unable to play the project background video.', error);
          }
        });
      }
    } else {
      projectBackgroundVideo.pause();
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

function showArchiveContent(title, description) {
  archiveOverlay.classList.remove('project-window');
  mainArea?.classList.add('archive-window-open');
  projectBackgroundVideo?.pause();
  archiveTitle.textContent = title;
  archiveDescription.textContent = description;
  if (archiveMedia) archiveMedia.replaceChildren();
  archiveOverlay.classList.add('show');
  archiveOverlay.setAttribute('aria-hidden', 'false');
}

function showMediaWindow() {
  showArchiveContent('MEDIA ART', '미디어 아트 아카이브');
  archiveOverlay.classList.add('project-window');
  if (!archiveMedia) return;

  const section = document.createElement('section');
  section.className = 'archive-project-section';
  const video = document.createElement('video');
  video.src = './video/1.mp4';
  video.controls = true;
  video.autoplay = true;
  video.muted = true;
  video.playsInline = true;
  section.append(video);
  archiveMedia.append(section);
}

function showProjectWindow(title) {
  const isFluidWorld = title === 'FLUID WORLD';
  const isMutantSea = title === 'MUTANT SEA';
  showArchiveContent(
    isMutantSea ? '心海' : title,
    isFluidWorld ? 'FLUID WORLD 프로젝트' : isMutantSea ? '心海' : '프로젝트'
  );
  archiveOverlay.classList.add('project-window');
  if (!archiveMedia || (!isFluidWorld && !isMutantSea)) return;

  const projectVideos = isFluidWorld
    ? [{ label: '', src: './video/2-mobile.mp4', autoplay: true }]
    : [{ label: '心海', src: './video/4-mobile.mp4', autoplay: false }];

  projectVideos.forEach(({ label, src, autoplay }) => {
    const section = document.createElement('section');
    section.className = 'archive-project-section';
    const video = document.createElement('video');
    video.src = src;
    video.controls = true;
    video.autoplay = autoplay;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.preload = 'auto';
    if (label) {
      const heading = document.createElement('h3');
      heading.textContent = label;
      section.append(heading);
    }
    section.append(video);
    archiveMedia.append(section);
    video.load();
  });
}

function hideArchiveContent() {
  archiveOverlay.classList.remove('show');
  archiveOverlay.classList.remove('project-window');
  mainArea?.classList.remove('archive-window-open');
  archiveOverlay.setAttribute('aria-hidden', 'true');
  archiveMedia?.querySelectorAll('video').forEach((video) => video.pause());
  archiveMedia?.replaceChildren();
  if (window.location.hash === '#projects' && selectedProjectTitle) {
    const source = selectedProjectTitle === 'FLUID WORLD'
      ? './video/2-mobile.mp4'
      : './video/4-mobile.mp4';
    if (projectBackgroundVideo) {
      projectBackgroundVideo.muted = true;
      projectBackgroundVideo.loop = true;
      projectBackgroundVideo.playsInline = true;
      if (!projectBackgroundVideo.currentSrc.endsWith(source)) {
        projectBackgroundVideo.src = source;
        projectBackgroundVideo.load();
      }
      projectBackgroundVideo.play().catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('Unable to resume the project background video.', error);
        }
      });
    }
  }
}

archiveButtons.forEach((button) => {
  button.addEventListener('click', (event) => {
    const target = button.getAttribute('data-target') || 'home';
    const label = button.getAttribute('data-label');
    const description = button.getAttribute('data-description') || `${label} 섹션으로 이동합니다.`;

    event.preventDefault();
    event.stopPropagation();
    hideArchiveContent();
    setHeroSection(target);
    if (target === 'media') showMediaWindow();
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
    hideArchiveContent();
    if (target === 'projects') selectedProjectTitle = '';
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

document.querySelectorAll('.project-detail-item').forEach((projectItem) => {
  const selectProject = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const projectTitle = projectItem.dataset.projectTitle || '';
    selectedProjectTitle = projectTitle;
    setHeroSection('projects');
    setHeroTitle(projectTitle === 'MUTANT SEA' ? '心海' : projectTitle);
    showProjectWindow(projectTitle);
  };

  projectItem.addEventListener('click', selectProject);
  projectItem.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      selectProject(event);
    }
  });
});

if (archiveClose) {
  archiveClose.addEventListener('click', hideArchiveContent);
}
archiveOverlay.addEventListener('click', (event) => {
  if (event.target === archiveOverlay) {
    hideArchiveContent();
  }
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
