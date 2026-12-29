const $ = (selector) => document.querySelector(selector);
const language = document.documentElement.lang;
const pt = language.toLowerCase() === 'pt-pt';
const copy = pt
  ? {
      direct:
        'Olá, equipa da Clickfy! Gostaria de conhecer os vossos serviços de marketing para o setor dos camiões.',
      careers: 'Olá, equipa da Clickfy! Gostaria de me candidatar a uma vaga. Como posso enviar o meu currículo?',
      greeting: 'Olá, equipa da Clickfy! Gostaria de saber mais sobre os vossos serviços de marketing.',
      segment: 'Setor de atividade',
      missing: 'Indique o seu nome, o nome da empresa e o setor de atividade.',
      unavailable: 'WhatsApp indisponível. Contacte a Clickfy pelo Instagram.',
      watch: 'Ver vídeo',
    }
  : {
      direct: 'Olá, equipe da Clickfy! Quero conhecer os serviços de marketing da agência.',
      careers: 'Olá, equipe da Clickfy! Quero me candidatar a uma vaga. Como posso enviar meu currículo?',
      greeting: 'Olá, equipe da Clickfy! Vim pelo site e quero conhecer os serviços de marketing de vocês.',
      segment: 'Segmento',
      missing: 'Preencha seu nome, o nome da empresa e o segmento.',
      unavailable: 'WhatsApp indisponível. Fale com a Clickfy pelo Instagram.',
      watch: 'Assistir ao vídeo',
    };

const fallbackConfig = {
  whatsapp: '5554981254077',
  instagram: 'https://www.instagram.com/clickfy.caminhoes/',
  founderInstagram: 'https://www.instagram.com/eusouarturr/',
};
let config = fallbackConfig;

// A escolha do visitante é independente das preferências opcionais.
function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function saveStorage(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // A página continua funcionando mesmo sem armazenamento local.
  }
}

const banner = $('#cookie-banner');
const settings = $('#cookie-settings');
const themeToggle = $('#theme-toggle');
let consent;
let editingPreferences = false;

function applyTheme(theme) {
  const dark = theme !== 'light';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.title = dark ? 'Ativar tema claro' : 'Ativar tema escuro';
    themeToggle.setAttribute('aria-label', themeToggle.title);
    const label = themeToggle.querySelector('.theme-label');
    if (label) label.textContent = dark ? 'Tema claro' : 'Tema escuro';
  }
  const color = $('meta[name="theme-color"]');
  if (color) color.content = dark ? '#101512' : '#fafaf8';
}

function savePreferences() {
  const allowed = consent === 'accepted';
  saveStorage('clickfy-theme', allowed ? document.documentElement.dataset.theme : null);
  saveStorage('clickfy-language', allowed ? language : null);
}

function updateBannerHeight() {
  document.body.style.setProperty('--cookie-height', (banner?.offsetHeight || 0) + 'px');
}
function showCookieBanner(show) {
  if (!banner) return;
  banner.hidden = !show;
  document.body.classList.toggle('cookies-open', show);
  settings?.setAttribute('aria-expanded', String(show));
  updateBannerHeight();
}
function chooseConsent(choice) {
  consent = choice;
  saveStorage('clickfy-consent', choice);
  savePreferences();
  showCookieBanner(false);
  if (editingPreferences) settings?.focus({ preventScroll: true });
  editingPreferences = false;
}
function restorePreferences() {
  consent = readStorage('clickfy-consent');
  applyTheme(consent === 'accepted' ? readStorage('clickfy-theme') : 'dark');
  savePreferences();
  showCookieBanner(consent !== 'accepted' && consent !== 'rejected');
}
restorePreferences();
if (banner && 'ResizeObserver' in window) new ResizeObserver(updateBannerHeight).observe(banner);
window.addEventListener('pageshow', (event) => {
  if (event.persisted) restorePreferences();
});
window.addEventListener('storage', (event) => {
  if (event.key === 'clickfy-consent' || event.key === null) restorePreferences();
  if (consent === 'accepted' && event.key === 'clickfy-theme') applyTheme(event.newValue);
});
themeToggle?.addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  if (consent === 'accepted') savePreferences();
});
$('#cookie-accept')?.addEventListener('click', () => chooseConsent('accepted'));
$('#cookie-reject')?.addEventListener('click', () => chooseConsent('rejected'));
settings?.addEventListener('click', () => {
  editingPreferences = true;
  showCookieBanner(true);
  $('#cookie-accept')?.focus({ preventScroll: true });
});

function safeUrl(value, allowLocal = false) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value, location.origin + '/');
    if (url.protocol !== 'https:' && !(allowLocal && url.origin === location.origin)) return null;
    return url.href;
  } catch {
    return null;
  }
}
function whatsappUrl(number, message) {
  const digits = String(number || '').replace(/\D/g, '');
  if (!/^\d{10,15}$/.test(digits)) throw new Error(copy.unavailable);
  return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message);
}

document.querySelectorAll('[data-close-dialog]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog')?.close());
});
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});
$('#video-dialog')?.addEventListener('close', () => $('#video-player')?.replaceChildren());
$('#privacy-open')?.addEventListener('click', () => $('#privacy-dialog')?.showModal());

