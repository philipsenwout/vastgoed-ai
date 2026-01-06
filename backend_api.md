# Backend API Implementatie: Snelste, Goedkoopste & Veiligste Weg naar Succes

Dit document beschrijft de stappen om een veilige en schaalbare backend API te implementeren voor je VastgoedAI applicatie. Dit is essentieel voor productiegebruik met meerdere gebruikers.

## 1. Waarom een Backend API?

De huidige setup, waarbij de Gemini API direct vanuit de browser wordt aangeroepen, is niet schaalbaar en onveilig voor meer dan een handvol gebruikers. Een backend API lost de volgende problemen op:

*   **Beveiliging:** Je Gemini API-sleutel wordt niet meer blootgesteld in de browser. De backend beheert de sleutel veilig.
*   **Schaalbaarheid:** Een backend kan API-aanroepen beter beheren en omgaan met hogere volumes.
*   **Controle over Kosten:** Je kunt het gebruik per gebruiker bijhouden en rate-limiting implementeren.
*   **Toekomstige Functionaliteit:** Maakt features zoals gebruikersaccounts, abonnementen, geavanceerde prompting en database-integratie mogelijk.

## 2. Aanbevolen Aanpak: Serverless Functies (Google Cloud Functions)

Gezien je gebruik van de Google Gemini API, zijn Google Cloud Functions (GCF) een logische, snelle en kosteneffectieve keuze. Je betaalt alleen voor het daadwerkelijke gebruik (pay-as-you-go).

### Architectuur in het kort:

Frontend (GitHub Pages) ➡️ **Jouw Serverless Functie** (Google Cloud Functions) ➡️ Google Gemini API

## 3. Stappenplan voor Implementatie

### Stap 3.1: Google Cloud Project Opzetten

