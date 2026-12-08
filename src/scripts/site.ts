import { animate } from 'motion';
import { SOFT_EASE, prefersReducedMotion } from './motion';

const boundMenus = new WeakSet<Element>();
const pageCleanups: Array<() => void> = [];

function addCleanup(fn: () => void) {
  pageCleanups.push(fn);
}

function syncThemeIcons() {
  // Icon visibility is driven by CSS (`html[data-theme]`), so no JS toggling
  // is needed here — just keep the button's label in sync for screen readers.
  const button = document.getElementById('theme-toggle');
  if (!button) return;
  const isDark = document.documentElement.dataset.theme === 'dark';
  button.setAttribute('aria-label', isDark ? '切换浅色模式' : '切换深色模式');
}

export function initThemeToggle() {
  syncThemeIcons();

  const button = document.getElementById('theme-toggle');
  if (!button || button.dataset.bound === 'true') return;
  button.dataset.bound = 'true';

  button.addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.dataset.theme === 'dark';
    html.dataset.theme = isDark ? 'light' : 'dark';
    localStorage.setItem('theme', isDark ? 'light' : 'dark');
    syncThemeIcons();
  });
}

export function initMobileMenu() {
  const btn = document.getElementById('menu-btn');
  const menu = document.getElementById('mobile-menu');
  const chevron = document.getElementById('menu-chevron');
  if (!btn || !menu || boundMenus.has(btn)) return;
  boundMenus.add(btn);

  const reduce = prefersReducedMotion();
  let open = false;
  let running: ReturnType<typeof animate> | null = null;

  if (!reduce) {
    menu.style.height = '0px';
    menu.style.opacity = '0';
  }

  btn.addEventListener('click', () => {
    open = !open;
    menu.dataset.open = open ? 'true' : 'false';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    chevron?.classList.toggle('rotate-180', open);

    if (reduce) return;

    running?.stop();
    running = animate(
      menu,
      { height: open ? 'auto' : 0, opacity: open ? 1 : 0 },
      { duration: open ? 0.34 : 0.24, ease: SOFT_EASE },
    );
  });
}

function closeMobileMenu() {
  const btn = document.getElementById('menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu || menu.dataset.open !== 'true') return;
  btn.setAttribute('aria-expanded', 'false');
  menu.dataset.open = 'false';
  document.getElementById('menu-chevron')?.classList.remove('rotate-180');
  menu.style.height = '0px';
  menu.style.opacity = '0';
}

/**
 * Fixed reading-progress line + back-to-top control. Both are recreated on
 * every navigation because the body is replaced by ClientRouter.
 */
export function initScrollEffects() {
  const article = document.querySelector<HTMLElement>('.prose-shiro');

  let progress = document.getElementById('reading-progress');
  if (progress) progress.remove();
  if (article) {
    progress = document.createElement('div');
    progress.id = 'reading-progress';
    progress.className = 'reading-progress';
    progress.setAttribute('aria-hidden', 'true');
    progress.innerHTML = '<span class="reading-progress__bar"></span>';
    document.body.appendChild(progress);
  }

  let toTop = document.getElementById('back-to-top');
  if (toTop) toTop.remove();
  toTop = document.createElement('button');
  toTop.id = 'back-to-top';
  toTop.setAttribute('type', 'button');
  toTop.className = 'back-to-top';
  toTop.setAttribute('aria-label', '返回顶部');
  toTop.textContent = '↑';
  document.body.appendChild(toTop);

  const bar = progress?.querySelector<HTMLElement>('.reading-progress__bar');
  const reduce = prefersReducedMotion();

  const update = () => {
    const y = window.scrollY;

    if (article && bar) {
      const top = article.getBoundingClientRect().top + y;
      const scrollable = Math.max(article.offsetHeight - window.innerHeight * 0.55, 1);
      const ratio = Math.min(Math.max((y - top + window.innerHeight * 0.35) / scrollable, 0), 1);
      bar.style.transform = `scaleX(${ratio})`;
    }

    toTop?.classList.toggle('is-visible', y > 520);
  };

  const onScroll = () => update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  addCleanup(() => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  });

  update();
}

/**
 * Small, progressive enhancements for rendered Markdown. Everything degrades
 * gracefully: headings/anchors/tables/images stay usable without this script.
 */
