/*
https://www.themealdb.com/api.php
https://restcountries.com/
*/
// ============================================
// Simple Meal Recipe App
// ============================================

// API Configuration
const API_URL = "https://www.themealdb.com/api/json/v1/1";
const COUNTRY_API_URL = "https://restcountries.com/v3.1/name";

// Global Variables
let allMeals = [];
const MEALS_PER_PAGE = 6;
let currentChunkIndex = 0;

// ============================================
// Function 1: Load All Meals on Page Load
// ============================================
function loadAllMeals() {
  allMeals = [];
  currentChunkIndex = 0;
  fetch(`${API_URL}/search.php?f=a`)
    .then((response) => response.json())
    .then((data) => {
      const meals = data.meals || [];
      allMeals = meals;

      displayMealsChunk();
      document.getElementById("loaderScreen").classList.add("d-none");
    })
    .catch((error) => {
      console.error("Error loading meals:", error);
      alert("Failed to load meals. Please refresh the page.");
      document.getElementById("loaderScreen").classList.add("d-none");
    });
}

// ============================================
// Function 2: Display Meals
// ============================================
function displayMeals(meals, appendData = false) {
  const container = document.getElementById("mealsContainer");

  if (!appendData) {
    container.innerHTML = "";
  }

  if (meals.length === 0 && !appendData) {
    container.innerHTML =
      '<div class="col-12"><p class="text-center">No meals found.</p></div>';
    document.getElementById("loadMoreBtn").classList.add("d-none");
    return;
  }

  meals.forEach((meal) => {
    const col = document.createElement("div");
    col.className = "col-md-4 col-sm-6 mb-4";

    col.innerHTML = `
        <div class="card h-100 shadow-sm">
            <img src="${meal.strMealThumb}"
                alt="${meal.strMeal}" class="card-img-top" style="height: 250px; object-fit: cover;">
            <div class="card-body">
                <h5 class="card-title">${meal.strMeal}</h5>
                <p class="card-text text-muted">${meal.strCategory || "N/A"}</p>
                <button class="btn btn-primary" onclick="showMealDetails('${meal.idMeal}')">
                    View Details
                </button>
            </div>
        </div>
    `;

    container.appendChild(col);
  });
}

// ============================================
// Function 3: Display Meals Chunk (6 meals)
// ============================================
function displayMealsChunk() {
  const startIndex = currentChunkIndex * MEALS_PER_PAGE;
  const endIndex = startIndex + MEALS_PER_PAGE;

  const chunk = allMeals.slice(startIndex, endIndex);

  if (chunk.length === 0) {
    document.getElementById("loadMoreBtn").classList.add("d-none");
    if (currentChunkIndex === 0) {
      displayMeals([], false);
    }
    return;
  }

  displayMeals(chunk, currentChunkIndex > 0);

  if (endIndex >= allMeals.length) {
    document.getElementById("loadMoreBtn").classList.add("d-none");
  } else {
    document.getElementById("loadMoreBtn").classList.remove("d-none");
  }
}

// ============================================
// Function 4: Load More Meals
// ============================================
function loadMoreMeals() {
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  loadMoreBtn.disabled = true;

  setTimeout(() => {
    currentChunkIndex++;
    displayMealsChunk();
    loadMoreBtn.disabled = false;
  }, 300);
}

// ============================================
// Function 5: Search Meals (by name + area filter)
// ============================================
function searchMeals(searchTerm, area = "") {
  let cleanedSearchTerm = sanitizeData(searchTerm);

  // Case 1: No search term and no area -> reset to default list
  if (!cleanedSearchTerm && !area) {
    loadAllMeals();
    return;
  }

  // Case 2: Area selected (with or without search term)
  if (area) {
    fetch(`${API_URL}/filter.php?a=${encodeURIComponent(area)}`)
      .then((response) => response.json())
      .then((data) => {
        let meals = data.meals || [];

        if (cleanedSearchTerm) {
          meals = meals.filter((meal) =>
            meal.strMeal.toLowerCase().includes(cleanedSearchTerm.toLowerCase())
          );
        }

        allMeals = meals;
        currentChunkIndex = 0;
        displayMealsChunk();
      })
      .catch((error) => {
        console.error("Error filtering meals:", error);
        alert("Failed to filter meals. Please try again");
      });
    return;
  }

  // Case 3: Only search term, no area
  fetch(`${API_URL}/search.php?s=${encodeURIComponent(cleanedSearchTerm)}`)
    .then((response) => response.json())
    .then((data) => {
      const meals = data.meals || [];
      allMeals = meals;
      currentChunkIndex = 0;
      displayMealsChunk();
    })
    .catch((error) => {
      console.error("Error loading meals:", error);
      alert("Failed to search meals. Please try again");
    });
}