1.  **Maak een Google Cloud Project:** Ga naar de [Google Cloud Console](https://console.cloud.google.com/) en maak een nieuw project aan. Geef het een duidelijke naam (bijv. "VastgoedAI-Backend").
2.  **Facturering Inschakelen:** Zorg ervoor dat facturering is ingeschakeld voor dit project. Cloud Functions hebben dit nodig, ook al zijn ze erg goedkoop.
3.  **API's Inschakelen:** Schakel de volgende API's in voor je project (zoek ze op in de Cloud Console zoekbalk):
    *   `Cloud Functions API`
    *   `Cloud Build API` (nodig voor deployment)
    *   `Cloud Logging API` (voor monitoring)
    *   `Secret Manager API` (optioneel, maar sterk aanbevolen voor API-sleutels)

### Stap 3.2: De Cloud Functie Creëren (voorbeeld in Node.js)

Je kunt de functie lokaal ontwikkelen en dan deployen, of direct in de Cloud Console code schrijven. We kiezen voor een Node.js runtime, maar Python is ook een optie.

1.  **Bestandsstructuur (lokaal):**
    Maak een map voor je functie (bijv. `vastgoed-generator-backend`) met daarin:
    *   `index.js` (je functielogica)
    *   `package.json` (voor afhankelijkheden)

2.  **`package.json` inhoud:**
    ```json
    {
      "name": "vastgoed-generator-backend",
      "version": "1.0.0",
      "description": "Backend for VastgoedAI real estate listing generation",
      "main": "index.js",
      "scripts": {
        "start": "node index.js"
      },
      "dependencies": {
        "@google-ai/generativelanguage": "^1.0.0",
        "node-fetch": "^3.0.0" // Voeg dit toe voor fetch in Node.js, als je Node.js < 18 gebruikt. Node.js 18+ heeft fetch ingebouwd.
      }
    }
    ```
    Voer `npm install` uit in deze map om de afhankelijkheden te installeren.

3.  **`index.js` inhoud (voorbeeld):**
    ```javascript
    // Gebruik dynamic import voor node-fetch in oudere Node.js versies, of als fetch niet globaal is
    // const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

    // De hoofdfunctie van de Cloud Function
    exports.generateListing = async (req, res) => {
        // Middleware voor CORS - essentieel voor aanroepen vanuit de browser
        res.set('Access-Control-Allow-Origin', '*'); // Pas dit aan naar je GitHub Pages URL in productie!

        if (req.method === 'OPTIONS') {
            // Pre-flight request. Antwoord met de toegestane methoden en headers.
            res.set('Access-Control-Allow-Methods', 'POST');
            res.set('Access-Control-Allow-Headers', 'Content-Type');
            res.set('Access-Control-Max-Age', '3600');
            res.status(204).send('');
            return;
        }

        if (req.method !== 'POST') {
            return res.status(405).send('Alleen POST-aanvragen worden ondersteund.');
        }

        const { prompt, currentText, feedback } = req.body;

        if (!prompt && (!currentText || !feedback)) {
            return res.status(400).json({ error: 'Ongeldige aanvraag: Geen prompt of voldoende verfijningsinformatie.' });
        }

        try {
            const geminiApiKey = process.env.GEMINI_API_KEY; // Je API sleutel hier!
            if (!geminiApiKey) {
                console.error('GEMINI_API_KEY omgevingsvariabele is niet ingesteld.');
                return res.status(500).json({ error: 'Server configuratiefout: API-sleutel ontbreekt.' });
            }

            const geminiApiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;

            let finalPrompt = '';
            if (currentText && feedback) {
                finalPrompt = `Hier is een advertentietekst: "${currentText}". Pas deze tekst aan op basis van de volgende feedback: "${feedback}". Geef alleen de volledig herschreven, verbeterde tekst als antwoord.`;
            } else if (prompt) {
                finalPrompt = prompt; // Eerste generatie
            } else {
                 return res.status(400).json({ error: 'Geen geldige prompt voor generatie of verfijning.' });
            }

            const geminiResponse = await fetch(geminiApiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: finalPrompt }] }] })
            });

            if (!geminiResponse.ok) {
                const errorData = await geminiResponse.json();
                console.error('Gemini API fout:', errorData);
                throw new Error(errorData.error?.message || 'Fout bij communicatie met Gemini API');
            }

            const geminiData = await geminiResponse.json();
            const generatedContent = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

            if (!generatedContent) {
                throw new Error('Geen gegenereerde content ontvangen van Gemini.');
            }

            res.status(200).json({ generatedText: generatedContent });

        } catch (error) {
            console.error('Backend fout:', error);
            res.status(500).json({ error: error.message || 'Interne serverfout.' });
        }
    };
    ```

### Stap 3.3: API-sleutel Veilig Opslaan (Zeer Belangrijk!)

*   **Omgevingsvariabelen (eenvoudig):** Bij het deployen van de Cloud Functie kun je omgevingsvariabelen instellen. Dit is de *minimale* vereiste voor veiligheid.
    *   Stel een variabele `GEMINI_API_KEY` in met je sleutelwaarde.
*   **Google Secret Manager (beste praktijk):** Voor maximale veiligheid bewaar je de Gemini API-sleutel in Google Secret Manager. De Cloud Functie kan dan geautoriseerd worden om deze secret op te halen.
    *   Maak een secret aan in Secret Manager (bijv. `gemini-api-key`).
    *   Geef de serviceaccount van je Cloud Functie toegang tot deze secret.
    *   Pas de `index.js` aan om de sleutel uit Secret Manager te laden (hiervoor is de `@google-cloud/secret-manager` dependency nodig).

### Stap 3.4: De Cloud Functie Deployen

1.  **Via de Cloud Console:**
    *   Ga naar `Cloud Functions` in de Google Cloud Console.
    *   Klik op `Functie maken`.
    *   Geef je functie een naam (bijv. `generateListing`).
    *   Kies `HTTP` als trigger.
    *   Selecteer `Node.js 18` (of recenter) als runtime.
    *   Kopieer je `index.js` en `package.json` code in de editor.
    *   Klik op `Runtime, netwerken en beveiliging` en stel de omgevingsvariabele `GEMINI_API_KEY` in met de waarde van je Gemini API-sleutel.
    *   Klik op `Deployen`.

2.  **Via gcloud CLI (aanbevolen voor automatisering):**
    ```bash
    gcloud functions deploy generateListing \
      --runtime nodejs18 \
      --trigger-http \
      --allow-unauthenticated \
      --set-env-vars GEMINI_API_KEY="JOUW_GEMINI_API_SLEUTEL_HIER" \
      --region=europe-west1 # Kies een regio dichtbij je gebruikers of data
    ```
    *   `--allow-unauthenticated` maakt de functie publiek toegankelijk (nodig voor je frontend). Voor extra beveiliging kun je authenticatie toevoegen.
    *   Zorg ervoor dat de `gcloud` CLI is geïnstalleerd en geauthenticeerd.

### Stap 3.5: Frontend Integreren (script.js Aanpassen)

Nadat je Cloud Functie is gedeployed, krijg je een **Trigger-URL**. Deze URL vervangt de directe Gemini API-URL in je `script.js`.

1.  **Zoek de URL:** Ga in de Cloud Console naar je gedeployeerde functie en kopieer de `Trigger-URL`.
2.  **Pas `script.js` aan:**
    *   Verwijder `GEMINI_API_KEY` en de `API_URL` constanten uit `script.js`.
    *   Voeg een nieuwe constante toe: `const BACKEND_API_URL = 'DE_TRIGGER_URL_VAN_JE_CLOUD_FUNCTIE';`
    *   Pas alle `fetch` aanroepen aan om naar `BACKEND_API_URL` te wijzen, en zorg ervoor dat de body de `prompt`, `currentText`, en `feedback` correct doorgeeft.

    **Voorbeeld aanpassing in `script.js`:**
    ```javascript
    // Verwijder GEMINI_API_KEY en API_URL constanten

    const BACKEND_API_URL = 'https://jouw-cloud-function-regio.cloudfunctions.net/generateListing'; // VERVANG DIT!

    // ... in de initializeGenerator functie:
    async function callBackendAPI(payload) {
        const response = await fetch(BACKEND_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload) // Stuur de volledige payload (prompt, currentText, feedback)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Fout bij communicatie met backend.');
        }
        const data = await response.json();
        return data.generatedText; // De backend stuurt nu direct de generatedText terug
    }

    // Gebruik in de form.addEventListener (voor de eerste generatie):
    // ...
    const prompt = `Genereer een wervende en professionele Nederlandse advertentietekst...`; // Je bestaande prompt
    const responseText = await callBackendAPI({ prompt: prompt });
    generatedTextP.textContent = responseText;
    // ...

    // Gebruik in refineBtn.addEventListener (voor verfijning):
    // ...
    const refinementPayload = {
        currentText: currentText,
        feedback: feedback
    };
    const refinedText = await callBackendAPI(refinementPayload);
    generatedTextP.textContent = refinedText;
    // ...
    ```

### Stap 3.6: CORS Configureren (Cross-Origin Resource Sharing)

*   In je Cloud Functie code (`index.js`), heb je de `res.set('Access-Control-Allow-Origin', '*');` regel. In productie is het veiliger om `*` te vervangen door de specifieke URL van je GitHub Pages site (bijv. `https://jouwgebruikersnaam.github.io/jouwrepo`).

## 4. Kostenoverwegingen

Google Cloud Functions zijn zeer kosteneffectief. Je betaalt alleen voor:
*   Het aantal aanroepen van de functie.
*   De computertijd die de functie verbruikt (tot op milliseconden nauwkeurig).
*   De hoeveelheid geheugen die de functie gebruikt.
*   Netwerkverkeer.

Voor de meeste kleine tot middelgrote applicaties zijn de kosten zeer laag, en er is vaak een ruime gratis tier.

## 5. Volgende Stappen voor Schaalbaarheid en Functionaliteit

Met deze backend op zijn plaats, kun je eenvoudig uitbreiden:

*   **Gebruikersauthenticatie:** Voeg Firebase Authentication of een ander authenticatiesysteem toe aan je backend.
*   **Database:** Koppel een database (bijv. Firestore, PostgreSQL op Cloud SQL) om gebruikersgegevens, generatiegeschiedenis of abonnementsinformatie op te slaan.
*   **Abonnementen:** Implementeer een betalingsgateway en beheer toegang tot premiumfuncties.
*   **Monitoring & Logging:** Gebruik Google Cloud Logging en Monitoring om de prestaties en kosten van je backend te volgen.

Deze stappen bieden een robuuste, veilige en schaalbare fundering voor je VastgoedAI project.
