import type { ReactNode } from 'react';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { source } from '@/lib/docs-source';
import './docs.css';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="papamo-docs dark">
      <RootProvider theme={{ enabled: false }} search={{ options: { api: '/api/docs-search' } }}>
        <DocsLayout tree={source.getPageTree()} nav={{ title: <span className="docs-wordmark">PAPAMO <span> / DOCS</span></span>, url: '/docs' }}
          themeSwitch={{ enabled: false }} links={[{ text: '1.6 Competitive', url: '/16competitive' }, { text: 'papamo.dev', url: '/' }]}
          sidebar={{ defaultOpenLevel: 2 }}>
          {children}
        </DocsLayout>
      </RootProvider>
    </div>
  );
}
