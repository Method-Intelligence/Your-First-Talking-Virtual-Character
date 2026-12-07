const isGitHubPages = /(^|\.)github\.io$/i.test(location.hostname) || document.querySelector('meta[name="midom-hosting"]')?.content === 'github-pages';
const root = document.querySelector('#series-app');
const article = document.querySelector('article.guide-body');
if (article) root.insertBefore(article, root.querySelector('footer'));
// Derive contextual destinations from the shipped Series renderer. Its links
// are resolved by Midom or rewritten to relative destinations by the exporter.
for (const link of article?.querySelectorAll('a[data-series-target]') || []) {
  const target = Number(link.dataset.seriesTarget);
  if (!Number.isSafeInteger(target)) continue;
  const declaredLink = root.querySelector(`header nav a[data-series-target="${target}"]`);
  if (declaredLink) link.href = declaredLink.href;
}

// Use the same supported navigation bridge as the Series template.
// Native relative navigation would stay inside the isolated content frame.
article?.addEventListener('click', event => {
  if (isGitHubPages) return;
  const link = event.target.closest('a[data-series-target]');
  if (!link || !event.isTrusted || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = Number(link.dataset.seriesTarget);
  if (!Number.isSafeInteger(target) || target < 1) return;
  event.preventDefault();
  window.parent.postMessage({type:'midom_series_navigation_v1', target_workspace_id:target}, '*');
});

const publicIntro = document.querySelector('#midom-public-intro');
const publicFooter = document.querySelector('#midom-public-footer');
const pageMain = root.querySelector('main');
if (publicIntro && pageMain) pageMain.querySelector('h1').after(publicIntro);
if (publicFooter) root.querySelector('footer').append(publicFooter);
if (isGitHubPages) {
  publicIntro.hidden = false;
  publicFooter.hidden = false;
  // On the exported site, allow the exporter's ordinary local page links.
  // The Midom frame-navigation bridge applies only inside Midom.
  root.addEventListener('click', event => {
    if (event.target.closest('a[data-series-target]')) event.stopImmediatePropagation();
  }, true);
}

// Make the Midom wordmark a home-page link in native and exported pages.
for (const brand of root.querySelectorAll('header .series-brand, footer .series-brand')) {
  if (brand.querySelector('a')) continue;
  const label = brand.textContent;
  const match = label.match(/^\s*Midom\b/);
  if (!match) continue;
  const home = document.createElement('a');
  home.href = 'https://midombot.com/b1/home';
  home.textContent = 'Midom';
  home.setAttribute('aria-label', 'Midom home page');
  home.target = '_blank';
  home.rel = 'noopener noreferrer';
  brand.replaceChildren(home, document.createTextNode(label.slice(match[0].length)));
}
