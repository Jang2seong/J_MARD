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
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const mobileSidebar = document.getElementById('mobileSidebar');
const page = document.querySelector('.page');
const dividerLine = document.querySelector('.divider-line');
const projectsMenu = document.querySelector('a.menu-item[data-target="projects"]');
const imageBase = './images/';
const paintingSlides = [
  {
    image: 'cloud.png',
    alt: '뭉게구름 회화 작품',
    caption: '뭉게구름 116.8x60.2 50P 캔버스에 아크릴'
  },
  {
    image: 'blossom.png',
    alt: '블로섬 회화 작품',
    caption: '블로섬 90x60 40P 캔버스에 아크릴'
  },
  {
    image: 'sea weve.png',
    alt: '바다 물결 회화 작품',
    caption: 'Sea Wave 116.8x60.2 50P 캔버스에 아크릴'
  }
];
const paintingPreloadImages = paintingSlides.map((slide) => {
  const img = new Image();
  img.src = `${imageBase}${slide.image}`;
  return img;
});

function setMobileMenuOpen(isOpen) {
  if (!mobileMenuToggle || !mobileSidebar || !page) return;
  page.classList.toggle('mobile-menu-open', isOpen);
  mobileSidebar.classList.toggle('is-open', isOpen);
  mobileMenuToggle.setAttribute('aria-expanded', String(isOpen));
  mobileMenuToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
}

if (mobileMenuToggle && mobileSidebar) {
  mobileMenuToggle.addEventListener('click', () => {
    setMobileMenuOpen(mobileMenuToggle.getAttribute('aria-expanded') !== 'true');
  });
  mainArea?.addEventListener('click', () => setMobileMenuOpen(false));
  mobileSidebar.addEventListener('click', (event) => {
    if (event.target.closest('a, button')) setMobileMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMobileMenuOpen(false);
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
    if (showsProjectVideoBackground) {
      const videoSource = showsFluidWorld ? './video/2.mov' : './video/4.mov';
      if (!projectBackgroundVideo.src.endsWith(videoSource)) {
        projectBackgroundVideo.src = videoSource;
        projectBackgroundVideo.load();
      }
      projectBackgroundVideo.play().catch((error) => console.error('Unable to play the project background video.', error));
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
  archiveTitle.textContent = title;
  archiveDescription.textContent = description;
  if (archiveMedia) archiveMedia.replaceChildren();
  archiveOverlay.classList.add('show');
  archiveOverlay.setAttribute('aria-hidden', 'false');
}

function showPaintingWindow() {
  showArchiveContent('PAINTING', '회화 작품');
  if (!archiveMedia) return;
  renderPaintingWindow();
}

function renderPaintingWindow() {
  if (!archiveMedia) return;
  const slide = paintingSlides[currentPaintingIndex];
  const frame = document.createElement('div');
  frame.className = 'archive-painting-frame';

  const image = document.createElement('img');
  image.src = `${imageBase}${slide.image}`;
  image.alt = slide.alt;

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'archive-media-prev';
  prev.setAttribute('aria-label', 'Previous artwork');
  prev.textContent = '‹';
  prev.addEventListener('click', () => {
    currentPaintingIndex = (currentPaintingIndex - 1 + paintingSlides.length) % paintingSlides.length;
    renderPaintingWindow();
  });

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'archive-media-next';
  next.setAttribute('aria-label', 'Next artwork');
  next.textContent = '›';
  next.addEventListener('click', () => {
    currentPaintingIndex = (currentPaintingIndex + 1) % paintingSlides.length;
    renderPaintingWindow();
  });

  const caption = document.createElement('p');
  caption.className = 'archive-media-caption';
  caption.textContent = slide.caption;

  frame.append(image, prev, next);
  archiveMedia.replaceChildren(frame, caption);
}

function showMediaWindow() {
  selectedProjectTitle = 'MUTANT SEA';
  setHeroSection('projects');
  showProjectWindow(selectedProjectTitle);
}

function showProjectWindow(title) {
  const isFluidWorld = title === 'FLUID WORLD';
  const isMutantSea = title === 'MUTANT SEA';
  showArchiveContent(
    title,
    isFluidWorld ? 'FLUID WORLD 프로젝트' : isMutantSea ? 'MUTANT SEA 프로젝트' : '프로젝트'
  );
  if (!archiveMedia || (!isFluidWorld && !isMutantSea)) return;

  const projectVideos = isFluidWorld
    ? [{ label: 'FLUID WORLD', src: './video/2.mov', autoplay: true }]
    : [
        { label: 'MEDIA ART', src: './video/1.mp4', autoplay: true },
        { label: 'MUTANT SEA', src: './video/4.mov', autoplay: false }
      ];

  projectVideos.forEach(({ label, src, autoplay }) => {
    const section = document.createElement('section');
    section.className = 'archive-project-section';
    const heading = document.createElement('h3');
    heading.textContent = label;
    const video = document.createElement('video');
    video.src = src;
    video.controls = true;
    video.autoplay = autoplay;
    video.muted = true;
    video.playsInline = true;
    section.append(heading, video);
    archiveMedia.append(section);
  });
}

function showProjectsWindow() {
  showArchiveContent('PROJECTS', '프로젝트를 선택하세요.');
  if (!archiveMedia) return;
  const list = document.createElement('div');
  list.className = 'project-window-list';
  ['FLUID WORLD', 'MUTANT SEA'].forEach((title) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'project-window-item';
    button.textContent = title;
    button.addEventListener('click', () => {
      selectedProjectTitle = title;
      setHeroSection('projects');
      showProjectWindow(title);
    });
    list.append(button);
  });
  archiveMedia.append(list);
}

function hideArchiveContent() {
  archiveOverlay.classList.remove('show');
  archiveOverlay.setAttribute('aria-hidden', 'true');
}

archiveButtons.forEach((button) => {
  button.addEventListener('click', (event) => {
    const target = button.getAttribute('data-target') || 'home';
    const label = button.getAttribute('data-label');
    const description = button.getAttribute('data-description') || `${label} 섹션으로 이동합니다.`;

    event.preventDefault();
    event.stopPropagation();
    setMobileMenuOpen(false);
    hideArchiveContent();
    setHeroSection(target);
    if (target === 'painting') showPaintingWindow();
    if (target === 'media') showMediaWindow();
    if (target) {
      window.location.hash = target === 'media' ? 'projects' : target;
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
    if (target === 'projects') showProjectsWindow();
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
    setMobileMenuOpen(false);
    const projectTitle = projectItem.dataset.projectTitle || '';
    selectedProjectTitle = projectTitle;
    setHeroSection('projects');
    setHeroTitle(projectTitle);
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
