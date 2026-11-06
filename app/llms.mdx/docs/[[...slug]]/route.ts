import { docsLlms, source } from '@/lib/docs-source';
export const revalidate = false;
export async function GET(_request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  if (!slug?.length || slug.at(-1) !== 'content.md') return new Response('Not found', { status: 404 });
  const slugs = slug.slice(0, -1);
  if (slugs.length === 1 && slugs[0] === 'index') slugs.pop();
  const page = source.getPage(slugs);
  if (!page) return new Response('Not found', { status: 404 });
  return new Response(await docsLlms.page(page), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
export function generateStaticParams() {
  return source.generateParams().map(item => ({ ...item, slug: [...item.slug, 'content.md'] }));
}
