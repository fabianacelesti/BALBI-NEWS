// GNews API Configuration
const API_KEY = '1c4ae524ee972e5603407913e81e6bdd';
const API_URL = 'https://gnews.io/api/v4/top-headlines';
const CORS_PROXY = 'https://corsproxy.io/?';

// Category mapping for GNews API
const categoryMap = {
    'tutte': 'general',
    'politica': 'nation',
    'tecnologia': 'technology',
    'scienza': 'science',
    'sport': 'sports',
    'cronaca': 'health'
};

// Toggle mobile menu
function toggleMenu() {
    const nav = document.getElementById('nav');
    nav.classList.toggle('active');
}

// Fetch news from GNews API
async function fetchNews(category = 'tutte') {
    try {
        const newsCategory = categoryMap[category] || 'general';
        const apiUrl = `${API_URL}?category=${newsCategory}&lang=it&country=it&max=20&apikey=${API_KEY}`;
        const url = `${CORS_PROXY}${encodeURIComponent(apiUrl)}`;
        
        console.log('Fetching from:', url); // Debug
        
        const response = await fetch(url);
        const data = await response.json();
        
        console.log('Data received:', data); // Debug
        
        if (data.articles) {
            displayNews(data.articles, category);
        } else {
            console.error('Errore nel caricamento delle notizie:', data.errors || data.message);
        }
    } catch (error) {
        console.error('Errore nella richiesta API:', error);
    }
}

// Display news articles
function displayNews(articles, activeCategory) {
    const newsGrid = document.getElementById('newsGrid');
    
    // Clear existing news cards (keep featured article)
    const cards = newsGrid.querySelectorAll('.news-card');
    cards.forEach(card => card.remove());
    
    // Get featured article element or create it
    let featuredArticle = newsGrid.querySelector('.featured-article');
    
    // Update featured article with first article
    if (articles.length > 0 && featuredArticle) {
        const featured = articles[0];
        featuredArticle.querySelector('.featured-image').src = featured.image || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=600&fit=crop';
        featuredArticle.querySelector('.category-badge').textContent = getCategoryName(activeCategory);
        featuredArticle.querySelector('.featured-title').textContent = featured.title;
        featuredArticle.querySelector('.featured-excerpt').textContent = featured.description || 'Nessuna descrizione disponibile.';
        featuredArticle.querySelector('.meta-info').innerHTML = `
            <span>📅 ${formatDate(featured.publishedAt)}</span>
            <span>✍️ ${featured.source.name || 'Redazione'}</span>
            <span>👁️ ${(Math.random() * 20 + 5).toFixed(1)}k visualizzazioni</span>
        `;
        
        // Make featured article clickable
        featuredArticle.onclick = () => window.open(featured.url, '_blank');
    }
    
    // Create news cards for remaining articles
    articles.slice(1, 15).forEach(article => {
        const card = createNewsCard(article, activeCategory);
        newsGrid.appendChild(card);
    });
    
    // Add smooth transitions
    document.querySelectorAll('.news-card').forEach(card => {
        card.style.transition = 'all 0.3s ease';
    });
}

// Create a news card element
function createNewsCard(article, category) {
    const card = document.createElement('article');
    card.className = 'news-card';
    card.setAttribute('data-category', category);
    
    const imageUrl = article.image || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&h=250&fit=crop';
    const title = article.title.length > 80 ? article.title.substring(0, 80) + '...' : article.title;
    const excerpt = article.description ? 
        (article.description.length > 120 ? article.description.substring(0, 120) + '...' : article.description) 
        : 'Nessuna descrizione disponibile.';
    
    card.innerHTML = `
        <img src="${imageUrl}" alt="${article.title}" class="news-image" onerror="this.src='https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&h=250&fit=crop'">
        <div class="news-content">
            <span class="category-badge">${getCategoryName(category)}</span>
            <h2 class="news-title">${title}</h2>
            <p class="news-excerpt">${excerpt}</p>
            <div class="meta-info">
                <span>📅 ${formatDate(article.publishedAt)}</span>
                <span>👁️ ${(Math.random() * 30 + 5).toFixed(1)}k</span>
            </div>
        </div>
    `;
    
    // Make card clickable
    card.onclick = () => window.open(article.url, '_blank');
    card.style.cursor = 'pointer';
    
    return card;
}

// Get Italian category name
function getCategoryName(category) {
    const names = {
        'tutte': 'GENERALE',
        'politica': 'POLITICA',
        'tecnologia': 'TECNOLOGIA',
        'scienza': 'SCIENZA',
        'sport': 'SPORT',
        'cronaca': 'CRONACA'
    };
    return names[category] || 'GENERALE';
}

// Format date to Italian format
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) {
        return `${diffMins} min fa`;
    } else if (diffHours < 24) {
        return `${diffHours} ore fa`;
    } else if (diffDays < 7) {
        return `${diffDays} giorni fa`;
    } else {
        return date.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
    }
}

// Filter news by category
function filterNews(category) {
    const tabs = document.querySelectorAll('.category-tab');
    
    // Update active tab
    tabs.forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');
    
    // Fetch news for selected category
    fetchNews(category);
}

// Simulate real-time updates
function updateViewCounts() {
    const viewElements = document.querySelectorAll('.meta-info span:last-child');
    viewElements.forEach(element => {
        if (element.textContent.includes('👁️')) {
            const currentViews = parseFloat(element.textContent.match(/[\d.]+/)[0]);
            const increment = Math.random() * 0.3;
            const newViews = (currentViews + increment).toFixed(1);
            element.textContent = `👁️ ${newViews}k`;
        }
    });
}

// Update view counts every 5 seconds
setInterval(updateViewCounts, 5000);

// Add click effect to cards
document.addEventListener('DOMContentLoaded', function() {
    // Load news on page load
    fetchNews('tutte');
    
    // Add click effects
    document.addEventListener('click', function(e) {
        const card = e.target.closest('.news-card, .featured-article');
        if (card) {
            card.style.transform = 'scale(0.98)';
            setTimeout(() => {
                card.style.transform = '';
            }, 200);
        }
    });
});
