export interface RouteMetadata {
  title: string;
  description: string;
  noindex?: boolean;
}

export function applyRouteMetadata(metadata: RouteMetadata) {
  const title = `${metadata.title} | TWOFOLD Precision Auto Detailing`;
  document.title = title;
  const tags = [
    ['name', 'description', metadata.description],
    ['name', 'robots', metadata.noindex ? 'noindex, follow' : 'index, follow'],
    ['property', 'og:title', title],
    ['property', 'og:description', metadata.description],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', metadata.description],
  ];
  for (const [attribute, key, content] of tags) {
    const existing = [...document.head.querySelectorAll<HTMLMetaElement>(`meta[${attribute}="${key}" i]`)];
    const tag = existing.shift() ?? document.createElement('meta');
    tag.setAttribute(attribute, key);
    tag.setAttribute('content', content);
    if (!tag.parentNode) document.head.appendChild(tag);
    existing.forEach(duplicate => duplicate.remove());
  }
}
