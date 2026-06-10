const SUPABASE_URL = "https://ihgaxporyfwghtcpignw.supabase.co"; 
const SUPABASE_KEY = "sb_publishable_sZ51CnfcAg9ArBMWoJVjfA_uRHgs3Cp"; 

const articlesList = document.getElementById('articles-list');
const articleForm = document.getElementById('article-form');
const sortSelect = document.getElementById('sortSelect');

async function fetchArticles() {
    const sortParam = sortSelect.value;
    const url = `${SUPABASE_URL}/rest/v1/article?select=*${sortParam}`;

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'apiKey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`
            }
        });

        if (!response.ok) throw new Error('Błąd pobierania danych.');
        
        const data = await response.json();
        renderArticles(data);
    } catch (error) {
        console.error('Fetch error:', error);
        articlesList.innerHTML = `<p class="text-red-500 text-center font-bold">Nie udało się załadować danych.</p>`;
    }
}

function renderArticles(articles) {
    articlesList.innerHTML = '';
    
    if (articles.length === 0) {
        articlesList.innerHTML = '<p class="text-center text-gray-500">Brak artykułów.</p>';
        return;
    }

    articles.forEach(article => {
        let formattedDate = article.created_at;
        if (typeof dayjs !== 'undefined') {
            formattedDate = dayjs(article.created_at).format('DD-MM-YYYY');
        } else {
            const d = new Date(article.created_at);
            formattedDate = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth()+1).padStart(2, '0')}-${d.getFullYear()}`;
        }

        const articleCard = document.createElement('div');
        
        articleCard.className = "bg-white p-5 border border-gray-300 mb-4";
        
        articleCard.style.boxShadow = "6px 6px 0px rgba(46, 196, 182, 0.25)";

        articleCard.innerHTML = `
            <h2 class="text-xl font-bold text-black">${article.title}</h2>
            <h3 class="text-md text-gray-600 italic mb-2">${article.subtitle || ''}</h3>
            <p class="text-xs text-gray-400 mb-3">
                Autor: ${article.author} | Data dodania: ${formattedDate}
            </p>
            <p class="text-sm text-gray-800 whitespace-pre-line">${article.content}</p>
        `;
        
        articlesList.appendChild(articleCard);
    });
}

async function createNewArticle(event) {
    event.preventDefault();

    const title = document.getElementById('title').value;
    const subtitle = document.getElementById('subtitle').value;
    const author = document.getElementById('author').value;
    const content = document.getElementById('content').value;
    const createdAtInput = document.getElementById('created_at').value;

    const newArticle = { title, subtitle, author, content };
    
    if (createdAtInput) {
        newArticle.created_at = new Date(createdAtInput).toISOString();
    }

    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/article`, {
            method: 'POST',
            headers: {
                'apiKey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newArticle)
        });

        if (response.status !== 201 && response.status !== 200) {
            throw new Error(`Błąd: ${response.status}`);
        }

        articleForm.reset();
        fetchArticles();
    } catch (error) {
        console.error('Fetch error:', error);
        alert('Nie udało się dodać artykułu. Sprawdź, czy tytuł nie powtarza się w bazie.');
    }
}

sortSelect.addEventListener('change', fetchArticles);
articleForm.addEventListener('submit', createNewArticle);

const script = document.createElement('script');
script.src = 'https://cdn.jsdelivr.net/npm/dayjs@1/dayjs.min.js';
script.onload = () => { fetchArticles(); };
document.head.appendChild(script);