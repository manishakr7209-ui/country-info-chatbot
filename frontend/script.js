const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');

const API_URL = 'http://localhost:5000';

// Allow sending message by pressing Enter
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    // Display user message
    addMessageToChat(message, 'user');
    userInput.value = '';

    // Search for country
    searchCountry(message);
}

function searchCountry(countryName) {
    // Show loading indicator
    addMessageToChat('Searching...', 'bot', true);

    fetch(`${API_URL}/search`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: countryName })
    })
    .then(response => response.json())
    .then(data => {
        // Remove loading message
        const lastMessage = chatBox.lastChild;
        if (lastMessage && lastMessage.classList.contains('bot-message')) {
            lastMessage.remove();
        }

        if (data.success && data.data.length > 0) {
            displayCountryInfo(data.data[0]);
        } else {
            addMessageToChat(
                `Sorry, I couldn't find information about "${countryName}". Please try another country name.`,
                'bot'
            );
        }
    })
    .catch(error => {
        const lastMessage = chatBox.lastChild;
        if (lastMessage && lastMessage.classList.contains('bot-message')) {
            lastMessage.remove();
        }
        addMessageToChat(
            'Sorry, there was an error searching for that country. Please try again.',
            'bot'
        );
        console.error('Error:', error);
    });
}

function displayCountryInfo(country) {
    const detailsHTML = `
        <div class="country-details">
            <h3>${country.flag} ${country.name}</h3>
            <div class="detail-item">
                <span class="detail-label">Official Name:</span>
                <span class="detail-value">${country.official_name}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Capital:</span>
                <span class="detail-value">${country.capital}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Region:</span>
                <span class="detail-value">${country.region}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Sub-region:</span>
                <span class="detail-value">${country.subregion}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Population:</span>
                <span class="detail-value">${country.population.toLocaleString()}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Area:</span>
                <span class="detail-value">${country.area.toLocaleString()} km²</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Languages:</span>
                <span class="detail-value">${Object.values(country.languages).join(', ') || 'N/A'}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Currencies:</span>
                <span class="detail-value">${formatCurrencies(country.currencies)}</span>
            </div>
        </div>
    `;

    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    messageDiv.innerHTML = detailsHTML;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    // Add follow-up message
    setTimeout(() => {
        addMessageToChat('Would you like to know about another country?', 'bot');
    }, 500);
}

function formatCurrencies(currencies) {
    if (!currencies || Object.keys(currencies).length === 0) return 'N/A';
    return Object.values(currencies)
        .map(curr => `${curr.name} (${curr.symbol})`)
        .join(', ');
}

function addMessageToChat(text, sender, isLoading = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;

    if (isLoading) {
        messageDiv.innerHTML = '<div class="loading"><span></span><span></span><span></span></div>';
    } else {
        messageDiv.innerHTML = `<p>${text}</p>`;
    }

    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}