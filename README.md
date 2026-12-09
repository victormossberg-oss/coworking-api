Coworking API

En bokningsplattform för coworking spaces där användare kan boka arbetsplatser och konferensrum. 
Projektet består av ett REST API och ett React-baserat frontend med ett separat administrationsgränssnitt.

Funktioner
-------------
Användare
--

Registrera konto och logga in.
Visa tillgängliga rum.
Skapa, visa, uppdatera och ta bort egna bokningar.
Få notiser i realtid när bokningar ändras.

Administratörer
--

Skapa, visa, uppdatera och ta bort rum.
Visa och hantera användare.
Visa och hantera samtliga bokningar.

Övriga funktioner
--

JWT-baserad autentisering och rollbaserad behörighet (RBAC).
Kontroll av bokningskonflikter för att förhindra dubbelbokningar.
Redis för cachning.
Socket.IO för realtidsnotiser.
Winston för loggning och centraliserad felhantering.

Teknik
--

Område: Backend
Teknik: Node.js, Express

Område: Databas
Teknik: MongoDB, Mongoose

Område: Cache
Teknik: Redis

Område: Realtid
Teknik: Socket.IO

Område: Autentisering
Teknik: JWT, bcrypt

Område: Loggning
Teknik: Winston

Område: Frontend
Teknik: React, Vite

Övrigt
Docker, Git

Installation
--

1. Klona projektet
   -----------------
git clone https://github.com/victormossberg-oss/coworking-api.git
cd coworking-api

2. Installera beroenden
   -----------------
npm install

3. Konfigurera miljövariabler
   -----------------

Skapa en lokal .env-fil i projektets rotmapp. Lägg in nödvändiga anslutningsuppgifter för MongoDB och Redis samt JWT-hemlighet.

Använd inte din lokala .env i GitHub. Hemligheter och lösenord ska inte versionshanteras.

4. Starta databaserna
   -----------------

Starta Docker Desktop och kör MongoDB- och Redis-containrarna.

Kontrollera att båda containrarna är igång innan du startar backend.

5. Starta backend
   -----------------

npm run dev

Backend startar som standard på:

http://localhost:3000

6. Starta frontend
   -----------------

Öppna en ny terminal:

cd frontend
npm install
npm run dev

Frontend startas med Vite.

API-endpoints
--------------------

Metod        Endpoint        Funktion
----------------------------------------
POST       /register         Registrera användare

POST       /login            Logga in

GET        /profile          Visa inloggad användare

GET        /rooms            Hämta rum

POST       /rooms            Skapa rum (Admin)

PUT        /rooms/:id        Uppdatera rum (Admin)

DELETE     /rooms/:id        Ta bort rum (Admin)

GET        /bookings         Hämta bokningar

POST       /bookings         Skapa bokning

PUT        /bookings/:id     Uppdatera bokning

DELETE     /bookings/:id     Ta bort bokning

GET        /users            Hämta användare (Admin)

DELETE     /users/:id        Ta bort användare (Admin)

Autentisering och behörighet
-----------------------------

API:et använder JWT för autentisering. Skyddade endpoints kräver en Bearer Token.

User: Kan hantera sina egna bokningar.

Admin: Har utökade rättigheter att hantera rum, användare och samtliga bokningar.

Realtidsnotiser
----------------
Socket.IO används för att skicka notiser när en bokning skapas, uppdateras eller tas bort. 
Notiserna visas direkt i frontend utan att sidan behöver laddas om.