const header = $('header.header');
function updateHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 32);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const menu = $('.menu-toggle');
const navigation = $('#navigation');
const languages = $('#language-menu');
function setMenu(open) {
  menu?.setAttribute('aria-expanded', String(open));
  navigation?.classList.toggle('is-open', open);
}
function closeLanguages() {
  if (languages?.open) languages.open = false;
}
function closeOutside(event) {
  if (!languages?.contains(event.target)) closeLanguages();
  if (!navigation?.contains(event.target) && !menu?.contains(event.target)) setMenu(false);
}

menu?.addEventListener('click', (event) => {
  closeLanguages();
  const open = menu.getAttribute('aria-expanded') !== 'true';
  setMenu(open);
  if (open && event.detail === 0) navigation?.querySelector('a')?.focus({ preventScroll: true });
});
navigation?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
languages?.addEventListener('toggle', () => {
  if (languages.open) setMenu(false);
});
languages?.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeLanguages();
});
document.addEventListener('click', closeOutside);
document.addEventListener('focusin', closeOutside);
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || $('dialog[open]')) return;
  if (languages?.open) {
    closeLanguages();
    languages.querySelector('summary')?.focus();
  } else if (menu?.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  } else if (editingPreferences && consent) {
    showCookieBanner(false);
    settings?.focus({ preventScroll: true });
    editingPreferences = false;
  }
});

// O idioma é determinado pela URL, inclusive para links compartilhados e acesso direto.
function updateLanguageLinks() {
  const id = location.hash.slice(1);
  const hash = document.getElementById(id)?.matches('section, main') ? location.hash : '';
  languages?.querySelectorAll('a[hreflang]').forEach((link) => {
    const path = link.getAttribute('href').split('#')[0];
    link.setAttribute('href', path + hash);
  });
}
updateLanguageLinks();
window.addEventListener('hashchange', updateLanguageLinks);

function createClient(client) {
  const target = safeUrl(client.url);
  const el = document.createElement(target ? 'a' : 'span');
  el.className = 'client-logo';
  el.classList.toggle('round-source', client.round === true);
  el.title = client.name;
  if (target) {
    el.href = target;
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
    el.setAttribute('aria-label', 'Conhecer ' + client.name);
  }
  if (/^#[a-fA-F0-9]{6}$/.test(client.background || '')) {
    const [r, g, b] = client.background
      .slice(1)
      .match(/.{2}/g)
      .map((hex) => parseInt(hex, 16));
    el.classList.toggle('dark-source', r * 0.2126 + g * 0.7152 + b * 0.0722 < 120);
  }
  const logo = safeUrl(client.logo, true);
  const name = document.createElement('span');
  name.className = 'logo-fallback';
  name.textContent = client.name;
  name.hidden = !!logo;
  if (logo) {
    const viewport = document.createElement('span');
    viewport.className = 'logo-viewport';
    let [x, y, w, h] = Array.isArray(client.logoView) ? client.logoView : [];
    if (
      ![x, y, w, h].every(Number.isFinite) ||
      x < 0 ||
      y < 0 ||
      w <= 0 ||
      h <= 0 ||
      x + w > 1.001 ||
      y + h > 1.001
    ) {
      [x, y, w, h] = [0, 0, 1, 1];
    }
    const aspect = Math.max(0.2, Math.min(8, ((Number(client.logoAspect) || 1) * w) / h));
    viewport.style.width = client.round ? '76px' : Math.min(132, 52 * aspect) + 'px';
    viewport.style.height = client.round ? '76px' : Math.min(52, 132 / aspect) + 'px';
    const image = document.createElement('img');
    image.alt = client.name;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.style.width = 100 / w + '%';
    image.style.height = 100 / h + '%';
    image.style.left = (-100 * x) / w + '%';
    image.style.top = (-100 * y) / h + '%';
    image.src = logo;
    viewport.append(image);
    el.append(viewport);
  }
  el.append(name);
  return el;
}

function renderClients(clients) {
  const marquee = $('.client-marquee');
  const group = $('#client-group');
  const track = $('#client-track');
  if (!marquee || !track || !group) return;
  if (!clients.length) {
    marquee.hidden = true;
    const fallback = $('#client-fallback');
    if (fallback) fallback.hidden = false;
    return;
  }
  track.addEventListener(
    'error',
    (event) => {
      const logo = event.target.closest('.client-logo');
      if (!logo) return;
      logo.querySelector('.logo-viewport')?.remove();
      logo.querySelector('.logo-fallback').hidden = false;
      logo.classList.add('logo-missing');
    },
    true,
  );
  group.replaceChildren(...clients.map(createClient));
  const clone = group.cloneNode(true);
  clone.removeAttribute('id');
  clone.setAttribute('aria-hidden', 'true');
  clone.setAttribute('inert', '');
  clone.querySelectorAll('img').forEach((img) => {
    img.alt = '';
  });
  track.replaceChildren(group, clone);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      track.style.animationPlayState = entry.isIntersecting ? '' : 'paused';
    });
    observer.observe(marquee);
  }
  track.style.animationDuration = Math.max(38, clients.length * 4.5) + 's';

  // O teclado percorre a faixa sem controles visíveis. Com menos movimento, a rolagem é nativa.
  marquee.tabIndex = 0;
  marquee.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const animation = track.getAnimations?.()[0];
    if (!animation) return;
    const duration = animation.effect.getTiming().duration;
    if (!Number.isFinite(duration) || !duration) return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const next = (Number(animation.currentTime) || 0) + (direction * duration) / clients.length;
    animation.currentTime = (next + duration) % duration;
  });
}

