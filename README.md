# City Issues

Građani prijavljuju komunalne probleme, a službenici pregledaju prijave i ažuriraju njihov status.

## Lokalno pokretanje

Potrebni su Java 17 ili novija, Maven, PostgreSQL, Node.js i npm.

1. Napravite praznu PostgreSQL bazu `city_issues`. Korisniku aplikacije dajte prava za kreiranje i izmjenu tabela u toj bazi. Flyway će kreirati šemu i uloge `ADMIN` i `USER` pri pokretanju. Ako već imate bazu City Issues, napravite sigurnosnu kopiju prije prve migracije.
2. U PowerShellu podesite varijable i pokrenite backend iz korijena projekta.

   ```powershell
   $env:CITY_ISSUES_DB_URL = 'jdbc:postgresql://localhost:5432/city_issues'
   $env:CITY_ISSUES_DB_USER = 'postgres'
   $env:CITY_ISSUES_DB_PASSWORD = '<lozinka baze>'
   $jwtBytes = New-Object byte[] 32
   [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($jwtBytes)
   $env:CITY_ISSUES_JWT_SECRET = [Convert]::ToBase64String($jwtBytes)
   $env:CITY_ISSUES_ADMIN_EMAIL = 'admin@example.com'
   $env:CITY_ISSUES_ADMIN_PASSWORD = '<jedinstvena lozinka od najmanje 12 znakova>'
   Set-Location city-issues-backend
   mvn spring-boot:run
   ```

   Zadržite istu JWT tajnu između pokretanja ako želite da izdati tokeni ostanu važeći. Nakon prvog pokretanja više vam nisu potrebne dvije varijable za administratorski nalog. Ponovno pokretanje s istim e-mailom čuva postojeći nalog.

3. U drugom terminalu, iz korijena projekta, pokrenite frontend.

   ```powershell
   Set-Location city-issues-ui
   npm ci
   npm start
   ```

4. Otvorite `http://localhost:4200`. Swagger je na `http://localhost:8080/swagger-ui.html`.

## Google Maps

Za odabir tačke u javnom obrascu omogući Maps JavaScript API u Google Cloud projektu. Kreiraj web API ključ i ograniči ga na Maps JavaScript API i na dozvoljene web adrese, uključujući `http://localhost:4200/*` za lokalni razvoj.

Kreiraj lokalni fajl `city-issues-ui/public/google-maps.local.json` sa sadržajem:

```json
{
  "apiKey": "TVOJ_WEB_API_KLJUC",
  "mapId": "DEMO_MAP_ID"
}
```

Za objavu koristi svoj Google Maps map ID i dodaj domenu aplikacije među dozvoljene web adrese. Lokalni konfiguracijski fajl se ne prati u Gitu. Ključ je vidljiv pregledniku i treba imati ograničenja navedena iznad.

Adresa je obavezna, a tačka na mapi opcionalna. Detalji prijave nude link za otvaranje tačke ili pretragu adrese u Google Maps i bez konfigurisanog ključa.

## Provjera toka

- Kao građanin pošaljite prijavu bez prijavljivanja na nalog. Ponovite s JPEG ili PNG fotografijom do 5 MB.
- Prijavite se kao administrator i kreirajte službenika s ulogom `USER`.
- Kao službenik pronađite prijavu po naslovu ili adresi, filtrirajte listu po statusu i otvorite detalje. Provjerite podatke i priloženu fotografiju.
- Promijenite status u **U obradi**, zatim u **Riješeno**. Ponovo otvorite detalje i provjerite historiju.
- Kao službenik pokušajte otvoriti `/admin/users`. Zatim kao administrator provjerite da se stranica otvara.

## Testovi

```powershell
Set-Location city-issues-backend
mvn test
```

Backend testovi sami pokreću privremeni PostgreSQL i ne koriste bazu `city_issues`. Frontend testovi se pokreću iz korijena projekta.

```powershell
Set-Location city-issues-ui
npm test -- --watch=false
```
