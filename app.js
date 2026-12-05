'use strict';
const assets = window.AIEA_ASSETS;
const categoryOrder = ['characters', 'posters', 'scenes', 'holidays', 'nature', 'backgrounds', 'frames', 'presentation', 'decorations', 'brand'];
const labels = {"posters": "Posters", "characters": "Characters", "scenes": "Scenes", "nature": "Plants & animals", "backgrounds": "Backgrounds", "frames": "Frames", "presentation": "Slide elements", "decorations": "Decorations", "holidays": "Holidays", "brand": "Logo"};
const items = [...assets].sort((a, b) => categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category));
const grid = document.querySelector('#grid');
const search = document.querySelector('#search');
const dialog = document.querySelector('#detail');
let category = 'characters';
const cards = new Map();
function downloadLink(label, path) {
  const link = document.createElement('a');
  link.textContent = label;
  link.href = path;
  link.download = path.split('/').pop();
  return link;
}
function openPreview(asset) {
  document.querySelector('#detail-title').textContent = asset.title;
  const image = document.querySelector('#detail-image');
  image.src = asset.png;
  image.alt = asset.title;
  document.querySelector('.large-preview').classList.toggle('preview-on-dark', asset.previewBackground === 'dark');
  document.querySelector('#detail-meta').textContent = `${asset.width} × ${asset.height} · ${asset.categoryLabel}`;
  for (const format of ['png', 'svg']) {
    const link = document.querySelector(`#detail-${format}`);
    link.hidden = !asset[format];
    if (asset[format]) { link.href = asset[format]; link.download = asset[format].split('/').pop(); }
  }
  document.querySelector('#detail-svg').textContent = `Download ${asset.svgLabel || 'SVG'}`;
  const pptxLink = document.querySelector('#detail-pptx');
  pptxLink.hidden = !asset.pptx;
  if (asset.pptx) { pptxLink.href = asset.pptx; pptxLink.download = asset.pptx.split('/').pop(); }
  const sizes = document.querySelector('#detail-sizes');
  sizes.replaceChildren();
  for (const size of asset.pptxSizes || []) sizes.append(downloadLink(size.label, size.path));
  sizes.hidden = !asset.pptxSizes;
  const sourceLink = document.querySelector('#detail-source');
  sourceLink.hidden = !asset.sourceUrl;
  if (asset.sourceUrl) sourceLink.href = asset.sourceUrl;
  dialog.showModal();
}
for (const asset of items) {
  const card = document.createElement('article');
  card.className = 'asset';
  const button = document.createElement('button');
  button.className = 'preview' + (asset.previewBackground === 'dark' ? ' preview-on-dark' : '');
  button.setAttribute('aria-label', `Preview ${asset.title}`);
  const image = document.createElement('img');
  image.src = asset.preview;
  image.alt = asset.title;
  image.loading = 'lazy';
  image.decoding = 'async';
  button.append(image);
  button.addEventListener('click', () => openPreview(asset));
  const info = document.createElement('div');
  info.className = 'asset-info';
  const titleBlock = document.createElement('div');
  const heading = document.createElement('h2');
  heading.textContent = asset.title;
  const collection = document.createElement('p');
  collection.className = 'collection';
  collection.textContent = asset.categoryLabel;
  titleBlock.append(heading, collection);
  const downloads = document.createElement('div');
  downloads.className = 'downloads';
  downloads.append(downloadLink('PNG', asset.png));
  if (asset.svg) downloads.append(downloadLink(asset.svgLabel || 'SVG', asset.svg));
  if (asset.sourceUrl) { const source = document.createElement('a'); source.textContent = 'Source'; source.href = asset.sourceUrl; source.target = '_blank'; source.rel = 'noopener'; downloads.append(source); }
  if (asset.pptx) downloads.append(downloadLink('PPTX', asset.pptx));
  info.append(titleBlock, downloads);
  card.append(button, info);
  grid.append(card);
  cards.set(asset.id, card);
}
function render() {
  const query = search.value.trim().toLocaleLowerCase();
  let count = 0;
  for (const asset of items) {
    const matchCategory = category === 'all' || asset.category === category;
    const searchable = `${asset.title} ${asset.originalTitle || ""} ${asset.id} ${asset.categoryLabel} ${asset.collection}`.toLocaleLowerCase();
    const visible = matchCategory && searchable.includes(query);
    cards.get(asset.id).hidden = !visible;
    count += Number(visible);
  }
  document.querySelector('#template-download').hidden = category !== 'posters';
  document.querySelector('#results').textContent = `${count} ${count === 1 ? 'asset' : 'assets'}`;
  document.querySelector('#empty').hidden = count > 0;
  document.querySelector('#category-download').href = `downloads/${category === 'all' ? 'all-assets' : category}.zip`;
  document.querySelector('#category-download').textContent = category === 'all' ? 'Download all' : `Download ${labels[category].toLowerCase()}`;
  document.querySelectorAll('nav button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
}
for (const value of [...categoryOrder, 'all']) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.category = value;
  button.textContent = value === 'all' ? 'All' : labels[value];
  button.addEventListener('click', () => {
    category = value;
    render();
    history.replaceState(null, '', value === 'characters' ? location.pathname : `#${value}`);
  });
  document.querySelector('#categories').append(button);
}
if ([...categoryOrder, 'all'].includes(location.hash.slice(1))) category = location.hash.slice(1);
search.addEventListener('input', render);
document.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
document.querySelector('#background').addEventListener('click', event => {
  const enabled = document.body.classList.toggle('dark-preview');
  event.currentTarget.setAttribute('aria-pressed', String(enabled));
  event.currentTarget.textContent = enabled ? 'Light preview' : 'Dark preview';
});
render();
