// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';
import starlightLinksValidator from 'starlight-links-validator';

// GitHub Pages project site: https://<owner>.github.io/k8s-handbook/
// SITE / BASE_PATH can be overridden by CI (see .github/workflows/deploy.yml).
const site = process.env.SITE ?? 'https://example.github.io';
const base = process.env.BASE_PATH ?? '/k8s-handbook';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [
    // astro-mermaid must be registered before Starlight.
    mermaid({
      theme: 'default',
      autoTheme: true,
      enableLog: false,
      mermaidConfig: {
        securityLevel: 'strict',
        flowchart: { htmlLabels: true, useMaxWidth: true },
        sequence: { useMaxWidth: true, mirrorActors: false, showSequenceNumbers: true },
        state: { useMaxWidth: true },
      },
    }),
    starlight({
      title: 'K8s Internals Handbook',
      description:
        'Interview-oriented, visual Kubernetes internals handbook for experienced infrastructure engineers (zh-TW, English terminology).',
      defaultLocale: 'root',
      locales: { root: { label: '繁體中文', lang: 'zh-TW' } },
      customCss: ['./src/styles/custom.css'],
      lastUpdated: false,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      components: {
        PageTitle: './src/components/overrides/PageTitle.astro',
      },
      plugins: [starlightLinksValidator({ errorOnFallbackPages: false })],
      sidebar: [
        {
          label: '開始',
          items: [
            { label: '學習儀表板', link: '/' },
            { slug: 'roadmap' },
            { slug: 'conventions' },
            { slug: 'questions' },
            { slug: 'review' },
          ],
        },
        {
          label: 'Part I · Control Plane',
          items: [
            { slug: 'chapters/01-architecture' },
            { slug: 'chapters/02-api-server' },
            { slug: 'chapters/03-etcd' },
            { slug: 'chapters/04-scheduler' },
            { slug: 'chapters/05-controllers' },
          ],
        },
        {
          label: 'Part II · Node & Runtime',
          items: [{ slug: 'chapters/06-kubelet' }, { slug: 'chapters/07-linux-runtime' }],
        },
        {
          label: 'Part III · Networking',
          items: [
            { slug: 'chapters/08-networking' },
            { slug: 'chapters/09-service-networking' },
            { slug: 'chapters/10-cilium-ebpf' },
          ],
        },
        {
          label: 'Part IV · Storage & Resources',
          items: [{ slug: 'chapters/11-storage' }, { slug: 'chapters/12-resources-autoscaling' }],
        },
        {
          label: 'Part V · Reliability & Scale',
          items: [
            { slug: 'chapters/13-reliability-lifecycle' },
            { slug: 'chapters/14-scalability' },
            { slug: 'chapters/15-specialized-infra' },
          ],
        },
        {
          label: 'Part VI · Troubleshooting',
          items: [
            { slug: 'chapters/16-troubleshooting' },
            { label: '情境題 Scenarios', items: [{ autogenerate: { directory: 'troubleshooting' } }] },
          ],
        },
        {
          label: '互動實驗室 Labs',
          items: [{ autogenerate: { directory: 'labs' } }],
        },
      ],
    }),
  ],
});
