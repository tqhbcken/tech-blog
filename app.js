const root = document.documentElement;
const themeButton = document.querySelector('#theme');

function applyTheme(theme) {
  const isDark = theme !== 'light';
  root.dataset.theme = isDark ? 'dark' : 'light';
  themeButton.setAttribute('aria-label', isDark ? 'Bật giao diện sáng' : 'Bật giao diện tối');
  themeButton.firstElementChild.textContent = isDark ? '☀' : '☾';
}

try {
  applyTheme(localStorage.getItem('tram-tech-theme'));
} catch {
  applyTheme('dark');
}

themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try {
    localStorage.setItem('tram-tech-theme', theme);
  } catch {
    // Theme switching also works when browser storage is disabled.
  }
});

const search = document.querySelector('#search');

if (search) {
  const navLinks = [...document.querySelectorAll('.topbar nav a')];

  function updateNav() {
    const section = location.hash || '#main';
    for (const link of navLinks) {
      if (link.hash === section) {
        link.setAttribute('aria-current', section === '#main' ? 'page' : 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }

  updateNav();
  window.addEventListener('hashchange', updateNav);

  const filters = [...document.querySelectorAll('.filters button')];
  const cards = [...document.querySelectorAll('.card')];
  const empty = document.querySelector('#empty');
  const heading = document.querySelector('#posts-title');
  const status = document.querySelector('#results-status');

  function normalize(text) {
    return text.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
  }

  function render() {
    const category = filters.find(button => button.getAttribute('aria-pressed') === 'true').dataset.category;
    const terms = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    const filtered = category !== 'all' || terms.length > 0;
    let shown = 0;
    for (const card of cards) {
      const text = normalize(card.textContent);
      const matches = (category === 'all' || category === card.dataset.category) &&
        terms.every(term => text.includes(term)) && (filtered || !card.hasAttribute('data-featured'));
      card.hidden = !matches;
      shown += Number(matches);
    }
    heading.textContent = filtered ? 'Kết quả bài viết' : 'Bài viết mới';
    empty.hidden = shown !== 0;
    status.textContent = `${shown} bài viết`;
  }

  for (const button of filters) {
    button.addEventListener('click', () => {
      for (const filter of filters) filter.setAttribute('aria-pressed', String(filter === button));
      render();
    });
  }

  search.addEventListener('input', render);
  document.querySelector('#open-search').addEventListener('click', () => search.focus());
  document.querySelector('#reset').addEventListener('click', () => {
    search.value = '';
    filters[0].click();
    search.focus();
  });
}
