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

# AI-gebruik

1. De specificatie is door een AI laten analyseren op onduidelijkheden en ontbrekende regels. Feedback moest per regel worden gegeven; het project zelf bleef ongewijzigd.
2. Een 16x16-pixelrooster is laten maken met JavaScript in de sectie `speelveld`.
3. Linkermuisklik is ingericht om een zwarte pixel toe te voegen en rechtermuisklik om een witte pixel toe te voegen.
4. Het tekenen en wissen is uitgebreid zodat wijzigingen ook mogelijk zijn door te klikken en te slepen.
5. Een layout gebaseerd op een bijgevoegde afbeelding is laten toevoegen aan de HTML en CSS van de sectie `speelveld`.
6. De nieuwe layout is beperkt tot de sectie van de pixel editor; de oorspronkelijke layout en grid zijn behouden.
7. De oorspronkelijke layout is teruggezet volgens de beslissingsregel in `docs/beslissingen/0001-layout.md`.
8. De nieuwe feature is buiten die oorspronkelijke layout geplaatst.
9. Het kleurbestand is verkleind zodat het binnen het vierkant paste.
10. De muisklikinteractie is vervangen door tools: tekenen na het kiezen van pencil en wissen na het kiezen van erase.
11. De JavaScript-functies voor deze tools zijn verplaatst naar het aparte bestand `tools.js`.
12. Browsertests voor de functies in `tools.js` zijn laten maken in `tests/test.js`.
13. De delete-knop is aangepast zodat alle velden in de grid wit worden.
14. Tests voor het wissen van alle gridvelden zijn toegevoegd.
15. De color button en input button zijn uit de pixel editor verwijderd en de layout is daarop aangepast.
16. De browsertests in `tests/test.js` zijn aangepast zodat ze functioneel bleven werken.
17. De foutmelding `ReferenceError: document is not defined` is opgelost door de tests geschikt te maken voor de bestaande browseromgeving.
18. De knop `endless runner` is laten werken: na een klik verschijnt een leeg, wit vierkant met de naam `ENDLESS RUNNER` erboven.
19. Het vierkant van de endless runner heeft geen gridlijnen meer gekregen.
20. Twee zwarte balken zijn toegevoegd aan het witte speelveld.
21. Die zwarte balken zijn exact in hun beoogde posities aan beide kanten geplaatst.
22. Een rood vierkant is als eerste spelobject aan het witte speelveld toegevoegd.
23. Blauwe balken zijn als obstakels aan het witte speelveld toegevoegd.
24. Het witte speelveld is aangepast zodat het consistent werd met de regels in `docs/specificatie.md`.
25. De blauwe obstakels zijn beperkt tot de grenzen van het witte vierkant.
26. Het spel is volledig laten aanpassen op basis van de regels in `docs/specificatie.md`.
27. De blauwe balken en het rode vierkant zijn verwijderd; de scene is opnieuw gebaseerd op de specificatieregels.
28. De knoppen van de pixel editor hebben een paarse/gekleurde achtergrond gekregen.
29. De tekst van brush, eraser en delete is vervangen door passende iconen.
30. De knopachtergrond is ingesteld op `#a3aeec`.
31. De zwarte balken bij de endless runner zijn verwijderd.
32. De app is aangepast voor compatibiliteit met moderne browsers, met terugval voor ontbrekende Pointer Events, CSS Grid en `aspect-ratio`.
33. Onjuiste kleurcodes geven een foutmelding onder de inputvelden en stellen de gekozen kleur in op zwart.
34. De speler kan naast links en rechts ook naar boven en beneden bewegen met de pijltjestoetsen.
35. Achtergrond, personage en gekozen kleur worden na het herladen van de app behouden via browseropslag.
36. De app is aangepast voor gebruik op een gsm, inclusief touchbesturing en een mobiele lay-out.
37. Alle tests zijn laten controleren en laten slagen zonder wijzigingen aan de appcode buiten de testwerkzaamheden.