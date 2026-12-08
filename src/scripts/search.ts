import { animate } from 'motion';
import { SOFT_EASE, prefersReducedMotion, revealBatch } from './motion';
import type { SearchIndexItem } from '../types/search';

let indexPromise: Promise<SearchIndexItem[]> | null = null;
let shortcutBound = false;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function filterPosts(index: SearchIndexItem[], query: string): SearchIndexItem[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  return index.filter((post) => {
    const text = `${post.title} ${post.description} ${post.category} ${post.tags.join(' ')}`.toLowerCase();
    return text.includes(q);
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
}

function renderResults(container: HTMLElement, results: SearchIndexItem[]) {
  container.innerHTML = results
    .map(
      (item) => `
        <a href="${escapeHtml(item.url)}" class="search-result-card">
          <h3>${escapeHtml(item.title)}</h3>
          <p class="meta">${formatDate(item.created)} · ${escapeHtml(item.category ?? '')}</p>
          <p class="desc">${escapeHtml(item.description)}</p>
        </a>
      `,
    )
    .join('');

  revealBatch(container.querySelectorAll('.search-result-card'));
}

function focusInput(input: HTMLInputElement) {
  requestAnimationFrame(() => {
    input.focus({ preventScroll: true });
    input.select();
  });
}

function initSearchModal(searchIndex: SearchIndexItem[]) {
  const dialog = document.getElementById('search-modal') as HTMLDialogElement | null;
  const input = document.getElementById('search-modal-input') as HTMLInputElement | null;
  const results = document.getElementById('search-modal-results');
  const empty = document.getElementById('search-modal-empty');
  const openBtn = document.getElementById('search-open');
  const closeBtn = document.getElementById('search-modal-close');
  const panel = dialog?.querySelector<HTMLElement>('.search-modal-panel');

  if (!dialog || !input || !results || !empty || dialog.dataset.bound === 'true') return;
  dialog.dataset.bound = 'true';

  function clearResults() {
    results!.innerHTML = '';
    empty!.classList.add('hidden');
  }

  function handleInput() {
    const query = input!.value;
    if (!query.trim()) {
      clearResults();
      return;
    }
    const matches = filterPosts(searchIndex, query);
    if (!matches.length) {
      results!.innerHTML = '';
      empty!.classList.remove('hidden');
      return;
    }
    empty!.classList.add('hidden');
    renderResults(results!, matches);
  }

  function openModal(event?: Event) {
    event?.preventDefault();
    if (dialog!.open) return;

    (document.activeElement as HTMLElement | null)?.blur();
    input!.value = '';
    clearResults();
    dialog!.showModal();

    if (panel && !prefersReducedMotion()) {
      animate(
        panel,
        { opacity: [0, 1], transform: ['translateY(10px) scale(0.97)', 'translateY(0px) scale(1)'] },
        { duration: 0.3, ease: SOFT_EASE },
      );
    }

    focusInput(input!);
  }

  function closeModal() {
    if (!dialog!.open) return;

    const finish = () => {
      dialog!.close();
      clearResults();
      input!.value = '';
    };

    if (panel && !prefersReducedMotion()) {
      animate(
        panel,
        { opacity: 0, transform: 'translateY(8px) scale(0.98)' },
        { duration: 0.16, ease: 'easeIn' },
      ).finished.then(finish).catch(finish);
      return;
    }

    finish();
  }

  openBtn?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', () => closeModal());

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeModal();
  });

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeModal();
  });

  dialog.addEventListener('close', () => {
    clearResults();
    input!.value = '';
  });

  // Refocus when clicking panel chrome (title/close) so typing resumes quickly.
  panel?.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    if (target.closest('a, button')) return;
    focusInput(input!);
  });

  input.addEventListener('input', handleInput);

  // Simple keyboard navigation: ↵ from the input focuses the first result,
  // ↑/↓ move between cards, Escape closes the dialog explicitly.
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      results!.querySelector<HTMLAnchorElement>('.search-result-card')?.focus();
    }
  });

  results.addEventListener('keydown', (event) => {
    const current = (event.target as HTMLElement).closest<HTMLAnchorElement>('.search-result-card');
    if (!current) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const cards = Array.from(results!.querySelectorAll<HTMLAnchorElement>('.search-result-card'));
      const index = cards.indexOf(current);
      const next = event.key === 'ArrowDown' ? index + 1 : index - 1;
      if (next < 0) {
        focusInput(input!);
      } else if (next < cards.length) {
        cards[next].focus();
      }
    }
  });
}

function bindShortcut() {
  if (shortcutBound) return;
  shortcutBound = true;

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      document.getElementById('search-open')?.click();
    }
  });
}

/** Load the search index once, then bind the modal on every page. */
export async function initSearch() {
  bindShortcut();
  if (!document.getElementById('search-modal')) return;

  if (!indexPromise) {
    indexPromise = fetch('/api/search.json').then((response) => response.json());
  }

  try {
    const index = await indexPromise;
    // The dialog may have been replaced while the request was in flight.
    if (document.getElementById('search-modal')) {
      initSearchModal(index);
    }
  } catch {
    indexPromise = null;
  }
}
