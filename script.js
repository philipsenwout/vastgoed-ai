// --- On-Scroll Animation Logic ---
document.addEventListener('DOMContentLoaded', () => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show-anim');
                if (entry.target.querySelector('img[src$=".svg"]')) {
                    entry.target.classList.add('animate-svg');
                }
            }
        });
    }, {
        threshold: 0.5
    });

    const hiddenElements = document.querySelectorAll('.hidden-anim');
    hiddenElements.forEach((el) => observer.observe(el));

    if (document.getElementById('listingForm')) {
        initializeGenerator();
    }
});


// --- All Generator-related code is now inside this function ---
function initializeGenerator() {
    const GEMINI_API_KEY = "AIzaSyAQo3PVTjEge5CiPi-tTZ0L9a3sbn0gD4w";
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    // Generator form elements
    const listingForm = document.getElementById('listingForm');
    const homePriceInput = document.getElementById('homePrice');
    const bedroomsInput = document.getElementById('bedrooms');
    const bathroomsInput = document.getElementById('bathrooms');
    const hasGardenCheckbox = document.getElementById('hasGarden');
    const genButton = listingForm.querySelector('button[type="submit"]');

    // Output and feedback elements
    const loadingSpinner = document.getElementById('loadingSpinner');
    const errorMessageDiv = document.getElementById('errorMessage');
    const listingOutputDiv = document.getElementById('listingOutput');
    const generatedTextP = document.getElementById('generatedText');
    const feedbackSection = document.getElementById('feedbackSection');
    const feedbackInput = document.getElementById('feedbackInput');
    const refineBtn = document.getElementById('refineBtn');

    // Helper functions for showing/hiding elements
    const showElement = (element) => element?.classList.remove('d-none');
    const hideElement = (element) => element?.classList.add('d-none');
    
    const setLoading = (isLoading, button) => {
        if(isLoading) {
            showElement(loadingSpinner);
            button.disabled = true;
            button.textContent = 'Een moment geduld...';
        } else {
            hideElement(loadingSpinner);
            button.disabled = false;
        }
    };

    // Main generation function
    listingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        setLoading(true, genButton);

        hideElement(errorMessageDiv);
        hideElement(listingOutputDiv);
        hideElement(feedbackSection);
        generatedTextP.textContent = '';

        try {
            const homePrice = homePriceInput.value;
            const bedrooms = bedroomsInput.value;
            const bathrooms = bathroomsInput.value;
            const hasGarden = hasGardenCheckbox.checked;

            if (!homePrice || !bedrooms || !bathrooms) {
                throw new Error("Vul alstublieft alle verplichte velden in.");
            }

            const prompt = `Genereer een wervende en professionele Nederlandse advertentietekst 🏡 voor een woning met de volgende specificaties:
            - Vraagprijs: €${homePrice}
            - Aantal slaapkamers: ${bedrooms}
            - Aantal badkamers: ${bathrooms}
            - Tuin: ${hasGarden ? 'Ja ✅' : 'Nee ❌'}
            De beschrijving moet in het Nederlands, uitnodigend en beknopt zijn (max 200 woorden). Gebruik ook relevante emoticons. ✨`;

            const response = await callGeminiAPI(prompt);
            generatedTextP.textContent = response;
            showElement(listingOutputDiv);
            showElement(feedbackSection);

        } catch (error) {
            console.error('Fout bij het genereren van advertentie:', error);
            errorMessageDiv.textContent = `Fout: ${error.message}`;
            showElement(errorMessageDiv);
        } finally {
            setLoading(false, genButton);
            genButton.textContent = 'Genereer Advertentie';
        }
    });

    // Refinement function
    refineBtn.addEventListener('click', async () => {
        const feedback = feedbackInput.value;
        const currentText = generatedTextP.textContent;

        if (!feedback || !currentText) {
            alert("Geef alstublieft feedback om de tekst te verfijnen.");
            return;
        }
        
        setLoading(true, refineBtn);

        try {
            const prompt = `Hier is een advertentietekst: "${currentText}". Pas deze tekst aan op basis van de volgende feedback: "${feedback}". Geef alleen de volledig herschreven, verbeterde tekst als antwoord.`;
            const response = await callGeminiAPI(prompt);
            generatedTextP.textContent = response; // Update the text with the refined version
            feedbackInput.value = ''; // Clear the feedback input

        } catch (error) {
            console.error('Fout bij het verfijnen van tekst:', error);
            errorMessageDiv.textContent = `Fout bij verfijnen: ${error.message}`;
            showElement(errorMessageDiv);
        } finally {
            setLoading(false, refineBtn);
            refineBtn.textContent = 'Verfijn Tekst';
        }
    });
    
    // Central API call function
    async function callGeminiAPI(prompt) {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        if (!response.ok) {
            const errorData = await response.json();
            const apiErrorMessage = errorData?.error?.message || 'Onbekende API fout';
            throw new Error(`API verzoek mislukt: ${apiErrorMessage}`);
        }

        const data = await response.json();
        const generatedContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (generatedContent) {
            return generatedContent;
        } else {
            throw new Error("Geen content ontvangen van de API. De prompt is mogelijk geblokkeerd.");
        }
    }
}

// Global function for copy to clipboard
window.copyToClipboard = function() {
    const textToCopy = document.getElementById('generatedText')?.textContent;
    if (textToCopy) {
        navigator.clipboard.writeText(textToCopy).then(() => {
            alert('Advertentie gekopieerd naar klembord!');
        }).catch(err => {
            console.error('Kopiëren van tekst mislukt: ', err);
            alert('Kopiëren van tekst mislukt. Kopieer alstublieft handmatig.');
        });
    }
};