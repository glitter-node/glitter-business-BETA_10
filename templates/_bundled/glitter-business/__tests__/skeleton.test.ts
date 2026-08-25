import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '..');
const readJson = <T>(path: string): T => JSON.parse(readFileSync(resolve(root, path), 'utf8')) as T;

type LayoutNode = { text?: string; children?: LayoutNode[]; slots?: Record<string, LayoutNode[]>; [key: string]: unknown };

const collectText = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.flatMap(collectText);
  if (!value || typeof value !== 'object') return [];
  const record = value as Record<string, unknown>;
  return [typeof record.text === 'string' ? record.text : '', ...Object.values(record).flatMap(collectText)].filter(Boolean);
};

const partials = ['_hero', '_intro', '_services', '_projects', '_news', '_cta'];
const aboutPartials = ['_intro', '_statement', '_principles', '_capabilities', '_closing'];
const servicesPartials = ['_intro', '_overview', '_approach', '_scope', '_closing'];
const projectsPartials = ['_intro', '_types', '_cases', '_criteria', '_closing'];
const newsPartials = ['_intro', '_list'];
const contactPartials = ['_intro', '_channels', '_information', '_prepare', '_closing'];
const layoutPaths = [
  'layouts/_user_base.json',
  'layouts/home.json',
  ...partials.map((name) => `layouts/partials/home/${name}.json`),
  'layouts/about.json',
  ...aboutPartials.map((name) => `layouts/partials/about/${name}.json`),
  'layouts/services.json',
  ...servicesPartials.map((name) => `layouts/partials/services/${name}.json`),
  'layouts/projects.json',
  ...projectsPartials.map((name) => `layouts/partials/projects/${name}.json`),
  'layouts/news.json',
  ...newsPartials.map((name) => `layouts/partials/news/${name}.json`),
  'layouts/contact.json',
  ...contactPartials.map((name) => `layouts/partials/contact/${name}.json`),
  'layouts/errors/403.json',
  'layouts/errors/404.json',
  'layouts/errors/500.json',
];

const flattenKeys = (value: unknown, prefix = ''): string[] => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([key, child]) => flattenKeys(child, prefix ? `${prefix}.${key}` : key));
};