function videoSource(value) {
  const url = safeUrl(value, true);
  if (!url) return null;
  const parsed = new URL(url);
  if (/\.mp4$/i.test(parsed.pathname)) return { type: 'file', url };
  let id = null;
  if (parsed.hostname === 'youtu.be') id = parsed.pathname.slice(1);
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(parsed.hostname)) {
    id = parsed.searchParams.get('v') || parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)$/)?.[1];
  }
  if (id && /^[a-zA-Z0-9_-]{11}$/.test(id))
    return { type: 'youtube', url: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` };
  return null;
}

function renderVideos(videos) {
  const grid = $('#video-grid');
  if (!grid || !$('#videos') || !$('#video-player') || !$('#video-dialog')) return;
  grid.replaceChildren();
  for (const item of videos) {
    const source = videoSource(item?.url);
    if (!source) continue;
    const videoTitle = (pt && item.titlePT) || item.title;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'video-card';
    button.setAttribute('aria-label', copy.watch + ' ' + videoTitle);
    const cover = document.createElement('span');
    cover.className = 'video-cover';
    const poster = safeUrl(item.poster, true);
    if (poster) {
      const img = document.createElement('img');
      img.src = poster;
      img.alt = '';
      img.loading = 'lazy';
      cover.append(img);
    }
    const play = document.createElement('span');
    play.className = 'video-play';
    play.textContent = '▶';
    play.setAttribute('aria-hidden', 'true');
    cover.append(play);
    const title = document.createElement('strong');
    title.textContent = videoTitle;
    button.append(cover, title);
    button.addEventListener('click', () => {
      const player = document.createElement(source.type === 'file' ? 'video' : 'iframe');
      player.src = source.url;
      if (source.type === 'file') {
        player.controls = true;
        player.autoplay = true;
        player.playsInline = true;
      } else {
        player.title = videoTitle;
        player.allow = 'autoplay; fullscreen; picture-in-picture';
        player.allowFullscreen = true;
        player.referrerPolicy = 'strict-origin-when-cross-origin';
      }
      $('#video-player').replaceChildren(player);
      $('#video-dialog').showModal();
    });
    grid.append(button);
  }
  $('#videos').hidden = !grid.childElementCount;
}

const form = $('#contact-form');
form?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const error = $('#form-error');
  error.hidden = true;
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const company = String(data.get('company') || '').trim();
  const segment = String(data.get('segment') || '').trim();
  if (name.length < 2 || company.length < 2 || !segment) {
    error.textContent = copy.missing;
    error.hidden = false;
    return;
  }
  const message = [copy.greeting, '', 'Nome: ' + name, 'Empresa: ' + company, copy.segment + ': ' + segment].join(
    '\n',
  );
  try {
    $('#message-preview').textContent = message;
    $('#whatsapp-submit').href = whatsappUrl(config.whatsapp, message);
    $('#message-dialog').showModal();
  } catch (errorMessage) {
    error.textContent = errorMessage.message;
    error.hidden = false;
  }
});
if (form) form.hidden = false;

function updateContactLinks() {
  const instagram = safeUrl(config.instagram);
  if (instagram) document.querySelectorAll('[data-instagram]').forEach((a) => (a.href = instagram));
  const founder = safeUrl(config.founderInstagram);
  if (founder) document.querySelectorAll('[data-founder-instagram]').forEach((a) => (a.href = founder));
  document.querySelectorAll('[data-direct-whatsapp], [data-careers-whatsapp]').forEach((link) => {
    const message = link.hasAttribute('data-careers-whatsapp') ? copy.careers : link.dataset.message || copy.direct;
    link.href = whatsappUrl(config.whatsapp, message);
  });
}
async function init() {
  updateContactLinks();
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
  try {
    const embedded = $('#clickfy-content');
    const data = embedded ? JSON.parse(embedded.textContent) : await fetchConfig();
    config = { ...fallbackConfig, ...data };
    if (!/^\d{10,15}$/.test(String(config.whatsapp).replace(/\D/g, ''))) config.whatsapp = fallbackConfig.whatsapp;
  } catch {
    // Sem content.json, os links, o formulário e o conteúdo estático permanecem disponíveis.
  }
  updateContactLinks();
  const clients = Array.isArray(config.clients) ? config.clients : [];
  renderClients(clients.filter((c) => c && c.visible !== false && typeof c.name === 'string' && c.name.trim()));
  renderVideos(Array.isArray(config.videos) ? config.videos : []);
}

async function fetchConfig() {
  const response = await fetch('/content.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error('Conteúdo indisponível');
  return response.json();
}
init();
