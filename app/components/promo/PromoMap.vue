<!-- eslint-disable vue/max-attributes-per-line, vue/singleline-html-element-content-newline, vue/html-self-closing, vue/multiline-html-element-content-newline, vue/html-indent -->
<template>
  <!-- How a request goes through the stack: wide, and tall for phones. Both are decorative; the figure around them has the description. -->
<svg class="wide" viewBox="0 0 1340 700" aria-hidden="true">
<defs>
<marker id="h1w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
<path d="M1 1l8 4-8 4" fill="none" style="stroke: var(--cwa-para)" stroke-width="1.6" />
</marker>
<marker id="h2w" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto-start-reverse">
<path d="M0 0l10 5-10 5z" style="fill: var(--cwa-teal)" />
</marker>
</defs>
<rect class="cad" x="250" y="80" width="560" height="410" />
<text class="t" x="268" y="114">Caddy</text>
<text class="s" x="268" y="140">One Go program: HTTPS, compression and rate limits</text>
<rect class="b" x="1" y="280" width="170" height="110" />
<text class="t" x="19" y="314">Browser</text>
<text class="s" x="19" y="340">Visitors and editors</text>
<rect class="tile" x="586" y="170" width="200" height="84" />
<text class="t" x="604" y="204">Mercure</text>
<text class="s" x="604" y="230">Live updates</text>
<rect class="tile" x="274" y="296" width="200" height="84" />
<text class="t" x="292" y="330">Souin</text>
<text class="s" x="292" y="356">The cache</text>
<rect class="tile" x="586" y="296" width="200" height="84" />
<text class="t" x="604" y="330">FrankenPHP</text>
<text class="s" x="604" y="356">Runs PHP</text>
<rect class="b" x="890" y="240" width="236" height="196" />
<text class="t" x="908" y="274">Your Symfony app</text>
<text class="s" x="908" y="300">API Platform and CWA</text>
<rect class="y" x="908" y="384" width="200" height="34" />
<text class="yt" x="1008.0" y="407">Your PHP classes</text>
<rect class="b" x="1162" y="290" width="150" height="90" />
<text class="t" x="1180" y="324">PostgreSQL</text>
<text class="s" x="1180" y="350">and media</text>
<rect class="b" x="274" y="566" width="320" height="130" />
<text class="t" x="292" y="600">Nuxt</text>
<text class="s" x="292" y="626">Renders pages on the server</text>
<rect class="y" x="292" y="644" width="284" height="34" />
<text class="yt" x="434.0" y="667">Your Vue files</text>
<path class="l " d="M171 338H272" marker-end="url(#h1w)" />
<text class="n " x="222" y="324" text-anchor="middle">pages, /_api</text>
<path class="l g" d="M586 212H90V278" marker-end="url(#h1w)" />
<text class="n " x="182" y="198" text-anchor="middle">live updates</text>
<path class="l " d="M474 338H584" marker-end="url(#h1w)" />
<text class="n " x="529" y="324" text-anchor="middle">if not cached</text>
<path class="l " d="M786 338H888" marker-end="url(#h1w)" />
<text class="n " x="837" y="324" text-anchor="middle">runs</text>
<path class="l " d="M1126 338H1160" marker-end="url(#h1w)" />
<path class="l g" d="M1040 240V212H788" marker-end="url(#h1w)" />
<text class="n " x="914" y="198" text-anchor="middle">sends live updates</text>
<path class="l g" d="M890 276H374V294" marker-end="url(#h1w)" />
<text class="n " x="480" y="266" text-anchor="middle">clears what changed</text>
<path class="l " d="M320 380V564" marker-end="url(#h1w)" />
<text class="n " x="306" y="528" text-anchor="end">pages that aren’t cached</text>
<path class="l me" d="M440 564V382" marker-end="url(#h2w)" />
<text class="n k" x="456" y="528" text-anchor="start">asks for content, back through Caddy</text>
</svg>
<svg class="tall" viewBox="0 0 352 804" aria-hidden="true">
<defs>
<marker id="h1t" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
<path d="M1 1l8 4-8 4" fill="none" style="stroke: var(--cwa-para)" stroke-width="1.6" />
</marker>
<marker id="h2t" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto-start-reverse">
<path d="M0 0l10 5-10 5z" style="fill: var(--cwa-teal)" />
</marker>
</defs>
<rect class="b" x="0" y="0" width="350" height="84" />
<text class="t" x="18" y="34">Browser</text>
<text class="s" x="18" y="60">Visitors and editors</text>
<rect class="cad" x="0" y="160" width="350" height="310" />
<text class="t" x="18" y="194">Caddy</text>
<text class="s" x="18" y="220">One Go program</text>
<rect class="tile" x="40" y="240" width="130" height="84" />
<text class="t" x="58" y="274">Souin</text>
<text class="s" x="58" y="300">The cache</text>
<rect class="tile" x="200" y="240" width="134" height="84" />
<text class="t" x="218" y="274">Mercure</text>
<text class="s" x="218" y="300">Live updates</text>
<rect class="tile" x="40" y="370" width="130" height="84" />
<text class="t" x="58" y="404">FrankenPHP</text>
<text class="s" x="58" y="430">Runs PHP</text>
<rect class="b" x="150" y="530" width="200" height="170" />
<text class="t" x="168" y="564">Your Symfony app</text>
<text class="s" x="168" y="590">API Platform and CWA</text>
<rect class="y" x="168" y="648" width="164" height="34" />
<text class="yt" x="250.0" y="671">Your PHP classes</text>
<rect class="b" x="0" y="530" width="130" height="170" />
<text class="t" x="18" y="564">Nuxt</text>
<text class="s" x="18" y="590">Renders</text>
<text class="s" x="18" y="612">pages</text>
<rect class="y" x="18" y="648" width="94" height="34" />
<text class="yt" x="65.0" y="671">Vue files</text>
<rect class="b" x="150" y="730" width="200" height="70" />
<text class="t" x="168" y="764">PostgreSQL</text>
<text class="s" x="168" y="790">and media</text>
<path class="l " d="M250 700V728" marker-end="url(#h1t)" />
<path class="l " d="M105 84V238" marker-end="url(#h1t)" />
<text class="n " x="115" y="130" text-anchor="start">pages, /_api</text>
<path class="l g" d="M267 240V86" marker-end="url(#h1t)" />
<text class="n " x="257" y="160" text-anchor="end">live updates</text>
<path class="l " d="M105 324V368" marker-end="url(#h1t)" />
<path class="l " d="M160 454V528" marker-end="url(#h1t)" />
<text class="n " x="150" y="500" text-anchor="end">runs</text>
<path class="l g" d="M185 528V300H172" marker-end="url(#h1t)" />
<text class="n " x="195" y="392" text-anchor="start">clears what</text>
<text class="n " x="195" y="414" text-anchor="start">changed</text>
<path class="l g" d="M300 528V326" marker-end="url(#h1t)" />
<text class="n " x="290" y="506" text-anchor="end">live updates</text>
<path class="l me" d="M38 282H20V528" marker-end="url(#h2t)" marker-start="url(#h2t)" />
<text class="n k" x="30" y="494" text-anchor="start">pages,</text>
<text class="n k" x="30" y="516" text-anchor="start">content</text>
</svg>
</template>
