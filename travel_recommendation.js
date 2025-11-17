// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page');
const searchInput = document.querySelector('.search-input');
const searchBtn = document.querySelector('.search-btn');
const resetBtn = document.querySelector('.reset-btn');
const recommendationsContainer = document.getElementById('recommendations-container');
const contactForm = document.getElementById('contactForm');

// Fetch travel data from JSON file
let travelData = {};

async function fetchTravelData() {
    try {
        const response = await fetch('travel_recommendation_api.json');
        travelData = await response.json();
        console.log('Travel data loaded:', travelData);
        displayDefaultRecommendations();
    } catch (error) {
        console.error('Error loading travel data:', error);
        // Fallback data in case the fetch fails
        travelData = {
            countries: [],
            temples: [],
            beaches: []
        };
    }
}

// Navigation functionality
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetPage = link.getAttribute('data-page');
        
        // Hide all pages
        pages.forEach(page => {
            page.classList.remove('active');
        });
        
        // Show target page
        document.getElementById(targetPage).classList.add('active');
        
        // If navigating to home page, show default recommendations
        if (targetPage === 'home') {
            displayDefaultRecommendations();
        }
    });
});

// Search functionality
searchBtn.addEventListener('click', () => {
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (searchTerm) {
        searchRecommendations(searchTerm);
    }
});

// Allow Enter key to trigger search
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const searchTerm = searchInput.value.trim().toLowerCase();
        if (searchTerm) {
            searchRecommendations(searchTerm);
        }
    }
});

// Reset functionality
resetBtn.addEventListener('click', () => {
    searchInput.value = '';
    displayDefaultRecommendations();
});

// Contact form submission
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for your message! We will get back to you soon.');
    contactForm.reset();
});

// Display default recommendations on page load
function displayDefaultRecommendations() {
    recommendationsContainer.innerHTML = '';
    
    // Display 4 random recommendations from different categories
    const allRecommendations = [];
    
    // Add beaches
    travelData.beaches.forEach(beach => {
        allRecommendations.push({
            ...beach,
            category: 'beach'
        });
    });
    
    // Add temples
    travelData.temples.forEach(temple => {
        allRecommendations.push({
            ...temple,
            category: 'temple'
        });
    });
    
    // Add countries/cities
    travelData.countries.forEach(country => {
        country.cities.forEach(city => {
            allRecommendations.push({
                ...city,
                country: country.name,
                timeZone: country.timeZone,
                category: 'country'
            });
        });
    });
    
    // Shuffle and select 4 random recommendations
    const shuffled = allRecommendations.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 4);
    
    selected.forEach(item => {
        const card = createRecommendationCard(item);
        recommendationsContainer.appendChild(card);
    });
}

// Search for recommendations based on keyword
function searchRecommendations(keyword) {
    recommendationsContainer.innerHTML = '';
    
    let results = [];
    
    // Check for beach-related keywords
    if (keyword.includes('beach')) {
        results = [...results, ...travelData.beaches];
    }
    
    // Check for temple-related keywords
    if (keyword.includes('temple')) {
        results = [...results, ...travelData.temples];
    }
    
    // Check for country-related keywords
    travelData.countries.forEach(country => {
        if (country.name.toLowerCase().includes(keyword)) {
            results = [...results, ...country.cities.map(city => ({
                ...city,
                country: country.name,
                timeZone: country.timeZone
            }))];
        }
    });
    
    // If no specific category matches, search across all data
    if (results.length === 0) {
        // Search beaches
        travelData.beaches.forEach(beach => {
            if (beach.name.toLowerCase().includes(keyword) || 
                (beach.location && beach.location.toLowerCase().includes(keyword)) ||
                beach.description.toLowerCase().includes(keyword)) {
                results.push(beach);
            }
        });
        
        // Search temples
        travelData.temples.forEach(temple => {
            if (temple.name.toLowerCase().includes(keyword) || 
                (temple.location && temple.location.toLowerCase().includes(keyword)) ||
                temple.description.toLowerCase().includes(keyword)) {
                results.push(temple);
            }
        });
        
        // Search countries
        travelData.countries.forEach(country => {
            if (country.name.toLowerCase().includes(keyword)) {
                results = [...results, ...country.cities.map(city => ({
                    ...city,
                    country: country.name,
                    timeZone: country.timeZone
                }))];
            } else {
                country.cities.forEach(city => {
                    if (city.name.toLowerCase().includes(keyword) || 
                        city.description.toLowerCase().includes(keyword)) {
                        results.push({
                            ...city,
                            country: country.name,
                            timeZone: country.timeZone
                        });
                    }
                });
            }
        });
    }
    
    // Display results
    if (results.length > 0) {
        results.forEach(item => {
            const card = createRecommendationCard(item);
            recommendationsContainer.appendChild(card);
        });
    } else {
        recommendationsContainer.innerHTML = '<div class="no-results">No destinations found matching your search. Try "beach", "temple", or a country name.</div>';
    }
}

// Create a recommendation card
function createRecommendationCard(item) {
    const card = document.createElement('div');
    card.className = 'recommendation-card';
    
    // Get current time if timezone is available
    let timeInfo = '';
    if (item.timeZone) {
        try {
            const options = { 
                timeZone: item.timeZone, 
                hour12: true, 
                hour: 'numeric', 
                minute: 'numeric', 
                second: 'numeric' 
            };
            const localTime = new Date().toLocaleTimeString('en-US', options);
            timeInfo = `<p class="card-time">Current local time: ${localTime}</p>`;
        } catch (error) {
            console.warn('Invalid timezone:', item.timeZone);
        }
    }
    
    card.innerHTML = `
        <img src="${item.imageUrl}" alt="${item.name}" class="card-image">
        <div class="card-content">
            <h3 class="card-title">${item.name}</h3>
            ${item.country ? `<p><strong>Country:</strong> ${item.country}</p>` : ''}
            ${item.location ? `<p><strong>Location:</strong> ${item.location}</p>` : ''}
            <p class="card-description">${item.description}</p>
            ${timeInfo}
        </div>
    `;
    
    return card;
}

// Initialize the page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    fetchTravelData();
});