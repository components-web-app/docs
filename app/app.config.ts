export default defineAppConfig({
  ui: {
    variables: {
      dark: {
        foreground: 'var(--color-gray-200)'
      }
    },
    colors: {
      primary: 'teal',
      neutral: 'stone'
    },
    pageSection: {
      slots: {
        description: 'text-base sm:text-lg/8 text-zinc-600 dark:text-zinc-300'
      }
    },
    pageHero: {
      slots: {
        container: 'flex flex-col lg:grid py-8 sm:py-16 lg:py-16 gap-8 sm:gap-y-16',
        title: 'text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-highlighted',
        description: 'mt-6 text-lg sm:text-lg tracking-tight text-zinc-600 dark:text-muted flex justify-center'
      }
    },
    pageCard: {
      slots: {
        leadingIcon: 'size-8 shrink-0'
      }
    },
    // Every page starts at the header's gutter (assets/css/shell.css)
    container: {
      base: 'max-w-none px-(--side) sm:px-(--side) lg:px-(--side)'
    },
    page: {
      slots: {
        root: 'lg:gap-8 lg:grid-cols-8',
        left: 'lg:col-span-2',
        center: 'lg:col-span-6'
      },
      compoundVariants: [{
        left: true,
        right: true,
        class: {
          center: 'lg:col-span-4'
        }
      }]
    },
    contentToc: {
      slots: {
        // On a phone the contents bar stays right below the header as it slides (useSlidingHeader)
        root: 'follow-header -mx-(--side) px-(--side) sm:-mx-(--side) sm:px-(--side) lg:mx-0 lg:px-0 bg-(--cwa-bg)/95 lg:bg-[initial]',
        container: 'pt-3 pb-3 sm:pt-3 sm:pb-3 lg:py-10 border-solid border-(--cwa-line)',
        trigger: 'text-[13px] font-semibold uppercase tracking-[.08em] text-(--cwa-muted) py-2 -mt-0 lg:mb-2 min-h-11 lg:min-h-0',
        link: 'text-sm/5 py-1.5 text-(--cwa-muted) hover:text-(--cwa-text)',
        listWithChildren: 'ms-3.5'
      }
    },
    contentNavigation: {
      slots: {
        list: '-mx-3 -mt-1',
        trigger: 'font-semibold text-(--cwa-text) text-[15px]',
        listWithChildren: 'ms-3 border-s border-(--cwa-line)',
        itemWithChildren: 'data-[state=open]:mb-4',
        link: 'text-[15px]/6 px-3 py-1.5 before:rounded-none'
      },
      variants: {
        active: {
          true: { link: 'text-(--cwa-teal) font-medium' },
          false: { link: 'text-(--cwa-muted) hover:text-(--cwa-text)' }
        }
      },
      compoundVariants: [{
        highlight: true,
        level: true,
        active: true,
        class: { link: 'after:w-0.5 after:-start-[7px] after:rounded-none after:bg-(--cwa-teal)' }
      }]
    },
    contentSurround: {
      slots: {
        root: 'gap-4',
        link: 'rounded-none px-5 py-5 border-(--cwa-line-strong) hover:bg-transparent hover:border-(--cwa-teal-deep)',
        linkLeading: 'rounded-none p-0 mb-2 bg-transparent ring-0 group-hover:bg-transparent',
        linkLeadingIcon: 'size-4 text-(--cwa-muted) group-hover:text-(--cwa-teal)',
        linkTitle: 'text-base font-semibold text-(--cwa-text) group-hover:text-(--cwa-teal)',
        linkDescription: 'text-sm/5 text-(--cwa-muted)'
      }
    },
    pageHeader: {
      slots: {
        root: 'py-8 lg:py-10 border-(--cwa-line)',
        headline: 'mb-3 text-[13px] font-semibold uppercase tracking-[.08em] text-(--cwa-muted)',
        title: 'text-(length:--cwa-h1) leading-[1.1] tracking-[-.02em] text-(--cwa-text)',
        description: 'mt-4 text-lg/7 sm:text-xl/8 text-(--cwa-muted) max-w-(--cwa-measure)'
      }
    },
    pageLinks: {
      slots: {
        title: 'text-[13px] font-semibold uppercase tracking-[.08em] text-(--cwa-muted)',
        link: 'text-sm'
      }
    },
    contentSearchButton: {
      slots: {
        base: 'w-full rounded-none'
      }
    },
    prose: {
      p: { base: 'my-5 leading-(--cwa-leading) max-w-(--cwa-measure)' },
      ul: { base: 'my-5 ps-6 max-w-(--cwa-measure) marker:text-(--cwa-line-bold)' },
      ol: { base: 'my-5 ps-6 max-w-(--cwa-measure) marker:text-(--cwa-muted)' },
      li: { base: 'my-2 leading-(--cwa-leading)' },
      a: { base: 'text-(--cwa-teal) font-medium border-b-0 underline decoration-(--cwa-link-line) decoration-1 underline-offset-[.22em] hover:decoration-(--cwa-teal) hover:decoration-2 has-[>code]:no-underline' },
      strong: { base: 'font-semibold text-(--cwa-text)' },
      code: { base: 'rounded-none px-1.5 py-px text-[.84em] font-normal' },
      h2: { slots: { base: 'text-(length:--cwa-h2) leading-[1.2] tracking-[-.015em] mt-16 mb-5 max-w-(--cwa-measure) text-(--cwa-text)', leading: 'rounded-none' } },
      h3: { slots: { base: 'text-(length:--cwa-h3) leading-snug mt-11 mb-3 max-w-(--cwa-measure) text-(--cwa-text)', leading: 'rounded-none' } },
      h4: { slots: { base: 'text-(length:--cwa-h4) leading-snug mt-8 mb-2 max-w-(--cwa-measure) text-(--cwa-text)' } },
      hr: { base: 'border-(--cwa-line) my-14' },
      blockquote: { base: 'border-s-2 border-(--cwa-line-bold) not-italic text-(--cwa-muted) max-w-(--cwa-measure)' },
      pre: {
        slots: {
          root: 'my-6',
          header: 'rounded-none border-(--cwa-code-line) bg-(--cwa-code-cap) px-4 py-2.5',
          filename: 'text-sm/6 font-medium text-(--cwa-text)',
          copy: 'top-2 end-2 rounded-none',
          base: 'rounded-none border-(--cwa-code-line) bg-(--cwa-code-bg) px-5 py-4 text-[14px]/6 whitespace-pre break-normal [overflow-wrap:normal]'
        }
      },
      codeGroup: {
        slots: {
          root: 'my-6',
          list: 'rounded-none border-(--cwa-code-line) bg-(--cwa-code-cap) p-0 gap-0',
          indicator: 'rounded-none shadow-none bg-transparent border-b-2 border-(--cwa-teal) inset-y-0',
          trigger: 'rounded-none px-4 py-2.5 text-(--cwa-muted) data-[state=active]:text-(--cwa-text) hover:bg-transparent hover:text-(--cwa-text)'
        }
      },
      table: { slots: { root: 'my-6 rounded-none', base: 'rounded-none' } },
      thead: { base: 'bg-(--cwa-panel)' },
      th: { base: 'py-2.5 px-4 text-[13px] font-semibold uppercase tracking-[.06em] text-(--cwa-muted) border-(--cwa-line-strong)' },
      td: { base: 'py-3 px-4 text-[15px]/6 border-(--cwa-line-strong) [&_code]:text-[13px]/5' },
      tr: { base: 'rounded-none' },
      img: { slots: { base: 'rounded-none', zoomedImage: 'rounded-none' } },
      card: { slots: { base: 'rounded-none border-(--cwa-line-strong) bg-transparent', title: 'text-(--cwa-text)', description: 'text-(--cwa-muted)' } },
      callout: {
        slots: {
          base: 'rounded-none border-0 border-s-2 px-5 py-4 my-6 text-[15px]/[1.65] max-w-(--cwa-measure) [&_code]:text-[13px]/5',
          icon: 'size-4 me-2.5 align-[-2px]'
        },
        variants: {
          color: {
            neutral: { base: 'border-0 border-s-2 border-(--cwa-line-bold) bg-(--cwa-panel) text-(--cwa-para)!', icon: 'text-(--cwa-muted)' },
            primary: { base: 'border-0 border-s-2 border-(--cwa-teal-deep) bg-(--cwa-panel) text-(--cwa-para)! [&_code]:text-(--cwa-text)!', icon: 'text-(--cwa-teal)' },
            info: { base: 'border-0 border-s-2 border-(--cwa-teal-deep) bg-(--cwa-panel) text-(--cwa-para)! [&_code]:text-(--cwa-text)! [&_a]:text-(--cwa-teal)!', icon: 'text-(--cwa-teal)!' },
            success: { base: 'border-0 border-s-2 border-(--cwa-teal-deep) bg-(--cwa-panel) text-(--cwa-para)! [&_code]:text-(--cwa-text)! [&_a]:text-(--cwa-teal)!', icon: 'text-(--cwa-teal)!' },
            warning: { base: 'border-0 border-s-2 border-(--cwa-warn) bg-(--cwa-warn-bg) text-(--cwa-para)! [&_code]:text-(--cwa-text)! [&_code]:border-(--cwa-line-strong)! [&_code]:bg-(--cwa-inline-code)! [&_a]:text-(--cwa-teal)!', icon: 'text-(--cwa-warn)!' },
            error: { base: 'border-0 border-s-2 border-(--cwa-bad) bg-(--cwa-panel) text-(--cwa-para)! [&_code]:text-(--cwa-text)! [&_a]:text-(--cwa-teal)!', icon: 'text-(--cwa-bad)!' }
          }
        }
      }
    }
  },
  seo: {
    siteName: 'CWA (Components Web App)'
  },
  footer: {
    credits: 'Copyright © 2026',
    owner: {
      label: 'Silverback Internet Services Limited',
      to: 'https://silverbackwebapps.com'
    },
    // Shown after the main navigation in the footer
    extraLinks: [{
      label: 'Privacy',
      to: '/privacy'
    }, {
      label: 'MIT licence',
      to: 'https://github.com/components-web-app/api-components-bundle/blob/main/LICENSE',
      target: '_blank'
    }, {
      label: 'GitHub',
      to: 'https://github.com/components-web-app',
      target: '_blank'
    }],
    links: [{
      'icon': 'i-simple-icons-instagram',
      'to': 'https://www.instagram.com/cwa.rocks',
      'target': '_blank',
      'aria-label': 'CWA on Instagram'
    }, {
      'icon': 'i-simple-icons-x',
      'to': 'https://x.com/cwa_rocks',
      'target': '_blank',
      'aria-label': 'CWA on X'
    }, {
      'icon': 'i-simple-icons-github',
      'to': 'https://github.com/components-web-app/components-web-app',
      'target': '_blank',
      'aria-label': 'CWA on GitHub'
    }]
  },
  toc: {
    title: 'On this page',
    bottom: {
      title: 'Community',
      // The page adds `/<branch>/content/<file>.md`, the branch of the version being read
      edit: 'https://github.com/components-web-app/docs/edit',
      links: [{
        icon: 'i-heroicons-star',
        label: 'Star on GitHub',
        to: 'https://github.com/components-web-app/components-web-app',
        target: '_blank'
      }]
    }
  }
})
