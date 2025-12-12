const API_KEY = '53683004-162f3f85862c4972e586e2d2d'; 
const BASE_URL = 'https://pixabay.com/api/';
const PER_PAGE = 12; 

let currentPage = 1;
let totalHits = 0;

const galleryElement = document.getElementById('gallery');
const loadMoreBtn = document.getElementById('load-more-btn');
const statusMessage = document.getElementById('status-message');

/**
 * @param {number} page
 * @returns {Promise<object>}
 */
async function fetchImages(page) {
    const url = `${BASE_URL}?key=${API_KEY}&editors_choice=true&safesearch=true&image_type=photo&per_page=${PER_PAGE}&page=${page}`;
    
    statusMessage.textContent = 'Завантаження...';
    loadMoreBtn.disabled = true;

    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Помилка запиту: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.totalHits === 0) {
            galleryElement.innerHTML = '<p style="text-align: center;">На жаль, за запитом "Вибір Редакції" нічого не знайдено.</p>';
            return null;
        }

        totalHits = data.totalHits;
        return data.hits;

    } catch (error) {
        console.error('Помилка при отриманні даних:', error);
        statusMessage.textContent = `Помилка: ${error.message}. Перевірте ваш API-ключ.`;
        return null;
    } finally {
        statusMessage.textContent = '';
        loadMoreBtn.disabled = false; 
    }
}

/**
 * @param {Array} images
 */
function renderImages(images) {
    if (!images || images.length === 0) return;

    images.forEach(image => {
        const card = document.createElement('a');
        card.className = 'image-card';
        card.href = image.pageURL;
        card.target = '_blank';

        const img = document.createElement('img');
        img.src = image.webformatURL;
        img.alt = image.tags;
        img.loading = 'lazy';

        const info = document.createElement('div');
        info.className = 'image-info';
        info.innerHTML = `
            <p>👁️ ${image.views} | ❤️ ${image.likes}</p>
            <p>Теги: ${image.tags.split(',').slice(0, 3).join(', ')}</p>
        `;

        card.appendChild(img);
        card.appendChild(info);
        
        galleryElement.appendChild(card);
    });
}

async function handleLoadMore() {
    if (currentPage * PER_PAGE >= totalHits && totalHits > 0) {
        statusMessage.textContent = 'Ви завантажили всі доступні зображення!';
        loadMoreBtn.disabled = true;
        loadMoreBtn.style.display = 'none'; 
        return;
    }

    currentPage++;

    const images = await fetchImages(currentPage);
    if (images) {
        renderImages(images);
    }
    
    if (currentPage * PER_PAGE >= totalHits) {
        statusMessage.textContent = 'Ви завантажили всі доступні зображення!';
        loadMoreBtn.disabled = true;
        loadMoreBtn.style.display = 'none';
    }
}

async function initialize() {
    loadMoreBtn.addEventListener('click', handleLoadMore);

    const images = await fetchImages(currentPage);
    if (images) {
        renderImages(images);
    }
    
    if (currentPage * PER_PAGE >= totalHits && totalHits > 0) {
        loadMoreBtn.style.display = 'none';
    }
}

document.addEventListener('DOMContentLoaded', initialize);