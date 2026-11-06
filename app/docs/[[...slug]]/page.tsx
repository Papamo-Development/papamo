import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/page';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { MarkdownCopyButton, ViewOptionsPopover } from 'fumadocs-ui/layouts/docs/page';
import { source } from '@/lib/docs-source';

type Props = { params: Promise<{ slug?: string[] }> };
export function generateStaticParams() { return source.generateParams(); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = source.getPage((await params).slug);
  if (!page) notFound();
  return { title: `${page.data.title} | Papamo Docs`, description: page.data.description,
    alternates: { canonical: page.url }, openGraph: { title: page.data.title, description: page.data.description, url: page.url } };
}
export default async function Page({ params }: Props) {
  const page = source.getPage((await params).slug);
  if (!page) notFound();
  const Body = page.data.body;
  return <DocsPage toc={page.data.toc} full={page.data.full}>
    <DocsTitle>{page.data.title}</DocsTitle>
    <DocsDescription>{page.data.description}</DocsDescription>
    <div className="flex flex-row items-center gap-2 border-b pb-6">
      <MarkdownCopyButton markdownUrl={page.url === '/docs' ? '/docs/index.md' : `${page.url}.md`} />
      <ViewOptionsPopover markdownUrl={page.url === '/docs' ? '/docs/index.md' : `${page.url}.md`} pageUrl={`https://www.papamo.dev${page.url}`} />
    </div>
    <DocsBody><Body components={defaultMdxComponents} /></DocsBody>
  </DocsPage>;
}