describe('glitter-business skeleton', () => {
  const manifest = readJson<Record<string, unknown>>('template.json');
  const routes = readJson<{ routes: Array<{ path: string; layout: string }> }>('routes.json');
  const home = readJson<Record<string, unknown>>('layouts/home.json');
  const ko = readJson<Record<string, unknown>>('lang/ko.json');
  const en = readJson<Record<string, unknown>>('lang/en.json');

  it('declares the expected user template identity', () => {
    expect(manifest.identifier).toBe('glitter-business');
    expect(manifest.type).toBe('user');
    expect(manifest.version).toBe('0.1.0-beta.10');
  });

  it('declares only the module dependency used at runtime', () => {
    expect(manifest.dependencies).toEqual({
      modules: { 'sirsoft-board': '>=1.0.3' },
      plugins: {},
    });
  });

  it('contains a complete prebuilt runtime package without host-bound values', () => {
    const required = [
      'template.json',
      'routes.json',
      'components.json',
      'layouts/home.json',
      'layouts/errors/403.json',
      'layouts/errors/404.json',
      'layouts/errors/500.json',
      'lang/ko.json',
      'lang/en.json',
      'dist/css/components.css',
      'dist/js/components.iife.js',
      'LICENSE',
      'CHANGELOG.md',
      'README.md',
    ];
    required.forEach((path) => {
      const absolute = resolve(root, path);
      expect(existsSync(absolute), path).toBe(true);
      expect(statSync(absolute).size, path).toBeGreaterThan(0);
    });

    const runtimeRoots = ['template.json', 'routes.json', 'components.json', 'layouts', 'lang', 'dist'];
    const collectFiles = (path: string): string[] => statSync(path).isDirectory()
      ? readdirSync(path).flatMap((name) => collectFiles(resolve(path, name)))
      : [path];
    const runtimeSource = runtimeRoots
      .flatMap((path) => collectFiles(resolve(root, path)))
      .map((path) => readFileSync(path, 'utf8'))
      .join('\n');
    expect(runtimeSource).not.toMatch(/localhost|127\.0\.0\.1|\/volume1\/|glitter-business\.glitter\.kr|vite dev|npm run dev/i);
  });

  it('maps the implemented public routes to their layouts', () => {
    expect(routes.routes).toEqual([
      { path: '/', layout: 'home', auth_required: false, meta: { title: '$t:home.meta_title' } },
      { path: '/about', layout: 'about', auth_required: false, meta: { title: '$t:about.meta_title' } },
      { path: '/services', layout: 'services', auth_required: false, meta: { title: '$t:services.meta_title' } },
      { path: '/projects', layout: 'projects', auth_required: false, meta: { title: '$t:projects.meta_title' } },
      { path: '/news', layout: 'news', auth_required: false, meta: { title: '$t:news.meta_title' } },
      { path: '/contact', layout: 'contact', auth_required: false, meta: { title: '$t:contact.meta_title' } },
    ]);
  });

  it('provides a zero-data contact layout composed from five partials', () => {
    const contact = readJson<Record<string, unknown>>('layouts/contact.json');
    expect(contact.layout_name).toBe('contact');
    expect(contact.extends).toBe('_user_base');
    expect(contact.data_sources).toEqual([]);
    expect(contact.slots).toEqual({
      content: contactPartials.map((name) => ({ partial: `partials/contact/${name}.json` })),
    });
    for (const name of contactPartials) {
      expect(existsSync(resolve(root, `layouts/partials/contact/${name}.json`))).toBe(true);
    }
  });

  it('keeps contact informational, private-data free, and form free', () => {
    const source = contactPartials.map((name) => readFileSync(resolve(root, `layouts/partials/contact/${name}.json`), 'utf8')).join('\n');
    expect(source.match(/"name": "H1"/g)).toHaveLength(1);
    expect(source.match(/"name": "H2"/g)?.length).toBeGreaterThanOrEqual(4);
    expect(source).not.toMatch(/mailto:|tel:|@[a-z0-9.-]+|\/api\/admin|admin_email|private|smtp|credentials/i);
    expect(source).not.toMatch(/"name": "(?:Form|Input|Textarea|Checkbox|Submit)"/);
    expect(source).not.toMatch(/"data_sources"|"endpoint"/);
  });

  it('provides a news-board-backed layout with verified fallback and two partials', () => {
    const news = readJson<Record<string, unknown>>('layouts/news.json');
    expect(news.layout_name).toBe('news');
    expect(news.extends).toBe('_user_base');
    expect(news.data_sources).toEqual([{
      id: 'news_posts',
      type: 'api',
      endpoint: '/api/modules/sirsoft-board/boards/news/posts?per_page=10',
      method: 'GET',
      auto_fetch: true,
      loading_strategy: 'progressive',
      fallback: { data: { data: [], pagination: {}, board: null, abilities: {} } },
    }]);
    expect(news.slots).toEqual({
      content: newsPartials.map((name) => ({ partial: `partials/news/${name}.json` })),
    });
    for (const name of newsPartials) {
      expect(existsSync(resolve(root, `layouts/partials/news/${name}.json`))).toBe(true);
    }
  });

  it('uses one H1, a verified posts iteration, and no notice source in news', () => {
    const source = newsPartials.map((name) => readFileSync(resolve(root, `layouts/partials/news/${name}.json`), 'utf8')).join('\n');
    expect(source.match(/"name": "H1"/g)).toHaveLength(1);
    expect(source).toContain('"source": "{{news_posts?.data?.data ?? []}}"');
    expect(source).toContain('{{post?.title ?? \'\'}}');
    expect(source).toContain('{{post?.created_at_formatted ?? \'\'}}');
    expect(source).toContain('news_posts?.data?.data ?? []');
    expect(source).not.toContain('/boards/notice/');
  });

  it('provides a zero-data projects layout composed from five partials', () => {
    const projects = readJson<Record<string, unknown>>('layouts/projects.json');
    expect(projects.layout_name).toBe('projects');
    expect(projects.extends).toBe('_user_base');
    expect(projects.data_sources).toEqual([]);
    expect(projects.slots).toEqual({
      content: projectsPartials.map((name) => ({ partial: `partials/projects/${name}.json` })),
    });
    for (const name of projectsPartials) {
      expect(existsSync(resolve(root, `layouts/partials/projects/${name}.json`))).toBe(true);
    }
  });

  it('uses exactly one H1 in projects and H2 for section headings', () => {
    const names: unknown[] = [];
    const visit = (value: unknown): void => {
      if (Array.isArray(value)) return value.forEach(visit);
      if (!value || typeof value !== 'object') return;
      const record = value as Record<string, unknown>;
      if (record.name) names.push(record.name);
      Object.values(record).forEach(visit);
    };
    projectsPartials.forEach((name) => visit(readJson(`layouts/partials/projects/${name}.json`)));
    expect(names.filter((name) => name === 'H1')).toHaveLength(1);
    expect(names.filter((name) => name === 'H2').length).toBeGreaterThanOrEqual(4);
  });

  it('provides a zero-data services layout composed from five partials', () => {
    const services = readJson<Record<string, unknown>>('layouts/services.json');
    expect(services.layout_name).toBe('services');
    expect(services.extends).toBe('_user_base');
    expect(services.data_sources).toEqual([]);
    expect(services.slots).toEqual({
      content: servicesPartials.map((name) => ({ partial: `partials/services/${name}.json` })),
    });
    for (const name of servicesPartials) {
      expect(existsSync(resolve(root, `layouts/partials/services/${name}.json`))).toBe(true);
    }
  });

  it('uses exactly one H1 in services and H2 for section headings', () => {
    const names: unknown[] = [];
    const visit = (value: unknown): void => {
      if (Array.isArray(value)) return value.forEach(visit);
      if (!value || typeof value !== 'object') return;
      const record = value as Record<string, unknown>;
      if (record.name) names.push(record.name);
      Object.values(record).forEach(visit);
    };
    servicesPartials.forEach((name) => visit(readJson(`layouts/partials/services/${name}.json`)));
    expect(names.filter((name) => name === 'H1')).toHaveLength(1);
    expect(names.filter((name) => name === 'H2').length).toBeGreaterThanOrEqual(4);
  });

  it('provides home and required error layouts', () => {
    expect(home.layout_name).toBe('home');
    for (const code of ['403', '404', '500']) {
      expect(readJson<{ layout_name: string }>(`layouts/errors/${code}.json`).layout_name).toBe(`errors/${code}`);
    }
  });

  it('provides and composes the six home partials', () => {
    for (const name of partials) {
      expect(existsSync(resolve(root, `layouts/partials/home/${name}.json`))).toBe(true);
    }
    expect(home.slots).toEqual({
      content: partials.map((name) => ({ partial: `partials/home/${name}.json` })),
    });
  });

  it('provides a zero-data about layout composed from five partials', () => {
    const about = readJson<Record<string, unknown>>('layouts/about.json');
    expect(about.layout_name).toBe('about');
    expect(about.extends).toBe('_user_base');
    expect(about.data_sources).toEqual([]);
    expect(about.slots).toEqual({
      content: aboutPartials.map((name) => ({ partial: `partials/about/${name}.json` })),
    });
    for (const name of aboutPartials) {
      expect(existsSync(resolve(root, `layouts/partials/about/${name}.json`))).toBe(true);
    }
  });

  it('uses exactly one H1 in about and H2 for its section headings', () => {
    const aboutNodes = aboutPartials.flatMap((name) => {
      const partial = readJson<Record<string, unknown>>(`layouts/partials/about/${name}.json`);
      const nodes: Record<string, unknown>[] = [];
      const visit = (value: unknown): void => {
        if (Array.isArray(value)) return value.forEach(visit);
        if (!value || typeof value !== 'object') return;
        nodes.push(value as Record<string, unknown>);
        Object.values(value).forEach(visit);
      };
      visit(partial);
      return nodes;
    });
    expect(aboutNodes.filter((node) => node.name === 'H1')).toHaveLength(1);
    expect(aboutNodes.filter((node) => node.name === 'H2').length).toBeGreaterThanOrEqual(4);
  });

  it('keeps visible layout text behind translation keys', () => {
    for (const path of layoutPaths) {
      expect(collectText(readJson<LayoutNode>(path)).every((text) => text.startsWith('$t:') || text.startsWith('{{'))).toBe(true);
    }
  });

  it('keeps the Korean and English key structures aligned', () => {
    const shape = (value: unknown): unknown => Array.isArray(value)
      ? []
      : value && typeof value === 'object'
        ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, child]) => [key, shape(child)]))
        : typeof value;
    expect(shape(ko)).toEqual(shape(en));
    expect(flattenKeys(ko).sort()).toEqual(flattenKeys(en).sort());
    for (const namespace of ['brand', 'nav', 'accessibility', 'home.hero', 'home.intro', 'home.services', 'home.projects', 'home.news', 'home.cta', 'about.intro', 'about.statement', 'about.principles', 'about.capabilities', 'about.closing', 'services.intro', 'services.overview', 'services.approach', 'services.scope', 'services.closing', 'projects.intro', 'projects.types', 'projects.cases', 'projects.criteria', 'projects.closing', 'news.intro', 'news.list', 'news.empty', 'contact.intro', 'contact.channels', 'contact.information', 'contact.prepare', 'contact.closing', 'footer', 'errors']) {
      expect(namespace.split('.').reduce<unknown>((value, key) => (value as Record<string, unknown>)?.[key], ko)).toBeDefined();
    }
  });

  it('keeps header and footer navigation aligned with implemented routes', () => {
    const shell = readFileSync(resolve(root, 'layouts/_user_base.json'), 'utf8');
    expect(shell.match(/"href": "\/about"/g)).toHaveLength(2);
    expect(shell).toContain('$t:nav.about');
    expect(shell.match(/"href": "\/services"/g)).toHaveLength(2);
    expect(shell).toContain('$t:nav.services');
    expect(shell.match(/"href": "\/projects"/g)).toHaveLength(2);
    expect(shell).toContain('$t:nav.projects');
    expect(shell.match(/"href": "\/news"/g)).toHaveLength(2);
    expect(shell).toContain('$t:nav.news');
    expect(shell.match(/"href": "\/contact"/g)).toHaveLength(2);
    expect(shell).toContain('$t:nav.contact');
    expect(shell).not.toContain('$t:brand.mark');
  });

  it('uses native landmarks and links for the public shell', () => {
    const shell = readJson<{ components: unknown[] }>('layouts/_user_base.json');
    const shellRoot = shell.components[0] as { children: Array<{ name: string }> };
    const nodes: Record<string, unknown>[] = [];
    const visit = (value: unknown): void => {
      if (Array.isArray(value)) return value.forEach(visit);
      if (!value || typeof value !== 'object') return;
      nodes.push(value as Record<string, unknown>);
      Object.values(value).forEach(visit);
    };
    visit(shell.components);
    expect(shellRoot.children.map((node) => node.name)).toEqual(['Header', 'Main', 'Footer']);
    expect(nodes.filter((node) => node.name === 'Main')).toHaveLength(1);
    expect(nodes.filter((node) => node.name === 'Header')).toHaveLength(1);
    expect(nodes.filter((node) => node.name === 'Footer')).toHaveLength(1);
    expect(nodes.filter((node) => node.name === 'Nav')).toHaveLength(2);
    expect(nodes.filter((node) => node.name === 'Button')).toHaveLength(0);
    expect(nodes.filter((node) => node.name === 'A' && typeof (node.props as Record<string, unknown> | undefined)?.href === 'string').length).toBeGreaterThanOrEqual(13);
  });

  it('keeps footer small text above the WCAG AA contrast threshold', () => {
    const css = readFileSync(resolve(root, 'src/styles/main.css'), 'utf8');
    expect(css).toContain('.gb-footer-meta { @apply flex flex-col gap-2 border-t pt-6 text-xs text-slate-600');
    expect(css).not.toContain('.gb-footer-meta { @apply flex flex-col gap-2 border-t pt-6 text-xs text-slate-500');
  });

  it('uses contrasting focus indicators on dark and accent sections', () => {
    const css = readFileSync(resolve(root, 'src/styles/main.css'), 'utf8');
    expect(css).toContain('.gb-projects :focus-visible,');
    expect(css).toContain('outline-color: var(--color-orange-300);');
    expect(css).toContain('.gb-cta :focus-visible');
    expect(css).toContain('outline-color: var(--color-white);');
  });

  it('links the home projects teaser to the projects route', () => {
    const teaser = readFileSync(resolve(root, 'layouts/partials/home/_projects.json'), 'utf8');
    expect(teaser).toContain('$t:home.projects.more');
    expect(teaser.match(/"href": "\/projects"/g)).toHaveLength(1);
  });

  it('links the home services teaser to the services route', () => {
    const teaser = readFileSync(resolve(root, 'layouts/partials/home/_services.json'), 'utf8');
    expect(teaser).toContain('$t:home.services.more');
    expect(teaser.match(/"href": "\/services"/g)).toHaveLength(1);
  });

  it('binds home news to the news board and links its teaser to news', () => {
    expect(home.data_sources).toEqual([{
      id: 'home_news_posts',
      type: 'api',
      endpoint: '/api/modules/sirsoft-board/boards/news/posts?per_page=5',
      method: 'GET',
      auto_fetch: true,
      loading_strategy: 'progressive',
      fallback: { data: { data: [], pagination: {}, board: null, abilities: {} } },
    }]);
    const teaser = readFileSync(resolve(root, 'layouts/partials/home/_news.json'), 'utf8');
    expect(teaser).toContain('$t:home.news.more');
    expect(teaser.match(/"href": "\/news"/g)).toHaveLength(1);
    expect(teaser).toContain('(home_news_posts?.data?.data ?? []).slice(0, 3)');
    expect(teaser).toContain('home_news_posts?.data?.data ?? []');
    expect(readFileSync(resolve(root, 'layouts/home.json'), 'utf8')).not.toContain('/boards/notice/');
  });

  it('links the home closing action to contact', () => {
    const cta = readFileSync(resolve(root, 'layouts/partials/home/_cta.json'), 'utf8');
    expect(cta.match(/"href": "\/contact"/g)).toHaveLength(1);
    expect(cta).toContain('$t:home.cta.action');
  });

  it('renders home with an API failure fallback and uses only verified layout keys', () => {
    const allowed = new Set(['version', 'layout_name', 'permissions', 'extends', 'meta', 'data_sources', 'slots']);
    expect(Object.keys(home).every((key) => allowed.has(key))).toBe(true);
  });


  it('does not expose placeholder or fabricated contact data', () => {
    const source = layoutPaths.map((path) => readFileSync(resolve(root, path), 'utf8')).join('\n');
    const translations = `${readFileSync(resolve(root, 'lang/ko.json'), 'utf8')}\n${readFileSync(resolve(root, 'lang/en.json'), 'utf8')}`;
    expect(translations).not.toMatch(/lorem|demo|sample client|client name|customer name|revenue|conversion rate|\d+%/i);
    expect(`${source}\n${translations}`).not.toMatch(/[\w.+-]+@[\w.-]+\.[a-z]{2,}|010[- ]?0{3,4}[- ]?0{4}|example\.com|서울시|서울특별시/i);
  });
});
