<script setup lang="ts">
// The footer on every page: a directory of the site, the docs and the project (footerColumns in
// utils/site.ts), then the logo, the copyright, who made it and the accounts we have.
const { footer } = useAppConfig()
</script>

<template>
  <footer class="site-footer">
    <div class="inner">
      <nav
        class="cols"
        aria-label="Footer"
      >
        <div
          v-for="column in footerColumns"
          :key="column.heading"
          class="col"
        >
          <h2>{{ column.heading }}</h2>
          <ul>
            <li
              v-for="link in column.links"
              :key="link.to"
            >
              <SiteFooterLink :link="link" />
            </li>
          </ul>
        </div>
      </nav>

      <div class="base">
        <NuxtLink
          to="/"
          class="logo"
          aria-label="CWA home"
        >
          <svg
            viewBox="0 0 906 260"
            width="70"
            height="20"
            aria-hidden="true"
          ><path
            transform="translate(-181 -185)"
            fill-rule="evenodd"
            d="M411,232.558892 L311.990506,315.54434 L395.186608,414.582148 C395.083121,414.669432 394.979462,414.756587 394.875631,414.843614 C340.020479,460.820814 258.000365,453.391191 211.678578,398.249085 C165.356791,343.10698 172.27445,261.133586 227.129601,215.156386 C281.984753,169.179186 364.004868,176.608809 410.326654,231.750915 C410.552367,232.019606 410.776815,232.288934 411,232.558892 Z M731,444.98882 L606.047047,318.63887 L482,444.072786 L482,186 L731,186 L731,444.98882 Z M784,445 L935,186 L1087,445 L784,445 Z"
          /></svg>
        </NuxtLink>
        <p class="owner">
          {{ footer.credits }}
          <a :href="footer.owner.to">{{ footer.owner.label }}</a>
        </p>
        <p class="made">
          Proudly made by
          <a
            href="https://silverbackwebapps.com/"
            aria-label="Silverback Web Apps"
          >
            <SvgoLogoSwa
              :font-controlled="false"
              aria-hidden="true"
            />
          </a>
        </p>
        <div class="social">
          <UButton
            v-for="link of footer.links"
            :key="link.to"
            v-bind="{ color: 'neutral', variant: 'ghost', ...link }"
          />
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  padding: 64px 0 28px;
  border-top: 1px solid var(--cwa-section-rule);
  color: var(--shell-muted);
  font-size: 14px;
  line-height: 20px;
}
.inner {
  padding: 0 var(--side);
}
.cols {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 40px 32px;
}
h2 {
  margin: 0 0 14px;
  font-size: 13px;
  font-weight: 600;
  line-height: 18px;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: var(--shell-text);
}
ul {
  display: grid;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.col a {
  display: inline-block;
  padding: 5px 0;
  color: var(--shell-muted);
  text-decoration: none;
}
.base {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  margin-top: 56px;
  padding-top: 24px;
  border-top: 1px solid var(--shell-line);
}
.logo {
  display: block;
  padding: 6px 0;
}
.logo svg {
  display: block;
  fill: var(--shell-text);
}
.owner {
  margin: 0;
  font-size: 13px;
  line-height: 18px;
  color: var(--shell-muted);
  white-space: nowrap;
}
.owner a {
  color: inherit;
  text-decoration: none;
  text-underline-offset: .2em;
}
.owner a:hover,
.owner a:focus-visible {
  text-decoration: underline;
}
.made {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 13px;
  line-height: 18px;
  white-space: nowrap;
}
.made a {
  display: block;
  padding: 6px 0;
}
/* The logo is drawn white: it takes the footer's text colour, so it reads on the light docs footer too */
.made svg {
  display: block;
  width: auto;
  height: 22px;
  color: var(--shell-text);
}
.made svg :deep(g[fill]:not([fill="none"])) {
  fill: currentColor;
}
.made a:hover svg,
.made a:focus-visible svg {
  color: var(--shell-teal);
}
.social {
  display: flex;
  gap: 2px;
  margin-left: auto;
}

@media (max-width: 1119px) {
  .cols {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 520px) {
  .site-footer {
    padding-top: 48px;
  }
  /* Two columns, each group kept whole and the groups packed down them in order, so the footer stays short */
  .cols {
    display: block;
    columns: 2;
    column-gap: 24px;
  }
  .col {
    break-inside: avoid;
    padding-bottom: 32px;
  }
  .base {
    align-items: flex-start;
    flex-direction: column;
    margin-top: 8px;
  }
  .social {
    margin-left: -8px;
  }
}
</style>
