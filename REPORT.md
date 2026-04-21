# 📌 Rättningsrapport – fed25s-the-auction-retry-betatradera

## 🎯 Uppgiftens Krav:
# Gruppuppgift - Auktionsapplikation

Ni skall skapa en auktion-applikation med hjälp av websockets. En användare skall kunna registrera sig på sidan och sedan kunna skapa en (eller flera) auktion(er). En auktion är en sida som använder sig av websockets för att skicka bud och hålla reda på när auktionen går ut. 

En användare måste vara inloggad för att kunna använda någon del av systemet.

## Api:t

Ni skall bygga ett api med hjälp av node.js och express. Denna gång skall ni implementera websocket för att skapa en realtidskommunikation mellan servern och klienten. 

Api:t skall ta emot anrop för att skapa en auktion och kunna ta emot bud samt hålla reda på när auktionen är slut och vem som vann.  

En användare skall kunna logga in. Detta betyder att ni behöver lagra användare i databasen så att ni kan slå upp dessa och logga in vid behov. 

Ni behöver även kunna registrera användare. 

## Klienten

Det finns ett projekt för er frontend i denna mall. Ni behöver göra det minsta möjliga i detta projekt för att få er auktions-site att fungera. 

Klienten behöver även ha funktioner för att registrera användare och logga in användare. 

## Betyg G

- Ett api med node.js och express
- Websockets är implementerat
- Bra kodstruktur för websockets
- Hantering av rum för websockets
- En användare kan skapa en auktion
- En användare kan lägga bud på en auktion (inte sin egen dock)
- En användare kan se information om pågående auktion genom att gå in på auktions-sidan.
- Inloggning av användare med hjälp av cookies
- Registering av användare

Om ca 85% av kraven är uppfyllda anses uppgiften vara godkänd. 
Om ett bra försök har gjorts för att implementera inloggning räcker det. Denna klass är frontendutvecklare, inte backendutvecklare. 

## 🔍 ESLint-varningar:
- /app/repos/fed25s-the-auction-retry-betatradera/frontend/src/ts/components/auctionCard.ts - no-unused-vars - 'auctionItem' is defined but never used.,no-unused-vars - 'auctionItem' is defined but never used.
- /app/repos/fed25s-the-auction-retry-betatradera/frontend/src/ts/components/auctionDetail.ts - no-console - Unexpected console statement.,no-console - Unexpected console statement.
- /app/repos/fed25s-the-auction-retry-betatradera/frontend/src/ts/utils/socketEvents.ts - no-console - Unexpected console statement.,no-console - Unexpected console statement.,no-console - Unexpected console statement.

## 🏆 **Betyg: IG**
📌 **Motivering:** Helhetsintrycket är att ni har en fungerande backend med Express + Mongoose och en tydlig Socket.IO-lösning för realtidsbud (events, rumshantering och broadcast av uppdateringar). Ni har även registrering och inloggning med cookie-baserat upplägg, samt stöd för att skapa auktioner och försöka avsluta dem och utse vinnare.

Trots detta landar bedömningen i IG eftersom minst två centrala G-krav inte är tillräckligt säkrade/uppfyllda i den kod som faktiskt används av servern:
1) Kravet “En användare måste vara inloggad för att kunna använda någon del av systemet.” uppfylls inte konsekvent: i den router som importeras i `index.mts` (`auctionRoutes.mts`) är `GET /auctions` och `GET /auctions/:id` öppna (saknar `authMiddleware`). Det finns en annan routerfil som verkar kräva auth, men den används inte, vilket gör att kravet faller i praktiken.
2) Kravet “En användare kan lägga bud på en auktion (inte sin egen dock)” är inte tydligt garanterat i backend. Om detta inte blockeras server-side (och bara ev. i frontend) så uppfylls inte kravet, eftersom klienten inte kan vara den enda kontrollen.

Utifrån kursens G-kriterier (och att skalan bara är IG/G) räcker dessa kravglapp för att inte kunna sätta G ännu, även om mycket av funktionaliteten är på plats och nära godkänt.

💡 **Förbättringsförslag:**  
För att nå G (prioriterat):
- Gör auth konsekvent för hela systemet enligt kravet: lägg `authMiddleware` även på `GET /auctions` och `GET /auctions/:id` (eller byt till den router som redan kräver auth) och ta bort duplicerade/konfliktande routerfiler (`auctionRouter.mts` vs `auctionRoutes.mts`) så att ni bara har en källa.
- Implementera och verifiera server-side-regeln “inte buda på sin egen auktion”: jämför budgivarens userId (från token/middleware) med `auction.createdBy` och returnera/emit:a fel om de matchar.

Säkerhet och API-kvalitet (starkt rekommenderat):
- Sätt login-cookien säkert: i `loginRouter` används `httpOnly: false` vilket är ett säkerhetsproblem. Använd `httpOnly: true` och komplettera med `sameSite` och `secure` (i prod). Gör cookie-inställningarna konsekventa mellan login/logout.
- Rätta statuskoder vid inloggning: felaktiga credentials ska ge 401/403, inte 500. Separera “förväntade” auth-fel från serverfel.
- Lägg `expiresIn` på JWT (t.ex. `1h`) så att token har en riktig exp-claim, inte bara cookie-expiration.

Robusthet för bud/auktioner:
- Undvik race conditions vid samtidiga bud: använd atomiska uppdateringar (t.ex. `findOneAndUpdate` med villkor på aktuellt pris/status) eller annan concurrency-strategi.
- Förbättra schemaläggning av auktionsslut: `scheduleAuctionEnd` triggas ofta (join + bud) och kan skapa många timeouts. Håll en map med en timeout per auktion och schemalägg bara en gång.

Kodstädning/tydlighet:
- Rensa bort död/inkonsekvent kod och typer som inte används (t.ex. bid-typ/modell som inte matchar faktisk data).
- Säkerställ att sortering på `createdAt` faktiskt stöds av schema (aktivera `timestamps` i Mongoose där ni förväntar er `createdAt`).

Ni är nära: realtidsdelen och grundflödena sitter bra. Om ni gör auth konsekvent och lägger in server-side-regeln för “inte buda på egen auktion” så bör ni kunna nå G utan att behöva bygga om allt.

## 👥 Gruppbidrag

| Deltagare | Antal commits | Commit % | Uppgiftskomplettering | Totalt bidrag |
| --------- | -------------- | -------- | ---------------------- | ------------- |
| Benji Palmroth | 26 | 41.3% | 0.33 | 0.37 |
| Your Name | 19 | 30.2% | 0.33 | 0.32 |
| ericskagerling | 18 | 28.6% | 0.33 | 0.31 |


### 📊 Förklaring
- **Antal commits**: Antalet commits som personen har gjort
- **Commit %**: Procentuell andel av totala commits
- **Uppgiftskomplettering**: Poäng baserad på mappning av README-krav mot kodbidrag 
- **Totalt bidrag**: Viktad bedömning av personens totala bidrag (40% commits, 60% uppgiftskomplettering)
