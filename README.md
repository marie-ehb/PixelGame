<!-- Daarna: hoe je het project start en de tests uitvoert, de kaart van je project, je bronnen (elke library, elk asset en elke tutorial, met de licentie en een link) en een sectie AI-gebruik. -->

# PixelGame
De gebruiker creëert een personage en achtergrond met pixel art en het programma genereert een simpel speelveld waarbij de gebruiker de personage kan bewegen.

# Voor wie?
Voor mensen die geïntroduceerd willen zijn tot het ontwikkelen van games. 

# waarom
Een portfolioproject om vaardigheid in AI te laten zien. 

# Het sterke punt
De gebruiker krijgt live feedback op de afbeeldingen die hij/zij maakt. 

# online versie
[PixelGame](marie-ehb.github.io/PixelGame/code/)

# Browsercompatibiliteit
De app is bedoeld voor moderne versies van Chrome, Firefox, Safari en Edge.
De editor valt terug op muis- en touchgebeurtenissen als Pointer Events ontbreken,
en de lay-out bevat terugvalstijlen voor browsers zonder CSS Grid of `aspect-ratio`.
Ondersteuning voor iedere historische browser is niet gegarandeerd.

# De kaart van het project
└─ PixelGame/
   ├─ .github/
   │  ├─ skills/
   ├─ code/
   │  ├─ index.html
   │  ├─ pixelGrid.js
   │  ├─ runner.js
   │  ├─ style.css
   │  └─ tools.js
   ├─ docs/
   │  ├─ beslissingen/
   │  │  ├─ 0001-layout.md
   │  │  ├─ 0002-afbeelding.md
   │  │  └─ 0003-browser.md
   │  └─ specificatie.md
   ├─ tests/
   │  └─ test.js
   ├─ .gitignore
   ├─ AGENTS.md
   ├─ LICENSE
   └─ README.md

# Het project starten
Het project start je door op `code/index.html` te drukken.

# De tests uitvoeren
De tests worden in de browser uitgevoerd via `code/index.html`.