export function initProseEnhancements() {
  const article = document.querySelector<HTMLElement>('.prose-shiro');
  if (!article || article.dataset.enhanced === 'true') return;
  article.dataset.enhanced = 'true';

  // Heading anchors: only on headings that already have a slug id.
  for (const heading of article.querySelectorAll<HTMLHeadingElement>('h2[id], h3[id]')) {
    const anchor = document.createElement('a');
    anchor.href = `#${heading.id}`;
    anchor.className = 'heading-anchor';
    anchor.textContent = '#';
    anchor.setAttribute('aria-label', `链接到：${heading.textContent ?? ''}`);
    heading.appendChild(anchor);
  }

  // Tables get a horizontal-scroll wrapper so wide tables never break the sheet.
  for (const table of article.querySelectorAll('table')) {
    if (table.parentElement?.classList.contains('table-wrap')) continue;
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    table.replaceWith(wrap);
    wrap.appendChild(table);
  }

  // Images with a Markdown title become figures with a visible caption.
  for (const img of article.querySelectorAll<HTMLImageElement>('img')) {
    const title = img.getAttribute('title');
    const parent = img.parentElement;
    if (title && parent?.tagName === 'P' && parent.childElementCount === 1) {
      const figure = document.createElement('figure');
      parent.replaceWith(figure);
      figure.appendChild(img);
      const caption = document.createElement('figcaption');
      caption.textContent = title;
      figure.appendChild(caption);
    }

    img.classList.add('prose-image');
    img.setAttribute('role', 'button');
    img.setAttribute('tabindex', '0');
    img.setAttribute('aria-label', `放大图片：${img.alt || '图片'}`);
  }

  // A single lightweight lightbox, recreated with each page body.
  let lightbox = document.getElementById('prose-lightbox');
  lightbox?.remove();
  lightbox = document.createElement('div');
  lightbox.id = 'prose-lightbox';
  lightbox.className = 'prose-lightbox';
  lightbox.hidden = true;
  lightbox.innerHTML =
    '<button class="prose-lightbox__close" type="button" aria-label="关闭图片预览">×</button><img alt="">';
  document.body.appendChild(lightbox);

  const box = lightbox;
  const boxImg = box.querySelector<HTMLImageElement>('img')!;
  let hideTimer: number | undefined;

  const close = () => {
    if (box.hidden) return;
    box.classList.remove('is-open');
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      box.hidden = true;
      boxImg.removeAttribute('src');
    }, prefersReducedMotion() ? 0 : 240);
  };

  const open = (img: HTMLImageElement) => {
    window.clearTimeout(hideTimer);
    boxImg.src = img.currentSrc || img.src;
    boxImg.alt = img.alt;
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add('is-open'));
  };

  const onClick = (event: MouseEvent) => {
    const img = (event.target as Element | null)?.closest<HTMLImageElement>('.prose-image');
    if (img) open(img);
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !box.hidden) {
      close();
      return;
    }
    const target = event.target as HTMLElement | null;
    if (
      (event.key === 'Enter' || event.key === ' ') &&
      target?.classList.contains('prose-image')
    ) {
      event.preventDefault();
      open(target as HTMLImageElement);
    }
  };

  const onBoxClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target === box || target.closest('.prose-lightbox__close')) close();
  };

  article.addEventListener('click', onClick);
  document.addEventListener('keydown', onKeydown);
  box.addEventListener('click', onBoxClick);

  addCleanup(() => {
    window.clearTimeout(hideTimer);
    article.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKeydown);
    box.removeEventListener('click', onBoxClick);
    box.remove();
  });
}

/** Highlight the active section in both the desktop sidebar and mobile drawer. */
export function initTocObserver() {
  const tocNavs = Array.from(document.querySelectorAll('[data-toc-nav]'));
  if (tocNavs.length === 0) return;

  const observers: IntersectionObserver[] = [];

  for (const tocNav of tocNavs) {
    const links = Array.from(tocNav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    if (links.length === 0) continue;

    const entries: Array<{ id: string; link: HTMLAnchorElement; heading: HTMLElement }> = [];
    for (const link of links) {
      const href = link.getAttribute('href');
      if (!href) continue;
      const id = decodeURIComponent(href.slice(1));
      const heading = document.getElementById(id);
      if (heading) entries.push({ id, link, heading });
    }
    if (entries.length === 0) continue;

    const setActive = (id: string) => {
      for (const entry of entries) {
        if (entry.id === id) {
          entry.link.setAttribute('aria-current', 'true');
        } else {
          entry.link.removeAttribute('aria-current');
        }
      }
    };

    const observer = new IntersectionObserver(
      (observerEntries) => {
        const visible = observerEntries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) setActive(visible[0].target.id);
      },
      { rootMargin: '-18% 0px -72% 0px', threshold: [0, 1] },
    );

    for (const entry of entries) observer.observe(entry.heading);
    observers.push(observer);
    setActive(entries[0].id);
  }

  addCleanup(() => {
    for (const observer of observers) observer.disconnect();
  });
}

/** Reset transient UI state before a page swap. */
export function destroyPageEffects() {
  while (pageCleanups.length > 0) pageCleanups.pop()?.();
  closeMobileMenu();
}
