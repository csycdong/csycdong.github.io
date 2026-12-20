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
for (const list of document.querySelectorAll('ul[data-limit]')) {
  const extra = Array.from(list.children).slice(Number(list.dataset.limit));
  if (!extra.length) continue;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'expand-list';
  button.setAttribute('aria-controls', list.id);
  list.after(button);

  function showAll(expanded) {
    for (const item of extra) item.hidden = !expanded;
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Show less' : 'Show more';
    button.setAttribute('aria-label', button.textContent + ' ' + list.dataset.category);
  }

  showAll(false);
  button.addEventListener('click', () => {
    const expanding = button.getAttribute('aria-expanded') === 'false';
    showAll(expanding);
    if (!expanding && button.getBoundingClientRect().top < 70) {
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