function sanitizeData(input) {
  return input.trim().replace(/[<>]/g, "");
}

// ============================================
// Function 6: Show Meal Details
// ============================================
function showMealDetails(mealId) {
  document.getElementById("loaderScreen").classList.remove("d-none");

  fetch(`${API_URL}/lookup.php?i=${mealId}`)
    .then((response) => response.json())
    .then((data) => {
      const meal = data.meals && data.meals[0];

      if (!meal) {
        alert("Meal details not found.");
        document.getElementById("loaderScreen").classList.add("d-none");
        return;
      }

      renderMealDetails(meal);

      document.getElementById("mainContent").classList.add("d-none");
      document.getElementById("mealDetailsPage").classList.remove("d-none");

      document.getElementById("loaderScreen").classList.add("d-none");

      window.scrollTo({ top: 0, behavior: "smooth" });

      // Country API call
      if (meal.strArea) {
        loadCountryInfo(meal.strArea);
      }
    })
    .catch((error) => {
      console.error("Error loading meal details:", error);
      alert("Failed to load meal details. Please try again");
      document.getElementById("loaderScreen").classList.add("d-none");
    });
}

function renderMealDetails(meal) {
  const container = document.getElementById("mealDetailsContent");

  let ingredientsHTML = "";
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ingredient && ingredient.trim() !== "") {
      ingredientsHTML += `
        <li class="list-group-item">
          <i class="fas fa-check-circle me-2 text-primary"></i>
          <strong>${ingredient}</strong> - ${measure ? measure.trim() : ""}
        </li>
      `;
    }
  }

  let tagsHTML = "";
  if (meal.strTags) {
    const tags = meal.strTags.split(",");
    tagsHTML = tags
      .map((tag) => `<span class="badge bg-secondary me-1">${tag.trim()}</span>`)
      .join("");
  }

  container.innerHTML = `
    <div class="row">
      <div class="col-md-6">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="img-fluid mb-4">
      </div>
      <div class="col-md-6">
        <h2>${meal.strMeal}</h2>
        <p>
          <span class="badge bg-primary me-2">${meal.strCategory || "N/A"}</span>
          <span class="badge bg-info text-dark">${meal.strArea || "N/A"}</span>
        </p>
        ${tagsHTML ? `<p>${tagsHTML}</p>` : ""}

        <!-- Country Info Section (filled by Country API) -->
        <div id="countryInfo" class="mt-3"></div>

        ${
          meal.strYoutube
            ? `<a href="${meal.strYoutube}" target="_blank" class="btn btn-danger mt-2">
                <i class="fab fa-youtube me-2"></i>Watch Video
               </a>`
            : ""
        }
      </div>
    </div>

    <h3>Ingredients</h3>
    <ul class="list-group mb-4">
      ${ingredientsHTML}
    </ul>

    <h3>Instructions</h3>
    <p>${meal.strInstructions ? meal.strInstructions.replace(/\r?\n/g, "<br>") : "No instructions available."}</p>
  `;
}

