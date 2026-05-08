const websiteStructure = {
    artworks: {
        'illustration.html': [
            { title: "Neon Genesis", artist: "CyberNova", price: 249.00 },
            { title: "Digital Wilderness", artist: "PixelDreamer", price: 180.00 },
            { title: "Abstract Emotions", artist: "ColorWhisperer", price: 320.00 },
            { title: "Cosmic Explorer", artist: "StellaMoon", price: 245.00 },
            { title: "Dragon Kingdom", artist: "MythMaker", price: 320.00 },
            { title: "Future City", artist: "UrbanVisions", price: 180.00 },
            { title: "Enchanted Guardian", artist: "MagicBrush", price: 275.00 },
            { title: "Space Station Alpha", artist: "CosmicArtist", price: 350.00 },
            { title: "Forest Spirit", artist: "NatureDreamer", price: 290.00 },
            { title: "Superhero Rising", artist: "ComicMaster", price: 220.00 },
            { title: "Neon Dreams", artist: "GlowArtist", price: 195.00 }
        ],
        '3d.html': [
            { title: "Dragon Guardian", artist: "CreatureForgery", price: 520.00 },
            { title: "Ancient Temple", artist: "WorldBuilder", price: 580.00 },
            { title: "Geometric Dreams", artist: "ShapeFormer", price: 375.00 },
            { title: "Space Colony", artist: "FutureCrafter", price: 420.00 },
            { title: "Modern Sanctuary", artist: "InteriorVision", price: 520.00 },
            { title: "Cyber Sentinel", artist: "MechModeler", price: 490.00 },
            { title: "Quantum Timepiece", artist: "ProductViz", price: 350.00 },
            { title: "Forest Guardian", artist: "CreatureSculptor", price: 580.00 }
        ],
        'abstract.html': [
            { title: "Color Symphony", artist: "AbstractMind", price: 320.00 },
            { title: "Fluid Dynamics", artist: "FlowArtist", price: 275.00 }
        ],
        'photography.html': [
            { title: "Urban Dreams", artist: "LensArtist", price: 180.00 },
            { title: "Northern Lights", artist: "NatureCapture", price: 350.00 }
        ],
        'pixel-art.html': [
            { title: "Retro Quest", artist: "PixelWizard", price: 95.00 },
            { title: "8-Bit Paradise", artist: "RetroMaker", price: 120.00 }
        ],
        'generative.html': [
            { title: "Algorithmic Beauty", artist: "CodeArtist", price: 380.00 },
            { title: "Pattern Evolution", artist: "AlgoCreator", price: 410.00 }
        ]
    },
    artists: [
        { name: "CyberNova", specialty: "Illustration • Concept Art", artworks: 156, followers: "8.2K" },
        { name: "PolyMaster", specialty: "3D Art • Character Design", artworks: 89, followers: "6.7K" },
        { name: "PixelDreamer", specialty: "Illustration • Digital Art", artworks: 124, followers: "9.5K" },
        { name: "ColorWhisperer", specialty: "Abstract • Mixed Media", artworks: 267, followers: "14.6K" },
        { name: "PixelWizard", specialty: "Pixel Art • Game Art", artworks: 178, followers: "9.1K" },
        { name: "LensArtist", specialty: "Photography • Digital Editing", artworks: 312, followers: "15.8K" },
        { name: "CodeArtist", specialty: "Generative • Algorithm Art", artworks: 134, followers: "7.4K" },
        { name: "RenderMaster", specialty: "3D Art • Environment Design", artworks: 96, followers: "10.2K" },
        { name: "AbstractMind", specialty: "Abstract • Generative", artworks: 203, followers: "11.3K" },
        { name: "StellaMoon", specialty: "Illustration • Fantasy Art", artworks: 145, followers: "8.9K" },
        { name: "MythMaker", specialty: "Illustration • Character Design", artworks: 98, followers: "7.6K" },
        { name: "UrbanVisions", specialty: "Illustration • Urban Art", artworks: 112, followers: "6.8K" },
        { name: "MagicBrush", specialty: "Illustration • Fantasy", artworks: 87, followers: "5.9K" },
        { name: "CosmicArtist", specialty: "Illustration • Sci-Fi", artworks: 134, followers: "9.7K" },
        { name: "NatureDreamer", specialty: "Illustration • Nature Art", artworks: 156, followers: "8.4K" }
    ]
};

// Build searchable database
let artworksDatabase = [];
let artistsDatabase = [];

function buildDatabase() {
    // Build artworks database
    artworksDatabase = [];
    let artworkId = 1;
    
    for (const [page, artworks] of Object.entries(websiteStructure.artworks)) {
        const category = getPageCategory(page);
        artworks.forEach(artwork => {
            artworksDatabase.push({
                id: artworkId++,
                title: artwork.title,
                artist: artwork.artist,
                category: category,
                price: artwork.price,
                page: page,
                image: '/api/placeholder/50/50'
            });
        });
    }
    
    // Build artists database
    artistsDatabase = websiteStructure.artists.map((artist, index) => ({
        id: index + 1,
        name: artist.name,
        specialty: artist.specialty,
        artworks: artist.artworks,
        followers: artist.followers,
        page: 'artists.html',
        image: '/api/placeholder/50/50'
    }));
    
    console.log(`Database built: ${artworksDatabase.length} artworks, ${artistsDatabase.length} artists`);
}

