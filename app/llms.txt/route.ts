import { docsLlms } from '@/lib/docs-source';
export const revalidate = false;
export async function GET() {
  return new Response(`${await docsLlms.index()}\n## Papamo website\n\n- [Papamo Software](https://www.papamo.dev/): Studio homepage.\n- [pVault](https://www.papamo.dev/vault): Encrypted message archive and native downloads.\n- [1.6 Competitive](https://www.papamo.dev/16competitive): Matchmaking and launcher downloads.\n- [Community programs](https://www.papamo.dev/16competitive/programs): Partners and creators.\n- [Privacy](https://www.papamo.dev/privacy)\n- [Terms](https://www.papamo.dev/terms)\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
