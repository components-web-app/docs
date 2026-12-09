<!-- eslint-disable vue/max-attributes-per-line, vue/singleline-html-element-content-newline, vue/html-self-closing, vue/multiline-html-element-content-newline -->
<template>
  <!-- The same diagram twice: wide, and tall for phones. Both are decorative; the figure around them has the description. -->
  <svg class="wide" viewBox="0 0 1200 680" aria-hidden="true">
    <defs><marker id="awide" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1l8 4-8 4" fill="none" stroke="#b3aca2" stroke-width="1.6" /></marker><marker id="bwide" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto"><path d="M0 0l10 5-10 5z" fill="#5eead4" /></marker></defs>
    <rect class="srv" x="236" y="1" width="778" height="440" />
    <text class="t" x="260" y="38">One container</text>
    <rect class="cad" x="260" y="60" width="470" height="356" />
    <text class="t" x="284" y="93">Caddy: one Go program</text>
    <text x="284" y="117">HTTPS, compression and rate limits</text>
    <path class="l " d="M151 346H282" marker-end="url(#awide)" />
    <path class="l " d="M464 346H524" marker-end="url(#awide)" />
    <path class="l " d="M706 346H776" marker-end="url(#awide)" />
    <path class="l " d="M990 281H1038" marker-end="url(#awide)" />
    <path class="l " d="M990 375H1038" marker-end="url(#awide)" />
    <path class="l g" d="M878 240V181H708" marker-end="url(#awide)" />
    <path class="l g" d="M284 181H76V288" marker-end="url(#awide)" />
    <path class="l g" d="M778 262H374V298" marker-end="url(#awide)" />
    <path class="l " d="M420 392V548" marker-end="url(#awide)" />
    <path class="l back" d="M340 614H304V396" marker-end="url(#bwide)" />
    <rect x="1" y="290" width="150" height="112" />
    <text class="t" x="17" y="320">Browser</text>
    <text x="17" y="344">Visitors and</text>
    <text x="17" y="364">editors</text>
    <rect x="284" y="140" width="422" height="82" />
    <text class="t" x="300" y="170">Mercure</text>
    <text x="300" y="194">Live updates to open browsers</text>
    <rect x="284" y="300" width="180" height="92" />
    <text class="t" x="300" y="330">Souin</text>
    <text x="300" y="354">Cache: answers first</text>
    <rect x="526" y="300" width="180" height="92" />
    <text class="t" x="542" y="330">FrankenPHP</text>
    <text x="542" y="354">Runs PHP</text>
    <rect x="778" y="240" width="212" height="176" />
    <text class="t" x="794" y="270">Your Symfony app</text>
    <text x="794" y="294">with API Platform</text>
    <text x="794" y="314">and CWA</text>
    <rect class="y" x="794" y="370" width="180" height="32" />
    <text class="yt" x="884.0" y="391">Your PHP classes</text>
    <rect x="1040" y="240" width="159" height="82" />
    <text class="t" x="1056" y="270">PostgreSQL</text>
    <text x="1056" y="294">Content, users</text>
    <rect x="1040" y="334" width="159" height="82" />
    <text class="t" x="1056" y="364">Media</text>
    <text x="1056" y="388">Disk or bucket</text>
    <rect x="340" y="550" width="330" height="128" />
    <text class="t" x="356" y="580">Nuxt</text>
    <text x="356" y="604">Renders pages on the server</text>
    <rect class="y" x="356" y="632" width="298" height="32" />
    <text class="yt" x="505.0" y="653">Your Vue files</text>
    <text class="n" x="162" y="336" text-anchor="start">pages</text>
    <text class="n" x="162" y="370" text-anchor="start">/_api</text>
    <text class="n" x="88" y="170" text-anchor="start">live updates</text>
    <text class="n" x="494" y="336" text-anchor="middle">/_api</text>
    <text class="n" x="753" y="336" text-anchor="middle">runs</text>
    <text class="n" x="540" y="254" text-anchor="middle">clears what changed</text>
    <text class="n" x="434" y="500" text-anchor="start">pages that aren’t cached</text>
    <text class="n bk" x="290" y="490" text-anchor="end">asks for content,</text>
    <text class="n bk" x="290" y="511" text-anchor="end">back in through Caddy</text>
  </svg>
  <svg class="tall" viewBox="0 0 346 862" aria-hidden="true">
    <defs><marker id="atall" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1l8 4-8 4" fill="none" stroke="#b3aca2" stroke-width="1.6" /></marker><marker id="btall" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto"><path d="M0 0l10 5-10 5z" fill="#5eead4" /></marker></defs>
    <rect class="srv" x="1" y="205" width="344" height="527" />
    <text class="t" x="80" y="231">One container</text>
    <rect class="cad" x="34" y="245" width="290" height="293" />
    <text class="t" x="46" y="275">Caddy: one Go program</text>
    <text x="46" y="299">HTTPS, compression and rate limits</text>
    <path class="l " d="M70 119V243" marker-end="url(#atall)" />
    <path class="l " d="M217 245V121" marker-end="url(#atall)" />
    <path class="l back" d="M300 119V242" marker-end="url(#btall)" />
    <path class="l " d="M242 418V444" marker-end="url(#atall)" />
    <path class="l " d="M242 524V582" marker-end="url(#atall)" />
    <path class="l g" d="M106 584V526" marker-end="url(#atall)" />
    <path class="l g" d="M46 485H18V121" marker-end="url(#atall)" />
    <path class="l " d="M181 712V780" marker-end="url(#atall)" />
    <rect x="1" y="1" width="150" height="118" />
    <text class="t" x="17" y="31">Browser</text>
    <text x="17" y="55">Visitors and</text>
    <text x="17" y="75">editors</text>
    <rect x="186" y="1" width="159" height="118" />
    <text class="t" x="202" y="31">Nuxt</text>
    <text x="202" y="55">Renders pages</text>
    <rect class="y" x="202" y="73" width="127" height="32" />
    <text class="yt" x="265.5" y="94">Your Vue files</text>
    <rect x="46" y="320" width="266" height="98" />
    <text class="t" x="62" y="350">Souin</text>
    <text x="62" y="374">Cache: answers first, if it can.</text>
    <text x="62" y="394">Publishing clears what changed</text>
    <rect x="46" y="446" width="118" height="78" />
    <text class="t" x="62" y="476">Mercure</text>
    <text x="62" y="500">Live updates</text>
    <rect x="172" y="446" width="140" height="78" />
    <text class="t" x="188" y="476">FrankenPHP</text>
    <text x="188" y="500">Runs PHP</text>
    <rect x="34" y="584" width="290" height="128" />
    <text class="t" x="50" y="614">Your Symfony app</text>
    <text x="50" y="638">with API Platform and CWA</text>
    <rect class="y" x="50" y="666" width="258" height="32" />
    <text class="yt" x="179.0" y="687">Your PHP classes</text>
    <rect x="1" y="782" width="344" height="78" />
    <text class="t" x="17" y="812">PostgreSQL and media</text>
    <text x="17" y="836">Content, users and files</text>
    <text class="n" x="78" y="155" text-anchor="start">pages</text>
    <text class="n" x="78" y="175" text-anchor="start">/_api</text>
    <text class="n" x="209" y="155" text-anchor="end">if not</text>
    <text class="n" x="209" y="175" text-anchor="end">cached</text>
    <text class="n bk" x="288" y="155" text-anchor="end">asks for</text>
    <text class="n bk" x="288" y="175" text-anchor="end">content</text>
    <text class="n" x="252" y="566" text-anchor="start">runs</text>
  </svg>
</template>
