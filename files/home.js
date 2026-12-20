const themeButton = document.querySelector('.theme-toggle');
const root = document.documentElement;
function updateTheme() {
  const dark = root.dataset.theme === 'dark';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
}
updateTheme();
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  updateTheme();
  try { localStorage.setItem('yanchen-theme', root.dataset.theme); } catch {}
});

// Leave full lists readable when JavaScript is unavailable.
for (const list of document.querySelectorAll('[data-limit]')) {
  const items = Array.from(list.children);
  const limit = Number(list.dataset.limit);
  let expanded = false;
  let firstOnly = false;
  let filter, empty;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'expand-list';
  button.setAttribute('aria-controls', list.id);
  list.after(button);

  if (list.classList.contains('publications') &&
      items.some(item => /^Yanchen Dong(?:,|$|\s)/.test(item.querySelector('.authors').textContent.trim()))) {
    const heading = list.closest('section').querySelector('h2');
    filter = document.createElement('button');
    filter.type = 'button';
    filter.className = 'author-filter';
    filter.textContent = 'First author only';
    filter.setAttribute('aria-controls', list.id);
    filter.setAttribute('aria-label', 'First author only: ' + list.dataset.category);
    heading.classList.add('paper-heading');
    heading.append(filter);
    empty = document.createElement('p');
    empty.setAttribute('role', 'status');
    list.after(empty);
    filter.addEventListener('click', () => {
      firstOnly = !firstOnly;
      render();
    });
  }

  function render() {
    let matched = 0;
    for (const item of items) {
      const matches = !firstOnly || /^Yanchen Dong(?:,|$|\s)/.test(item.querySelector('.authors').textContent.trim());
      if (matches) matched++;
      item.hidden = !matches || (!expanded && matched > limit);
    }
    if (filter) {
      filter.setAttribute('aria-pressed', String(firstOnly));
      empty.hidden = matched !== 0;
      empty.textContent = matched ? '' : 'No first-author ' + list.dataset.category + ' to show.';
    }
    button.hidden = matched <= limit;
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Show less' : 'Show more';
    button.setAttribute('aria-label', button.textContent + ' ' + list.dataset.category);
  }

  render();
  button.addEventListener('click', () => {
    expanded = !expanded;
    render();
    if (!expanded && button.getBoundingClientRect().top < 70) {
      button.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  });
}

// The last section can be shorter than the screen when both lists are collapsed.
const links = Array.from(document.querySelectorAll('.site-header nav a'));
const sections = links.map(link => document.getElementById(link.hash.slice(1)));
let active;
function updateNavigation() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let index = sections.length - 1;
  if (!atEnd) {
    while (index > 0 && sections[index].getBoundingClientRect().top > 100) index--;
  }
  if (links[index] === active) return;
  active?.classList.remove('active');
  active?.removeAttribute('aria-current');
  active = links[index];
  active.classList.add('active');
  active.setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

const wechat = document.querySelector('button.wechat');
const feedback = wechat.querySelector('.copy-feedback');
let feedbackTimer;
wechat.addEventListener('click', async () => {
  clearTimeout(feedbackTimer);
  try {
    await navigator.clipboard.writeText(wechat.dataset.id);
    feedback.textContent = 'Copied!';
    feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 1800);
  } catch {
    window.prompt('Copy WeChat ID', wechat.dataset.id);
  }
});
