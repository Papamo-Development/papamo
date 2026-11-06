import { defineDocs } from 'fumadocs-mdx/macro';
import { loader, llms } from 'fumadocs-core/source';

const docs = defineDocs({ dir: 'content/docs', docs: { postprocess: { includeProcessedMarkdown: true } } });
export const source = loader({ baseUrl: '/docs', source: docs.toFumadocsSource() });

export const docsLlms = llms(source, {
  renderUrl: (item) => new URL(item.url === '/docs' ? '/docs/index.md' : `${item.url}.md`, 'https://www.papamo.dev').href,
  renderPage: async (page) => `# ${page.data.title}

URL: https://www.papamo.dev${page.url}

${page.data.description ?? ''}

${await page.data.getText('processed')}`,
});