// ============================================
// Function 7: Country API - Load Country Info
// ============================================
function loadCountryInfo(areaName) {
  const countryInfoBox = document.getElementById("countryInfo");

  const countryName = mapAreaToCountry(areaName);

  if (!countryName) {
    countryInfoBox.innerHTML = "";
    return;
  }

  countryInfoBox.innerHTML = `<p class="text-muted"><i class="fas fa-spinner fa-spin me-2"></i>Loading country info...</p>`;

  fetch(`${COUNTRY_API_URL}/${encodeURIComponent(countryName)}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Country not found");
      }
      return response.json();
    })
    .then((data) => {
      const country = Array.isArray(data) ? data[0] : data;

      countryInfoBox.innerHTML = `
        <div class="card">
          <div class="card-body d-flex align-items-center gap-3">
            <img src="${country.flags?.png}" alt="${country.name?.common} flag"
                 style="width: 60px; border: 1px solid #ddd;">
            <div>
              <h5 class="mb-1">${country.name?.common}</h5>
              <p class="mb-0 text-muted">
                <i class="fas fa-city me-1"></i> ${country.capital ? country.capital[0] : "N/A"}
                &nbsp;|&nbsp;
                <i class="fas fa-globe me-1"></i> ${country.region || "N/A"}
                &nbsp;|&nbsp;
                <i class="fas fa-users me-1"></i> ${country.population ? country.population.toLocaleString() : "N/A"}
              </p>
            </div>
          </div>
        </div>
      `;
    })
    .catch((error) => {
      console.error("Error loading country info:", error);
      countryInfoBox.innerHTML = "";
    });
}

function mapAreaToCountry(area) {
  const map = {
    American: "United States",
    British: "United Kingdom",
    Canadian: "Canada",
    Chinese: "China",
    Croatian: "Croatia",
    Dutch: "Netherlands",
    Egyptian: "Egypt",
    Filipino: "Philippines",
    French: "France",
    Greek: "Greece",
    Indian: "India",
    Irish: "Ireland",
    Italian: "Italy",
    Jamaican: "Jamaica",
    Japanese: "Japan",
    Kenyan: "Kenya",
    Malaysian: "Malaysia",
    Mexican: "Mexico",
    Moroccan: "Morocco",
    Norwegian: "Norway",
    Polish: "Poland",
    Portuguese: "Portugal",
    Russian: "Russia",
    "Saudi Arabian": "Saudi Arabia",
    Slovakian: "Slovakia",
    Spanish: "Spain",
    Syrian: "Syria",
    Thai: "Thailand",
    Tunisian: "Tunisia",
    Turkish: "Turkey",
    Ukrainian: "Ukraine",
    Uruguayan: "Uruguay",
    Venezulan: "Venezuela",
    Vietnamese: "Vietnam",
    Algerian: "Algeria",
    Argentinian: "Argentina",
    Australian: "Australia",
  };

  return map[area] || null;
}

// ============================================
// Function 8: Back Button - Return to Meals List
// ============================================
function backToMeals() {
  document.getElementById("mealDetailsPage").classList.add("d-none");
  document.getElementById("mainContent").classList.remove("d-none");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ============================================
// Function 9: Toggle Dark Mode
// ============================================
function toggleDarkMode() {
  const body = document.body;
  const isDark = body.classList.toggle("dark-mode");
  localStorage.setItem("darkMode", isDark);

  const icon = document.getElementById("darkModeIcon");
  icon.className = isDark ? "fas fa-sun" : "fas fa-moon";
}

function loadDarkMode() {
  const savedMode = localStorage.getItem("darkMode");
  if (savedMode === "true") {
    document.body.classList.add("dark-mode");
    document.getElementById("darkModeIcon").classList = "fas fa-sun";
  }
}

// ============================================
// Initialization
// ============================================
window.addEventListener("DOMContentLoaded", function () {
  loadDarkMode();
  loadAllMeals();

  document
    .getElementById("searchForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      const searchTerm = document.getElementById("searchInput").value;
      const area = document.getElementById("areaFilter").value;
      searchMeals(searchTerm, area);
    });

  document
    .getElementById("darkModeToggle")
    .addEventListener("click", toggleDarkMode);

  document
    .getElementById("loadMoreBtn")
    .addEventListener("click", loadMoreMeals);

  document
    .getElementById("backButton")
    .addEventListener("click", backToMeals);
});
