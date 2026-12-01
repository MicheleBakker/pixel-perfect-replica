# Perfect Skin by Michele

Luxe Nederlandstalige, statisch te publiceren salonwebsite. React, Vite, Tailwind CSS v4 en de TanStack Start-router van de Lovable-basis. Geen database, login, online reserveringssysteem, serverfunctie of betaalde API. De productiepagina wordt tijdens het bouwen vooraf naar HTML gerenderd; op Cloudflare Pages draait geen server.

## Lokaal starten

Gebruik Node.js 22.12 of nieuwer en npm.

```sh
npm install
npm run dev
```

## Gegevens bijwerken

- `src/lib/salon.ts`: WhatsApp, telefoon, e-mail, Instagram (volledige https-URL), adres, boekingspagina, openingstijden en persoonlijke foto.
- Afspraken: alle knoppen "Maak een afspraak" en "Afspraak aanvragen" openen de Salonized-boekingspagina `https://perfectskinbymichele.salonized.com/widget_bookings/new`, ingesteld als de centrale `booking`-waarde in `src/lib/salon.ts`. Ontbreekt die waarde, dan meldt de site dat afspraken nog niet beschikbaar zijn.
- Telefoon en WhatsApp: wijzig uitsluitend de centrale `phone`-waarde in `src/lib/salon.ts`. Deze staat op `06 22863731`; de internationale WhatsApp-bestemming `31622863731` wordt automatisch daarvan afgeleid. WhatsApp staat alleen als losse contactlink en vult het algemene bericht in.
- `src/lib/treatments.ts`: beschrijvingen, prijzen en behandeltijden. Deze laatste twee blijven leeg totdat de echte waarden bekend zijn.
- `src/assets/`: tijdelijke, gegenereerde sfeerfoto's. Geen echte behandelresultaten en geen portret van Michele. Vervang de bestanden of imports voor eigen foto's. Voor een persoonlijk portret kun je een lokaal bestand in `public/images/` zetten en het pad daarvan als `michelePhoto` invullen. Pas na echte resultaatfoto's ook de bijbehorende sfeerbeeldlabels aan.
- `src/styles.css`: centrale huisstijl en mobiele vormgeving.
- `src/routes/index.tsx`: alle teksten, SEO en paginaonderdelen.

## Publicatie via GitHub en Cloudflare Pages Free

1. Bewaar deze broncode in een eigen nieuwe GitHub-repository. Voeg geen `node_modules`, `dist`, `.output`, `.git` uit andere projecten of geheimen toe.
2. Open Cloudflare → Workers & Pages → Create application → Pages → Connect to Git.
3. Selecteer uitsluitend de nieuwe repository en gewenste branch.
4. Gebruik framework **React + Vite** (of **None** als die optie ontbreekt), build command **`npm run build`**, output directory **`dist`**.
5. Stel eventueel `NODE_VERSION` in op `22`. Er zijn geen API-sleutels of andere omgevingsvariabelen nodig; stel geen Lovable-sandboxvariabelen in.
6. Publiceer en controleer de homepage, mobiele navigatie, de boekingsknoppen en de contactlinks.

`npm run build` voert ook de automatische `postbuild` uit. Buiten Lovable is Nitro uitgeschakeld: TanStack rendert de homepage tijdens het bouwen via de aanroepbare server-entry naar `.output/public`. De export controleert de homepage en kopieert uitsluitend die statische inhoud naar `dist`, waarbij de tijdelijke serveruitvoer wordt verwijderd. De export maakt ook `sitemap.xml` aan en voegt die toe aan `robots.txt`. Wijzig bij een verhuizing de openbare URL in `src/lib/salon.ts`. Upload alleen `dist`. Lovable behoudt intern zijn eigen voorbeeldweergave-indeling. Stel op Cloudflare geen `LOVABLE_SANDBOX` of `DEV_SERVER__PROJECT_PATH` in. Google Fonts is een gratis, optionele lettertypebron; de pagina heeft lokale systeemlettertype-fallbacks.

Geen bestaande externe projecten zijn aangepast of verbonden. Er is nog niets gepubliceerd. De zelfstandige productiebuild is op 17 november 2026 buiten de Lovable-preview getest met Node 22: de opdracht eindigt met exitcode 0, rendert `/` en maakt `dist/index.html`. De statische website is daarna op desktop en mobiel gecontroleerd. De daadwerkelijke Cloudflare-deploy moet nog in Cloudflare worden bevestigd.

Deze controle gebruikte een geïsoleerde bronkopie en een kopie van de geïnstalleerde afhankelijkheden, zonder Lovable-omgevingsvariabelen. Een volledig nieuwe `npm install` kon hier niet worden bevestigd; de poging liep vast bij het ophalen van pakketten. De geslaagde buildcontrole bevestigt dus de server-entry, prerender en export, niet een verse installatie op Cloudflare.

### Opgeloste buildfout

De eerdere expliciete Nitro `node-server`-instelling startte tijdens prerender een luisterende server en exporteerde `{}`. De prerenderadapter verwachtte een object met `fetch`, waardoor `server.fetch is not a function` ontstond en de opdracht bleef hangen. De externe statische build gebruikt nu rechtstreeks TanStack; de eigen server-entry behoudt zijn foutafhandeling en geeft de getypeerde TanStack-argumenten door. Er wordt geen geforceerde procesafsluiting gebruikt.

## Controles

```sh
npm test
```

Tests controleren onder andere alle openingstijden, het echte WhatsApp-nummer, de Salonized-boekingspagina, de veilige afhandeling van ontbrekende configuratie en de exacte berichten. Alle afspraakknoppen en de contactlinks zijn op desktop en mobiel gecontroleerd.
