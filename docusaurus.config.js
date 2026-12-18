// @ts-check
// AI & Data Science Mastery — site configuration
// Runs in Node.js at build time (no browser APIs here).

import {themes as prismThemes} from 'prism-react-renderer';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// ✏️ Change these two lines once your GitHub repo / Vercel URL are known.
const SITE_URL = 'https://ai-ds-mastery.vercel.app';
const GITHUB_URL = 'https://github.com/';
const AUTHOR = 'V. Vasanthan';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'AI & Data Science Mastery',
  tagline:
    'From zero to Agentic AI — Python · SQL Server · ML · Deep Learning · NLP · GenAI · RAG · Agents · MLOps',
  favicon: 'img/favicon.svg',

  future: {
    v4: true,
    faster: true,
  },

  url: SITE_URL,
  baseUrl: '/',
  trailingSlash: false,

  onBrokenLinks: 'throw',

  // Optional: URL of the all-in-one PDF (e.g. a GitHub Release asset). Leave '' to hide the button.
  customFields: {author: AUTHOR, githubUrl: GITHUB_URL, completePdfUrl: ''},

  clientModules: ['./src/clientModules/fonts.js'],

  i18n: {defaultLocale: 'en', locales: ['en']},

  markdown: {
    mermaid: true,
    hooks: {onBrokenMarkdownLinks: 'warn'},
  },

  themes: [
    '@docusaurus/theme-mermaid',
    [
      '@easyops-cn/docusaurus-search-local',
      /** @type {import('@easyops-cn/docusaurus-search-local').PluginOptions} */
      ({
        hashed: true,
        indexBlog: false,
        indexPages: false,
        docsRouteBasePath: '/learn',
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
        searchResultLimits: 10,
      }),
    ],
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: 'learn',
          sidebarPath: './sidebars.js',
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeKatex],
          breadcrumbs: true,
          admonitions: {
            keywords: [
              'usecase',
              'analogy',
              'interview',
              'recap',
              'fromnotes',
              'mistake',
              'syntax',
              'lab',
            ],
            extendDefaults: true,
          },
        },
        blog: false,
        theme: {
          customCss: [
            './src/css/custom.css',
            './node_modules/katex/dist/katex.min.css',
          ],
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/social-card.png',
      colorMode: {defaultMode: 'light', respectPrefersColorScheme: true},
      docs: {sidebar: {hideable: true, autoCollapseCategories: true}},
      tableOfContents: {minHeadingLevel: 2, maxHeadingLevel: 3},
      announcementBar: {
        id: 'arivu-2026-11',
        content:
          '🎓 <b>ARIVU · AI &amp; Data Science Training</b> — Pondicherry · Villupuram · 📞 8300094669 &nbsp;|&nbsp; New: <a href="/learn/notes-downloads">handwritten notes &amp; interview Q&amp;A</a> · <a href="/learn/quiz-bank">quiz bank</a> · <a href="/learn/animated-explainers">33 animated videos</a> · <a href="/learn/stats-made-simple">Statistics Made Simple (22 lessons)</a> · <a href="/learn/python-course">Python course (45 lessons)</a>',
        backgroundColor: '#1e1b4b',
        textColor: '#e0e7ff',
        isCloseable: true,
      },
      navbar: {
        title: 'AI·DS Mastery',
        logo: {alt: 'AI & Data Science Mastery', src: 'img/logo.svg'},
        hideOnScroll: false,
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'learnSidebar',
            position: 'left',
            label: '📚 Learn',
          },
          {to: '/curriculum', label: '🗺️ Curriculum', position: 'left'},
          {to: '/learn/animated-explainers', label: '🎬 Videos', position: 'left'},
          {to: '/learn/notes-downloads', label: '✍️ Notes & Q&A', position: 'left'},
          {to: '/learn/quiz-bank', label: '🧩 Quiz', position: 'left'},
          {to: '/downloads', label: '📥 PDFs', position: 'left'},
          {href: GITHUB_URL, label: 'GitHub', position: 'right'},
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Start here',
            items: [
              {label: '🧭 Orientation', to: '/learn/orientation'},
              {label: '🐍 Python for AI Engineers', to: '/learn/python'},
              {label: '🗺️ Full curriculum', to: '/curriculum'},
            ],
          },
          {
            title: 'Resources',
            items: [
              {label: '📥 Download PDFs', to: '/downloads'},
              {label: 'Python docs', href: 'https://docs.python.org/3/'},
              {label: 'scikit-learn', href: 'https://scikit-learn.org/stable/'},
            ],
          },
          {
            title: 'More',
            items: [{label: 'GitHub', href: GITHUB_URL}],
          },
        ],
        copyright: `© ${new Date().getFullYear()} ARIVU · AI & Data Science Training · ${AUTHOR} · Pondicherry · Villupuram · 8300094669`,
      },
      prism: {
        theme: prismThemes.oneDark,
        darkTheme: prismThemes.oneDark,
        additionalLanguages: [
          'bash',
          'powershell',
          'sql',
          'json',
          'yaml',
          'toml',
          'docker',
          'ini',
          'diff',
        ],
      },
      mermaid: {
        theme: {light: 'base', dark: 'dark'},
        options: {
          themeVariables: {
            primaryColor: '#eef2ff',
            primaryBorderColor: '#6366f1',
            primaryTextColor: '#1e1b4b',
            lineColor: '#6366f1',
            secondaryColor: '#fdf2f8',
            tertiaryColor: '#ecfeff',
            fontFamily: 'Inter, system-ui, sans-serif',
          },
        },
      },
    }),
};

export default config;