function getPageCategory(page) {
    const categoryMap = {
        'illustration.html': 'Illustration',
        '3d-art.html': '3D Art',
        'abstract.html': 'Abstract',
        'photography.html': 'Photography',
        'pixel-art.html': 'Pixel Art',
        'generative.html': 'Generative'
    };
    return categoryMap[page] || 'Digital Art';
}

// Search functionality
let searchTimeout;

function initializeSearch() {
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    const searchResults = document.getElementById('search-results');
    const searchOverlay = document.getElementById('search-overlay');

    if (!searchInput || !searchResults || !searchOverlay) {
        return;
    }

    // Build database once
    buildDatabase();

    // Input event with debounce
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            performSearch(e.target.value);
        }, 300);
    });

    // Focus event
    searchInput.addEventListener('focus', (e) => {
        if (e.target.value.trim().length >= 2) {
            performSearch(e.target.value);
        }
    });

    // Search button click
    if (searchButton) {
        searchButton.addEventListener('click', () => {
            performSearch(searchInput.value);
        });
    }

    // Enter key
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const query = searchInput.value.trim();
            if (query) {
                navigateToSearchResults(query);
            }
        }
    });

    // Click outside to close
    searchOverlay.addEventListener('click', hideSearchResults);

    // Escape key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            hideSearchResults();
        }
    });
}

// Perform the search
function performSearch(query) {
    if (!query || query.trim().length < 2) {
        hideSearchResults();
        return;
    }

    const searchTerm = query.toLowerCase().trim();
    
    // Search artworks
    const matchedArtworks = artworksDatabase.filter(artwork => 
        artwork.title.toLowerCase().includes(searchTerm) ||
        artwork.artist.toLowerCase().includes(searchTerm) ||
        artwork.category.toLowerCase().includes(searchTerm)
    ).slice(0, 5);

    // Search artists
    const matchedArtists = artistsDatabase.filter(artist =>
        artist.name.toLowerCase().includes(searchTerm) ||
        artist.specialty.toLowerCase().includes(searchTerm)
    ).slice(0, 3);

    displayResults(matchedArtworks, matchedArtists, searchTerm);
}

// Display search results
function displayResults(artworks, artists, searchTerm) {
    const searchResults = document.getElementById('search-results');
    let html = '';

    if (artworks.length === 0 && artists.length === 0) {
        html = `
            <div class="search-no-results">
                <p>No results found for "${escapeHtml(searchTerm)}"</p>
                <p style="font-size: 0.85rem; margin-top: 10px;">Try different keywords or browse our <a href="explore.html">categories</a></p>
            </div>
        `;
    } else {
        // Artworks section
        if (artworks.length > 0) {
            html += `
                <div class="search-section">
                    <div class="search-section-title">Artworks (${artworks.length})</div>
                    ${artworks.map(artwork => `
                        <div class="search-result-item" onclick="navigateToArtwork('${artwork.page}', ${artwork.id})">
                            <img src="${artwork.image}" alt="${escapeHtml(artwork.title)}" class="search-result-image">
                            <div class="search-result-info">
                                <div class="search-result-title">${highlightMatch(artwork.title, searchTerm)}</div>
                                <div class="search-result-meta">by ${highlightMatch(artwork.artist, searchTerm)} • ${artwork.category} • $${artwork.price.toFixed(2)}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        // Artists section
        if (artists.length > 0) {
            html += `
                <div class="search-section">
                    <div class="search-section-title">Artists (${artists.length})</div>
                    ${artists.map(artist => `
                        <div class="search-result-item" onclick="navigateToArtist('${artist.page}', ${artist.id})">
                            <img src="${artist.image}" alt="${escapeHtml(artist.name)}" class="search-result-image" style="border-radius: 50%;">
                            <div class="search-result-info">
                                <div class="search-result-title">${highlightMatch(artist.name, searchTerm)}</div>
                                <div class="search-result-meta">${artist.specialty} • ${artist.artworks} artworks • ${artist.followers} followers</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        // View all results
        const totalResults = artworks.length + artists.length;
        html += `
            <div class="search-view-all" onclick="navigateToSearchResults('${escapeHtml(searchTerm)}')">
                View all ${totalResults} result${totalResults !== 1 ? 's' : ''} for "${escapeHtml(searchTerm)}"
            </div>
        `;
    }

    searchResults.innerHTML = html;
    showSearchResults();
}

function highlightMatch(text, searchTerm) {
    const escapedText = escapeHtml(text);
    const escapedTerm = escapeHtml(searchTerm);
    const regex = new RegExp(`(${escapedTerm})`, 'gi');
    return escapedText.replace(regex, '<span class="highlight">$1</span>');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showSearchResults() {
    document.getElementById('search-results')?.classList.add('active');
    document.getElementById('search-overlay')?.classList.add('active');
}

function hideSearchResults() {
    document.getElementById('search-results')?.classList.remove('active');
    document.getElementById('search-overlay')?.classList.remove('active');
}

function navigateToArtwork(page, artworkId) {
    hideSearchResults();
    window.location.href = page;
}

function navigateToArtist(page, artistId) {
    hideSearchResults();
    window.location.href = page;
}

function navigateToSearchResults(query) {
    hideSearchResults();
    window.location.href = `explore.html?search=${encodeURIComponent(query)}`;
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeSearch);
} else {
    initializeSearch();
}

// Export functions
window.navigateToArtwork = navigateToArtwork;
window.navigateToArtist = navigateToArtist;
window.navigateToSearchResults = navigateToSearchResults;