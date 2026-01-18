const API_URL = "https://restcountries.com/v3.1/all?fields=name,capital,region,population,flags";

const container = document.getElementById("countries");
const statusDiv = document.getElementById("status");
const searchInput = document.getElementById("searchInput");
const regionFilter = document.getElementById("regionFilter");
const sortSelect = document.getElementById("sortPopulation");
const loadMoreBtn = document.getElementById("loadMoreBtn");

let allCountries = [];
let visibleCount = 20;

/* ---------- UI STATES ---------- */
function showLoading() {
  statusDiv.textContent = "Loading country data...";
  statusDiv.style.color = "#333";
}

function showError(message) {
  statusDiv.innerHTML = `${message} <button onclick="fetchCountries()">Retry</button>`;
  statusDiv.style.color = "red";
}

function clearStatus() {
  statusDiv.textContent = "";
}

/* ---------- FETCH DATA ---------- */
async function fetchCountries() {
  try {
    showLoading();
    container.innerHTML = "";

    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("API error");

    const data = await response.json();
    allCountries = data;
    visibleCount = 20;
    applyFilters();
  } catch {
    showError("Failed to load country data ❌");
  }
}

/* ---------- FILTER / SORT ---------- */
function applyFilters() {
  let filtered = [...allCountries];

  const searchText = searchInput.value.toLowerCase();
  const region = regionFilter.value;
  const sortOrder = sortSelect.value;

  if (searchText) {
    filtered = filtered.filter(c =>
      c.name.common.toLowerCase().includes(searchText)
    );
  }

  if (region !== "all") {
    filtered = filtered.filter(c => c.region === region);
  }

  if (sortOrder === "asc") {
    filtered.sort((a, b) => a.population - b.population);
  } else if (sortOrder === "desc") {
    filtered.sort((a, b) => b.population - a.population);
  }

  renderCountries(filtered.slice(0, visibleCount), filtered.length);
}

/* ---------- RENDER ---------- */
function renderCountries(countries, total) {
  clearStatus();
  container.innerHTML = "";

  if (countries.length === 0) {
    statusDiv.textContent = "No countries found.";
    return;
  }

  countries.forEach(country => {
    const div = document.createElement("div");
    div.className = "country";

    div.innerHTML = `
      <img src="${country.flags.png}" alt="Flag of ${country.name.common}">
      <div class="country-info">
        <h3>${country.name.common}</h3>
        <p><strong>Capital:</strong> ${country.capital?.[0] || "N/A"}</p>
        <p><strong>Region:</strong> ${country.region}</p>
        <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
      </div>
    `;

    container.appendChild(div);
  });

  loadMoreBtn.style.display = visibleCount < total ? "block" : "none";
}

/* ---------- EVENTS ---------- */
searchInput.addEventListener("input", applyFilters);
regionFilter.addEventListener("change", applyFilters);
sortSelect.addEventListener("change", applyFilters);

loadMoreBtn.addEventListener("click", () => {
  visibleCount += 20;
  applyFilters();
});

/* ---------- INIT ---------- */
fetchCountries();
