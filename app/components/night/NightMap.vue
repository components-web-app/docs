<!-- eslint-disable vue/max-attributes-per-line, vue/singleline-html-element-content-newline, vue/html-self-closing, vue/multiline-html-element-content-newline -->
<template>
  <!-- The same diagram twice: wide, and tall for phones. Both are decorative; the figure around them has the description. -->
  <svg class="wide" viewBox="0 0 1200 642" aria-hidden="true">
    <defs><marker id="awide" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1l8 4-8 4" fill="none" stroke="#b3aca2" stroke-width="1.6" /></marker><marker id="bwide" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto"><path d="M0 0l10 5-10 5z" fill="#5eead4" /></marker></defs>
    <rect class="srv" x="270" y="1" width="670" height="400" />
    <text class="t" x="294" y="38">FrankenPHP: one server, built in Go</text>
    <path class="l " d="M171 300H292" marker-end="url(#awide)" />
    <path class="l " d="M474 300H522" marker-end="url(#awide)" />
    <path class="l " d="M684 300H732" marker-end="url(#awide)" />
    <path class="l " d="M916 246H1008" marker-end="url(#awide)" />
    <path class="l " d="M916 351H1008" marker-end="url(#awide)" />
    <path class="l g" d="M875 226V101H686" marker-end="url(#awide)" />
    <path class="l g" d="M294 101H86V224" marker-end="url(#awide)" />
    <path class="l g" d="M780 226V190H604V224" marker-end="url(#awide)" />
    <path class="l " d="M640 376V510" marker-end="url(#awide)" />
    <path class="l back" d="M430 576H384V380" marker-end="url(#bwide)" />
    <rect x="294" y="60" width="390" height="82" />
    <text class="t" x="310" y="90">Mercure hub</text>
    <text x="310" y="114">Sends live changes to open browsers</text>
    <rect x="1" y="226" width="170" height="150" />
    <text class="t" x="17" y="256">Browser</text>
    <text x="17" y="280">Visitors and</text>
    <text x="17" y="300">editors</text>
    <rect x="294" y="226" width="180" height="150" />
    <text class="t" x="310" y="256">Caddy</text>
    <text x="310" y="280">HTTPS, compression</text>
    <text x="310" y="300">and rate limits</text>
    <rect x="524" y="226" width="160" height="150" />
    <text class="t" x="540" y="256">Souin cache</text>
    <text x="540" y="280">Answers first,</text>
    <text x="540" y="300">if it can</text>
    <rect x="734" y="226" width="182" height="150" />
    <text class="t" x="750" y="256">Symfony</text>
    <text x="750" y="280">with API Platform</text>
    <rect class="y" x="750" y="330" width="150" height="32" />
    <text class="yt" x="825.0" y="351">Your PHP classes</text>
    <rect x="1010" y="205" width="189" height="82" />
    <text class="t" x="1026" y="235">PostgreSQL</text>
    <text x="1026" y="259">Content and users</text>
    <rect x="1010" y="310" width="189" height="82" />
    <text class="t" x="1026" y="340">Media</text>
    <text x="1026" y="364">On disk or in a bucket</text>
    <rect x="430" y="512" width="330" height="128" />
    <text class="t" x="446" y="542">Nuxt</text>
    <text x="446" y="566">Renders pages on the server</text>
    <rect class="y" x="446" y="594" width="298" height="32" />
    <text class="yt" x="595.0" y="615">Your Vue files</text>
    <text class="n" x="182" y="290" text-anchor="start">pages</text>
    <text class="n" x="182" y="324" text-anchor="start">/_api</text>
    <text class="n" x="98" y="90" text-anchor="start">live changes</text>
    <text class="n" x="692" y="180" text-anchor="middle">clears what changed</text>
    <text class="n" x="654" y="462" text-anchor="start">pages that aren’t cached</text>
    <text class="n bk" x="368" y="470" text-anchor="end">asks for content,</text>
    <text class="n bk" x="368" y="491" text-anchor="end">back in through Caddy</text>
  </svg>
  <svg class="tall" viewBox="0 0 346 892" aria-hidden="true">
    <defs><marker id="atall" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1l8 4-8 4" fill="none" stroke="#b3aca2" stroke-width="1.6" /></marker><marker id="btall" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto"><path d="M0 0l10 5-10 5z" fill="#5eead4" /></marker></defs>
    <rect class="srv" x="1" y="205" width="344" height="560" />
    <text class="t" x="46" y="725">FrankenPHP</text>
    <text x="46" y="747">One server, built in Go</text>
    <path class="l " d="M70 119V223" marker-end="url(#atall)" />
    <path class="l " d="M205 225V121" marker-end="url(#atall)" />
    <path class="l back" d="M300 119V222" marker-end="url(#btall)" />
    <path class="l " d="M181 303V329" marker-end="url(#atall)" />
    <path class="l " d="M181 429V455" marker-end="url(#atall)" />
    <path class="l g" d="M181 585V611" marker-end="url(#atall)" />
    <path class="l g" d="M46 652H22V121" marker-end="url(#atall)" />
    <path class="l " d="M316 521H331V810" marker-end="url(#atall)" />
    <rect x="1" y="1" width="150" height="118" />
    <text class="t" x="17" y="31">Browser</text>
    <text x="17" y="55">Visitors and</text>
    <text x="17" y="75">editors</text>
    <rect x="186" y="1" width="159" height="118" />
    <text class="t" x="202" y="31">Nuxt</text>
    <text x="202" y="55">Renders pages</text>
    <rect class="y" x="202" y="73" width="127" height="32" />
    <text class="yt" x="265.5" y="94">Your Vue files</text>
    <rect x="46" y="225" width="270" height="78" />
    <text class="t" x="62" y="255">Caddy</text>
    <text x="62" y="279">HTTPS, compression, rate limits</text>
    <rect x="46" y="331" width="270" height="98" />
    <text class="t" x="62" y="361">Souin cache</text>
    <text x="62" y="385">Answers first, if it can.</text>
    <text x="62" y="405">Publishing clears what changed</text>
    <rect x="46" y="457" width="270" height="128" />
    <text class="t" x="62" y="487">Symfony</text>
    <text x="62" y="511">with API Platform</text>
    <rect class="y" x="62" y="539" width="238" height="32" />
    <text class="yt" x="181.0" y="560">Your PHP classes</text>
    <rect x="46" y="613" width="270" height="78" />
    <text class="t" x="62" y="643">Mercure hub</text>
    <text x="62" y="667">Live changes to open browsers</text>
    <rect x="1" y="812" width="344" height="78" />
    <text class="t" x="17" y="842">PostgreSQL and media</text>
    <text x="17" y="866">Content, users and files</text>
    <text class="n" x="78" y="155" text-anchor="start">pages</text>
    <text class="n" x="78" y="175" text-anchor="start">/_api</text>
    <text class="n" x="197" y="155" text-anchor="end">if not</text>
    <text class="n" x="197" y="175" text-anchor="end">cached</text>
    <text class="n bk" x="288" y="155" text-anchor="end">asks for</text>
    <text class="n bk" x="288" y="175" text-anchor="end">content</text>
  </svg>
</template>
