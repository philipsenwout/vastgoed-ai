# Verwachte Kostenoverzicht voor VastgoedAI

Dit document geeft een overzicht van de potentiële kosten die geassocieerd zijn met het draaien van de VastgoedAI applicatie, inclusief de frontend (GitHub Pages) en de aanbevolen backend (Google Cloud Functions). De meeste diensten werken op een "pay-as-you-go" basis, wat betekent dat je betaalt voor wat je gebruikt.

## 1. Google Gemini API (Generative Language API)

Dit zijn de primaire kosten voor de AI-generatie van teksten.

*   **Prijzen:** Google's prijzen voor de Generative Language API (waar Gemini-modellen onder vallen) zijn gebaseerd op het aantal tokens (stukjes tekst) dat je naar het model stuurt (input) en terugkrijgt (output).
    *   Voor actuele en gedetailleerde prijzen, raadpleeg altijd de officiële [Google AI Studio prijzenpagina](https://ai.google.dev/pricing).
*   **Factoren die de kosten beïnvloeden:**
    *   **Gebruikt model:** Verschillende Gemini-modellen (bijv. `flash` vs. `pro`) hebben verschillende prijzen. `gemini-2.5-flash` is over het algemeen goedkoper per token dan `gemini-2.5-pro`.
    *   **Aantal generaties:** Hoe vaker de tool wordt gebruikt, hoe hoger de kosten.
    *   **Lengte van de prompts en output:** Langere prompts en langere gegenereerde teksten verbruiken meer tokens.
*   **Gratis Tier:** Google biedt vaak een gratis tier (gratis gebruik tot een bepaald aantal tokens of verzoeken per maand) voor nieuwe projecten, wat ideaal is om mee te beginnen en te testen.

## 2. Google Cloud Functions (voor Backend API)

Cloud Functions zijn de aanbevolen oplossing voor je backend. Ze zijn zeer kosteneffectief en schalen automatisch.

*   **Prijzen:** Gebaseerd op:
    *   **Aantal aanroepen:** Hoe vaak je Cloud Functie wordt aangeroepen (door je frontend).
    *   **Computertijd:** De tijd dat je functie actief is (tot op milliseconden nauwkeurig).
    *   **Geheugengebruik:** De hoeveelheid RAM die je functie gebruikt tijdens de uitvoering.
    *   **Netwerkverkeer:** Data die in en uit je functie gaat.
*   **Gratis Tier:** Google Cloud biedt een zeer ruime gratis tier voor Cloud Functions (vaak miljoenen aanroepen en gigabytes aan computertijd per maand gratis). Voor de meeste kleine projecten en tijdens de ontwikkelingsfase blijven de kosten hierdoor vrijwel nihil.
*   **Factoren die de kosten beïnvloeden:**
    *   **Regio:** De gekozen Google Cloud regio kan kleine prijsverschillen hebben.
    *   **Configuratie:** Het toewijzen van meer RAM aan je functie maakt het duurder, maar is zelden nodig voor een simpele API-proxy.

## 3. Overige Google Cloud Diensten (optioneel)

*   **Secret Manager:** Als je Secret Manager gebruikt om je API-sleutels veilig op te slaan (aanbevolen), zijn hier kleine kosten aan verbonden voor het aantal geheimen en het aantal toegangen. Vaak is dit ook erg goedkoop en valt het binnen een gratis tier.
*   **Cloud Logging/Monitoring:** Standaard logs en monitoring zijn meestal gratis tot een bepaald volume.

## 4. GitHub Pages (Frontend Hosting)

*   **Kosten:** **Gratis!** GitHub Pages is een gratis dienst voor het hosten van statische websites vanuit je GitHub repository.

## 5. Domeinnaam (optioneel)

*   Als je een eigen domeinnaam wilt (bijv. `vastgoedai.nl` in plaats van `jouwgebruikersnaam.github.io/jouwrepo`), zijn hier jaarlijkse kosten aan verbonden (meestal tussen de €10-€30 per jaar).

## 6. Ontwikkelingstijd

*   Dit is de grootste "kostenpost" die je zult hebben. De tijd die je investeert in het opzetten van het Google Cloud Project, het schrijven en deployen van de Cloud Functie, en het aanpassen van de frontend. Dit is geen financiële uitgave aan derden, maar wel een investering van jouw kant.

## Conclusie over Kosten

*   **Starten is (bijna) gratis:** Dankzij de ruime gratis tiers van Google Cloud en GitHub Pages, kun je dit project opzetten en testen met minimale tot geen directe kosten.
*   **Schaalt met gebruik:** De kosten zullen stijgen naarmate je applicatie meer gebruikt wordt. Dit is een goed teken, want het betekent dat de applicatie succesvol is.
*   **Backend is Kostenbesparend en Veilig:** Hoewel het een extra stap is, helpt de backend je Gemini API-kosten te beheren, misbruik van je sleutel te voorkomen en biedt het een platform voor toekomstige betaalde diensten.

**Aanbeveling:** Begin met de gratis tiers en monitor je gebruik in de Google Cloud Console. Je kunt budgetwaarschuwingen instellen om verrassingen te voorkomen.
