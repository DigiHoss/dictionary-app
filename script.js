const inputElement = document.getElementById("input");
const meaningContainer = document.getElementById("meaning");
const loadingElement = document.getElementById("loading");
const clearBtn = document.getElementById("clearBtn");

// Show/hide clear button based on input
inputElement.addEventListener("input", function() {
    if (this.value.length > 0) {
        clearBtn.style.display = "flex";
    } else {
        clearBtn.style.display = "none";
    }
});

// Search on Enter key
inputElement.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        search();
    }
});

function clearInput() {
    inputElement.value = "";
    clearBtn.style.display = "none";
    inputElement.focus();
}

function search() {
    const input = inputElement.value.trim().toLowerCase();
    
    if (!input) {
        showError("Please enter a word to search!");
        return;
    }
    
    // Show loading
    meaningContainer.innerHTML = "";
    meaningContainer.style.display = "none";
    loadingElement.style.display = "block";
    
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${input}`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Word not found");
            }
            return response.json();
        })
        .then(data => {
            loadingElement.style.display = "none";
            meaningContainer.style.display = "block";
            displayMeaning(data[0]);
        })
        .catch(error => {
            loadingElement.style.display = "none";
            meaningContainer.style.display = "block";
            showError(`Sorry, we couldn't find the word "${input}". Please try another word.`);
        });
}

function displayMeaning(data) {
    const word = data.word;
    const phonetic = data.phonetic || data.phonetics[0]?.text || "";
    const audioUrl = data.phonetics.find(p => p.audio)?.audio || "";
    
    let html = `
        <div class="word-header">
            <div class="word-title">
                <h2>${word}</h2>
                ${phonetic ? `<span class="phonetic">${phonetic}</span>` : ""}
            </div>
            ${audioUrl ? `
                <button class="audio-btn" onclick="playAudio('${audioUrl}')" title="Listen to pronunciation">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M11 5L6 9H2V15H6L11 19V5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M15.54 8.46C16.4774 9.39764 17.0039 10.6692 17.0039 11.995C17.0039 13.3208 16.4774 14.5924 15.54 15.53" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M18.07 5.93C19.9447 7.80528 20.9979 10.3511 20.9979 13C20.9979 15.6489 19.9447 18.1947 18.07 20.07" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            ` : ""}
        </div>
    `;
    
    data.meanings.forEach((meaning, index) => {
        html += `
            <div class="meaning-section">
                <span class="part-of-speech">${meaning.partOfSpeech}</span>
        `;
        
        meaning.definitions.slice(0, 3).forEach((def, defIndex) => {
            html += `
                <div class="definition-card">
                    <div class="definition-text"><strong>${defIndex + 1}.</strong> ${def.definition}</div>
                    ${def.example ? `<div class="example">"${def.example}"</div>` : ""}
                </div>
            `;
        });
        
        if (meaning.synonyms && meaning.synonyms.length > 0) {
            html += `
                <div class="synonyms-section">
                    <div class="synonyms-title">Synonyms</div>
                    <div class="synonyms-list">
                        ${meaning.synonyms.slice(0, 8).map(syn => 
                            `<span class="synonym-tag" onclick="searchSynonym('${syn}')">${syn}</span>`
                        ).join("")}
                    </div>
                </div>
            `;
        }
        
        html += `</div>`;
    });
    
    meaningContainer.innerHTML = html;
}

function showError(message) {
    meaningContainer.innerHTML = `
        <div class="error-message">
            <div class="error-icon">📚</div>
            <h3>Word Not Found</h3>
            <p>${message}</p>
        </div>
    `;
}

function playAudio(url) {
    const audio = new Audio(url);
    audio.play().catch(error => {
        console.error("Error playing audio:", error);
    });
}

function searchSynonym(word) {
    inputElement.value = word;
    clearBtn.style.display = "flex";
    search();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}