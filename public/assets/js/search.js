// =======================
// INIT SEARCH
// =======================
function initSearch() {
  const searchForm = document.querySelector('form[role="search"]');
  const searchInput = searchForm ? searchForm.querySelector('input[type="search"]') : null;

  if (!searchForm || !searchInput) return;

  // SUBMIT
  searchForm.addEventListener('submit', function(e) {
    e.preventDefault();
    handleSearch(searchInput);
    const beritaSection = document.getElementById('berita-terbaru');
    if (beritaSection) {
      beritaSection.scrollIntoView({ behavior: 'smooth' });
    }
  });

  // INPUT (LIVE SEARCH)
  searchInput.addEventListener('input', function() {
    if (searchInput.value.trim().length >= 2 || searchInput.value.length === 0) {
      handleSearch(searchInput);
    }
  });
}

// =======================
// HANDLE SEARCH (SATU PINTU)
// =======================
function handleSearch(searchInput) {
  if (typeof beritaData === 'undefined') return;
  const query = searchInput.value.toLowerCase().trim();

  // RESET KE DEFAULT
  if (query === '') {
    if (typeof currentPage !== 'undefined') currentPage = 1;

    const heroFeaturedContainer = document.getElementById('hero-featured');
    const featuredContainer = document.getElementById('main-featured');
    const sideFeaturedContainer = document.getElementById('side-featured');
    const heroCarousel = document.getElementById('heroCarousel');

    if (heroFeaturedContainer) heroFeaturedContainer.style.display = '';
    if (featuredContainer) featuredContainer.style.display = '';
    if (sideFeaturedContainer) sideFeaturedContainer.style.display = '';
    if (heroCarousel) heroCarousel.style.display = '';

    if (typeof displaySlider === 'function') displaySlider();
    if (typeof displayFeaturedBerita === 'function') displayFeaturedBerita();
    if (typeof displayBerita === 'function') displayBerita(1);
    if (typeof generatePagination === 'function') generatePagination();
    return;
  }

  const results = filterAndSortBerita(query);
  displaySearchResults(results, query);
}

// =======================
// FILTER + SORT BERITA
// =======================
function filterAndSortBerita(query) {
  const keywords = query.split(/\s+/).filter(Boolean);

  return beritaData
    .map(berita => {
      const titleLower = berita.title.toLowerCase();
      const excerptLower = berita.excerpt.toLowerCase();
      const dateLower = berita.date.toLowerCase();
      let score = 0;

      keywords.forEach(k => {
        if (titleLower.includes(k)) score += 3;
        if (excerptLower.includes(k)) score += 1;
        if (dateLower.includes(k)) score += 1;
      });

      return { ...berita, score };
    })
    .filter(b => b.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.uploadDate) - new Date(a.uploadDate);
    });
}

// =======================
// DISPLAY HASIL SEARCH
// =======================
function displaySearchResults(results, query) {
  const beritaContainer = document.getElementById('berita-list');
  if (!beritaContainer) return;

  // SEMBUNYIKAN FEATURED / CAROUSEL SAAT SEARCH
  const heroFeaturedContainer = document.getElementById('hero-featured');
  const featuredContainer = document.getElementById('main-featured');
  const sideFeaturedContainer = document.getElementById('side-featured');
  const heroCarousel = document.getElementById('heroCarousel');

  if (heroFeaturedContainer) heroFeaturedContainer.style.display = 'none';
  if (featuredContainer) featuredContainer.style.display = 'none';
  if (sideFeaturedContainer) sideFeaturedContainer.style.display = 'none';
  if (heroCarousel) heroCarousel.style.display = 'none';

  // JIKA TIDAK ADA HASIL
  if (results.length === 0) {
    beritaContainer.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="bi bi-search fs-1 text-muted"></i>
        <h4 class="mt-3">Tidak ada hasil untuk "${escapeHtml(query)}"</h4>
        <p class="text-muted">Coba kata kunci lain yang lebih spesifik</p>
      </div>
    `;

    const paginationContainer = document.getElementById('pagination-container');
    if (paginationContainer) paginationContainer.innerHTML = '';
    return;
  }

  // RENDER HASIL
  let html = '';
  results.forEach(berita => {
    html += `
      <div class="col-sm-6">
        <div class="card border-0">
          <a href="${berita.link}" class="text-decoration-none text-news">
            <img src="${berita.image}" class="card-img-top img-news rounded" alt="${berita.title}">
            <div class="card-body ps-0">
              <h3 class="card-title">${berita.title}</h3>
            </div>
          </a>
          <p class="card-text">${berita.excerpt}</p>
          <p class="text-muted">
            <i class="bi bi-calendar-event me-2"></i>${berita.date}
          </p>
        </div>
      </div>
    `;
  });

  beritaContainer.innerHTML = html;

  // HAPUS PAGINATION SAAT SEARCH
  const paginationContainer = document.getElementById('pagination-container');
  if (paginationContainer) paginationContainer.innerHTML = '';
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// =======================
// AUTO INIT SAAT DOM SIAP
// =======================
document.addEventListener('DOMContentLoaded', function() {
  initSearch();
});