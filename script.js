const STORAGE_KEY = "tripwise_app_data_v1";

// Application state
let state = {
    trips: [],
    activeTripId: null,
    favourites: [],
    theme: "light",
    selectedCity: null,
    lastSearchQuery: "",
    lastCurrencyQuery: null,
    editingActivityId: null
};

// DOM elements
const navButtons = document.querySelectorAll(".nav-btn");
const viewSections = document.querySelectorAll(".view-section");
const themeToggleBtn = document.querySelector("#theme-toggle");

const tripForm = document.querySelector("#trip-form");
const tripNameInput = document.querySelector("#trip-name-input");
const tripBudgetInput = document.querySelector("#trip-budget-input");
const tripFormError = document.querySelector("#trip-form-error");
const activeTripInfo = document.querySelector("#active-trip-info");

const favouritesList = document.querySelector("#favourites-list");
const favouritesEmpty = document.querySelector("#favourites-empty");

const searchForm = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const searchBtn = document.querySelector("#search-btn");
const searchStatus = document.querySelector("#search-status");
const searchRetryBox = document.querySelector("#search-retry-box");
const searchRetryBtn = document.querySelector("#search-retry-btn");
const searchResultsList = document.querySelector("#search-results");

const destinationCard = document.querySelector("#destination-card");
const destTitle = document.querySelector("#dest-title");
const destMeta = document.querySelector("#dest-meta");
const favBtn = document.querySelector("#fav-btn");
const refreshWeatherBtn = document.querySelector("#refresh-weather-btn");
const weatherStatus = document.querySelector("#weather-status");
const weatherRetryBox = document.querySelector("#weather-retry-box");
const weatherRetryBtn = document.querySelector("#weather-retry-btn");
const weatherContent = document.querySelector("#weather-content");
const currentTemp = document.querySelector("#current-temp");
const currentCondition = document.querySelector("#current-condition");
const currentHumidity = document.querySelector("#current-humidity");
const currentWind = document.querySelector("#current-wind");
const currentRain = document.querySelector("#current-rain");
const currentSun = document.querySelector("#current-sun");
const forecastGrid = document.querySelector("#forecast-grid");

const currencyForm = document.querySelector("#currency-form");
const amountInput = document.querySelector("#amount-input");
const fromCurrency = document.querySelector("#from-currency");
const toCurrency = document.querySelector("#to-currency");
const convertBtn = document.querySelector("#convert-btn");
const currencyStatus = document.querySelector("#currency-status");
const currencyRetryBox = document.querySelector("#currency-retry-box");
const currencyRetryBtn = document.querySelector("#currency-retry-btn");
const currencyResult = document.querySelector("#currency-result");

const exportTripBtn = document.querySelector("#export-trip-btn");
const printTripBtn = document.querySelector("#print-trip-btn");
const summaryBudget = document.querySelector("#summary-budget");
const summarySpent = document.querySelector("#summary-spent");
const summaryRemaining = document.querySelector("#summary-remaining");

const activityForm = document.querySelector("#activity-form");
const actDay = document.querySelector("#act-day");
const actTime = document.querySelector("#act-time");
const actTitle = document.querySelector("#act-title");
const actCategory = document.querySelector("#act-category");
const actCost = document.querySelector("#act-cost");
const actSubmitBtn = document.querySelector("#act-submit-btn");
const actCancelBtn = document.querySelector("#act-cancel-btn");
const activityError = document.querySelector("#activity-error");
const filterDay = document.querySelector("#filter-day");
const filterCategory = document.querySelector("#filter-category");
const itineraryEmpty = document.querySelector("#itinerary-empty");
const itineraryList = document.querySelector("#itinerary-list");

const savedTripsGrid = document.querySelector("#saved-trips-grid");
const savedTripsEmpty = document.querySelector("#saved-trips-empty");

const compareForm = document.querySelector("#compare-form");
const compareCity1 = document.querySelector("#compare-city-1");
const compareCity2 = document.querySelector("#compare-city-2");
const compareBtn = document.querySelector("#compare-btn");
const compareStatus = document.querySelector("#compare-status");
const compareGrid = document.querySelector("#compare-grid");

// Weather code helper
function describeWeatherCode(code) {
    const descriptions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Rime fog",
        51: "Light drizzle",
        53: "Drizzle",
        55: "Dense drizzle",
        61: "Light rain",
        63: "Rain",
        65: "Heavy rain",
        71: "Light snow",
        73: "Snow",
        75: "Heavy snow",
        80: "Rain showers",
        95: "Thunderstorm"
    };
    return descriptions[code] || "Weather update";
}

// LocalStorage persistence
function saveState() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                trips: state.trips,
                activeTripId: state.activeTripId,
                favourites: state.favourites,
                theme: state.theme
            })
        );
    } catch (err) {
        console.error("Failed to save to localStorage:", err);
    }
}

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.trips)) state.trips = parsed.trips;
        if (parsed.activeTripId) state.activeTripId = parsed.activeTripId;
        if (Array.isArray(parsed.favourites)) state.favourites = parsed.favourites;
        if (parsed.theme === "dark" || parsed.theme === "light") state.theme = parsed.theme;
    } catch (err) {
        console.error("Invalid localStorage data, resetting:", err);
        state.trips = [];
        state.activeTripId = null;
        state.favourites = [];
    }
}

function getActiveTrip() {
    return state.trips.find((t) => t.id === state.activeTripId) || null;
}

// Theme toggle
function applyTheme() {
    document.body.classList.toggle("dark-mode", state.theme === "dark");
    themeToggleBtn.textContent = state.theme === "dark" ? "Light Mode" : "Dark Mode";
}

themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
});

// Single-page view navigation
function switchView(viewName) {
    navButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    viewSections.forEach((sec) => {
        sec.hidden = sec.id !== `view-${viewName}`;
    });
}

navButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
});

// Trip management
tripForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = tripNameInput.value.trim();
    const budget = Number(tripBudgetInput.value || 0);

    if (name.length < 2) {
        tripFormError.textContent = "Trip name must be at least 2 characters.";
        tripFormError.hidden = false;
        return;
    }
    if (Number.isNaN(budget) || budget < 0) {
        tripFormError.textContent = "Budget must be 0 or greater.";
        tripFormError.hidden = false;
        return;
    }

    tripFormError.hidden = true;
    const newTrip = {
        id: Date.now(),
        name,
        budget,
        destination: state.selectedCity ? `${state.selectedCity.name}, ${state.selectedCity.country || ""}` : "Not set",
        activities: []
    };

    state.trips.push(newTrip);
    state.activeTripId = newTrip.id;
    tripForm.reset();
    saveState();
    renderAll();
});

function renderActiveTripInfo() {
    const trip = getActiveTrip();
    if (!trip) {
        activeTripInfo.innerHTML = `<p class="muted">No trip selected. Create or select a trip.</p>`;
        return;
    }

    activeTripInfo.innerHTML = `
        <strong>${escapeHtml(trip.name)}</strong>
        <p class="muted">Destination: ${escapeHtml(trip.destination || "Not set")}</p>
        <p class="muted">Activities: ${trip.activities.length}</p>
    `;
}

function renderSavedTrips() {
    savedTripsGrid.innerHTML = "";
    savedTripsEmpty.hidden = state.trips.length > 0;

    state.trips.forEach((trip) => {
        const spent = trip.activities.reduce((sum, a) => sum + Number(a.cost || 0), 0);
        const card = document.createElement("div");
        card.className = "trip-card";
        card.innerHTML = `
            <h3>${escapeHtml(trip.name)}</h3>
            <p class="muted">Destination: ${escapeHtml(trip.destination || "Not set")}</p>
            <p>Budget: <strong>${trip.budget}</strong> | Spent: <strong>${spent}</strong></p>
            <p class="muted">${trip.activities.length} activities</p>
            <div class="header-actions">
                <button type="button" class="primary-btn" data-action="select-trip" data-id="${trip.id}">Open</button>
                <button type="button" class="danger-btn" data-action="delete-trip" data-id="${trip.id}">Delete</button>
            </div>
        `;
        savedTripsGrid.appendChild(card);
    });
}

// Event delegation for Saved Trips
savedTripsGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    if (btn.dataset.action === "select-trip") {
        state.activeTripId = id;
        state.editingActivityId = null;
        saveState();
        renderAll();
        switchView("dashboard");
    } else if (btn.dataset.action === "delete-trip") {
        if (!confirm("Delete this trip and all its activities?")) return;
        state.trips = state.trips.filter((t) => t.id !== id);
        if (state.activeTripId === id) {
            state.activeTripId = state.trips[0]?.id || null;
        }
        saveState();
        renderAll();
    }
});

// Destination Search (Open-Meteo Geocoding API)
async function searchDestinations(query) {
    state.lastSearchQuery = query;
    searchStatus.textContent = "Searching destinations...";
    searchRetryBox.hidden = true;
    searchResultsList.innerHTML = "";
    searchBtn.disabled = true;

    try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        const results = data.results || [];

        if (results.length === 0) {
            searchStatus.textContent = "No matching destinations found.";
            return;
        }

        searchStatus.textContent = `Found ${results.length} location(s):`;
        results.forEach((city) => {
            const li = document.createElement("li");
            const locationText = [city.name, city.admin1, city.country].filter(Boolean).join(", ");
            li.innerHTML = `
                <div>
                    <strong>${escapeHtml(locationText)}</strong>
                    <div class="muted">Lat: ${city.latitude.toFixed(2)}, Lon: ${city.longitude.toFixed(2)}</div>
                </div>
                <button type="button" class="primary-btn" data-city='${JSON.stringify(city).replace(/'/g, "&#39;")}'>Select</button>
            `;
            searchResultsList.appendChild(li);
        });
    } catch (err) {
        searchStatus.textContent = "Failed to search destinations. Check your connection.";
        searchRetryBox.hidden = false;
    } finally {
        searchBtn.disabled = false;
    }
}

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = cityInput.value.trim();
    if (!query) {
        searchStatus.textContent = "Please enter a city name to search.";
        return;
    }
    searchDestinations(query);
});

searchRetryBtn.addEventListener("click", () => {
    if (state.lastSearchQuery) searchDestinations(state.lastSearchQuery);
});

// Event delegation on search results
searchResultsList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-city]");
    if (!btn) return;
    const city = JSON.parse(btn.dataset.city);
    selectDestination(city);
});

function selectDestination(city) {
    state.selectedCity = city;
    const activeTrip = getActiveTrip();
    if (activeTrip) {
        activeTrip.destination = [city.name, city.country].filter(Boolean).join(", ");
        saveState();
        renderActiveTripInfo();
        renderSavedTrips();
    }
    loadWeatherForCity(city);
    updateFavouriteButton();
}

// Weather & Local Time (Open-Meteo Weather API)
async function loadWeatherForCity(city) {
    destinationCard.hidden = false;
    destTitle.textContent = [city.name, city.country].filter(Boolean).join(", ");
    destMeta.textContent = `Timezone: ${city.timezone || "UTC"}`;

    weatherStatus.textContent = "Loading weather data...";
    weatherRetryBox.hidden = true;
    weatherContent.hidden = true;

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        const cur = data.current;
        const daily = data.daily;

        // Format local time in destination timezone
        let localTime = "";
        try {
            localTime = new Intl.DateTimeFormat("en-US", {
                timeZone: data.timezone || city.timezone || "UTC",
                dateStyle: "medium",
                timeStyle: "short"
            }).format(new Date());
        } catch {
            localTime = data.timezone || "UTC";
        }

        destMeta.textContent = `Timezone: ${data.timezone || city.timezone} | Local Time: ${localTime}`;
        currentTemp.textContent = `${Math.round(cur.temperature_2m)}°C`;
        currentCondition.textContent = describeWeatherCode(cur.weather_code);
        currentHumidity.textContent = `${cur.relative_humidity_2m}%`;
        currentWind.textContent = `${cur.wind_speed_10m} km/h`;
        currentRain.textContent = `${daily.precipitation_probability_max[0] ?? 0}%`;

        const sunrise = daily.sunrise[0] ? daily.sunrise[0].slice(11, 16) : "--";
        const sunset = daily.sunset[0] ? daily.sunset[0].slice(11, 16) : "--";
        currentSun.textContent = `${sunrise} / ${sunset}`;

        forecastGrid.innerHTML = "";
        for (let i = 0; i < Math.min(7, daily.time.length); i++) {
            const card = document.createElement("div");
            card.className = "forecast-card";
            card.innerHTML = `
                <strong>${daily.time[i].slice(5)}</strong>
                <div class="muted">${describeWeatherCode(daily.weather_code[i])}</div>
                <div><strong>${Math.round(daily.temperature_2m_max[i])}° / ${Math.round(daily.temperature_2m_min[i])}°</strong></div>
                <div class="muted">Rain: ${daily.precipitation_probability_max[i] ?? 0}%</div>
            `;
            forecastGrid.appendChild(card);
        }

        weatherStatus.textContent = "";
        weatherContent.hidden = false;
    } catch (err) {
        weatherStatus.textContent = "Failed to load weather data.";
        weatherRetryBox.hidden = false;
    }
}

refreshWeatherBtn.addEventListener("click", () => {
    if (state.selectedCity) loadWeatherForCity(state.selectedCity);
});

weatherRetryBtn.addEventListener("click", () => {
    if (state.selectedCity) loadWeatherForCity(state.selectedCity);
});

// Favourite Destinations
function isCityFavourite(city) {
    if (!city) return false;
    return state.favourites.some(
        (fav) => fav.name === city.name && fav.latitude === city.latitude && fav.longitude === city.longitude
    );
}

function updateFavouriteButton() {
    favBtn.textContent = isCityFavourite(state.selectedCity) ? "★ Favourited" : "☆ Favourite";
}

favBtn.addEventListener("click", () => {
    if (!state.selectedCity) return;
    if (isCityFavourite(state.selectedCity)) {
        state.favourites = state.favourites.filter(
            (fav) => !(fav.name === state.selectedCity.name && fav.latitude === state.selectedCity.latitude)
        );
    } else {
        state.favourites.push(state.selectedCity);
    }
    saveState();
    updateFavouriteButton();
    renderFavourites();
});

function renderFavourites() {
    favouritesList.innerHTML = "";
    favouritesEmpty.hidden = state.favourites.length > 0;

    state.favourites.forEach((city, idx) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span>${escapeHtml(city.name)}${city.country ? ", " + escapeHtml(city.country) : ""}</span>
            <div class="header-actions">
                <button type="button" class="secondary-btn" data-fav-action="load" data-index="${idx}">View</button>
                <button type="button" class="danger-btn" data-fav-action="remove" data-index="${idx}">×</button>
            </div>
        `;
        favouritesList.appendChild(li);
    });
}

favouritesList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-fav-action]");
    if (!btn) return;
    const idx = Number(btn.dataset.index);
    const city = state.favourites[idx];
    if (!city) return;

    if (btn.dataset.favAction === "load") {
        selectDestination(city);
        switchView("dashboard");
    } else if (btn.dataset.favAction === "remove") {
        state.favourites.splice(idx, 1);
        saveState();
        updateFavouriteButton();
        renderFavourites();
    }
});

// Currency Converter (Frankfurter API)
async function convertCurrency(amount, from, to) {
    state.lastCurrencyQuery = { amount, from, to };
    currencyStatus.textContent = "Converting...";
    currencyRetryBox.hidden = true;
    currencyResult.hidden = true;
    convertBtn.disabled = true;

    if (from === to) {
        currencyStatus.textContent = "";
        currencyResult.textContent = `${amount} ${from} = ${amount.toFixed(2)} ${to}`;
        currencyResult.hidden = false;
        convertBtn.disabled = false;
        return;
    }

    try {
        const url = `https://api.frankfurter.dev/v1/latest?amount=${amount}&from=${from}&to=${to}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        const converted = data.rates[to];
        currencyStatus.textContent = "";
        currencyResult.textContent = `${amount} ${from} = ${converted.toFixed(2)} ${to} (as of ${data.date})`;
        currencyResult.hidden = false;
    } catch (err) {
        currencyStatus.textContent = "Failed to fetch exchange rate.";
        currencyRetryBox.hidden = false;
    } finally {
        convertBtn.disabled = false;
    }
}

currencyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = Number(amountInput.value);
    if (!amountInput.value || Number.isNaN(amount) || amount <= 0) {
        currencyStatus.textContent = "Please enter a valid positive amount.";
        return;
    }
    convertCurrency(amount, fromCurrency.value, toCurrency.value);
});

currencyRetryBtn.addEventListener("click", () => {
    if (state.lastCurrencyQuery) {
        const { amount, from, to } = state.lastCurrencyQuery;
        convertCurrency(amount, from, to);
    }
});

// Itinerary CRUD, Sorting, Filtering & Budget Calculation
activityForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const trip = getActiveTrip();
    if (!trip) {
        activityError.textContent = "Create or select a trip in the sidebar first.";
        activityError.hidden = false;
        return;
    }

    const day = Number(actDay.value);
    const time = actTime.value;
    const title = actTitle.value.trim();
    const category = actCategory.value;
    const cost = Number(actCost.value || 0);

    if (!Number.isInteger(day) || day < 1) {
        activityError.textContent = "Day must be 1 or greater.";
        activityError.hidden = false;
        return;
    }
    if (!time) {
        activityError.textContent = "Please select a time.";
        activityError.hidden = false;
        return;
    }
    if (title.length < 2) {
        activityError.textContent = "Activity title must be at least 2 characters.";
        activityError.hidden = false;
        return;
    }
    if (Number.isNaN(cost) || cost < 0) {
        activityError.textContent = "Cost must be 0 or greater.";
        activityError.hidden = false;
        return;
    }

    activityError.hidden = true;

    if (state.editingActivityId !== null) {
        const existing = trip.activities.find((a) => a.id === state.editingActivityId);
        if (existing) {
            existing.day = day;
            existing.time = time;
            existing.title = title;
            existing.category = category;
            existing.cost = cost;
        }
        state.editingActivityId = null;
        actSubmitBtn.textContent = "Add Activity";
        actCancelBtn.hidden = true;
    } else {
        trip.activities.push({
            id: Date.now(),
            day,
            time,
            title,
            category,
            cost
        });
    }

    activityForm.reset();
    saveState();
    renderAll();
});

actCancelBtn.addEventListener("click", () => {
    state.editingActivityId = null;
    actSubmitBtn.textContent = "Add Activity";
    actCancelBtn.hidden = true;
    activityError.hidden = true;
    activityForm.reset();
});

function renderItinerary() {
    itineraryList.innerHTML = "";
    const trip = getActiveTrip();

    if (!trip) {
        summaryBudget.textContent = "0";
        summarySpent.textContent = "0";
        summaryRemaining.textContent = "0";
        itineraryEmpty.textContent = "Select or create a trip and add activities to build your itinerary.";
        itineraryEmpty.hidden = false;
        filterDay.innerHTML = `<option value="all">All Days</option>`;
        return;
    }

    // Calculate budget summary using reduce
    const spent = trip.activities.reduce((sum, a) => sum + Number(a.cost || 0), 0);
    summaryBudget.textContent = trip.budget;
    summarySpent.textContent = spent;
    summaryRemaining.textContent = trip.budget - spent;

    // Populate day filter options dynamically
    const currentDayFilter = filterDay.value;
    const uniqueDays = [...new Set(trip.activities.map((a) => a.day))].sort((a, b) => a - b);
    filterDay.innerHTML = `<option value="all">All Days</option>`;
    uniqueDays.forEach((d) => {
        const opt = document.createElement("option");
        opt.value = String(d);
        opt.textContent = `Day ${d}`;
        filterDay.appendChild(opt);
    });
    if (uniqueDays.includes(Number(currentDayFilter))) {
        filterDay.value = currentDayFilter;
    }

    // Filter & sort by Day then Time
    const visible = trip.activities
        .filter((a) => {
            const matchDay = filterDay.value === "all" || a.day === Number(filterDay.value);
            const matchCat = filterCategory.value === "all" || a.category === filterCategory.value;
            return matchDay && matchCat;
        })
        .sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));

    if (trip.activities.length === 0) {
        itineraryEmpty.textContent = "No activities in this trip yet. Add your first activity above!";
        itineraryEmpty.hidden = false;
        return;
    }

    if (visible.length === 0) {
        itineraryEmpty.textContent = "No activities match the selected filters.";
        itineraryEmpty.hidden = false;
        return;
    }

    itineraryEmpty.hidden = true;
    visible.forEach((act) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <div>
                <strong>Day ${act.day} • ${escapeHtml(act.time)} — ${escapeHtml(act.title)}</strong>
                <div class="muted">${escapeHtml(act.category)} | Cost: ${act.cost}</div>
            </div>
            <div class="header-actions">
                <button type="button" class="secondary-btn" data-act-action="edit" data-id="${act.id}">Edit</button>
                <button type="button" class="danger-btn" data-act-action="delete" data-id="${act.id}">Delete</button>
            </div>
        `;
        itineraryList.appendChild(li);
    });
}

// Event delegation for Itinerary actions
itineraryList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act-action]");
    if (!btn) return;
    const trip = getActiveTrip();
    if (!trip) return;

    const id = Number(btn.dataset.id);
    if (btn.dataset.actAction === "edit") {
        const act = trip.activities.find((a) => a.id === id);
        if (!act) return;
        state.editingActivityId = id;
        actDay.value = act.day;
        actTime.value = act.time;
        actTitle.value = act.title;
        actCategory.value = act.category;
        actCost.value = act.cost;
        actSubmitBtn.textContent = "Save Changes";
        actCancelBtn.hidden = false;
        actTitle.focus();
    } else if (btn.dataset.actAction === "delete") {
        if (!confirm("Delete this activity?")) return;
        trip.activities = trip.activities.filter((a) => a.id !== id);
        saveState();
        renderAll();
    }
});

filterDay.addEventListener("change", renderItinerary);
filterCategory.addEventListener("change", renderItinerary);

// Export JSON & Print
exportTripBtn.addEventListener("click", () => {
    const trip = getActiveTrip();
    if (!trip) {
        alert("Select a trip first to export.");
        return;
    }
    const blob = new Blob([JSON.stringify(trip, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${trip.name.toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
});

printTripBtn.addEventListener("click", () => window.print());

// Destination Comparison (Advanced Feature)
async function fetchCityAndWeather(cityName) {
    const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
    );
    if (!geoRes.ok) throw new Error("Geocoding failed");
    const geoData = await geoRes.json();
    const city = geoData.results?.[0];
    if (!city) throw new Error(`City "${cityName}" not found`);

    const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
    );
    if (!weatherRes.ok) throw new Error("Weather failed");
    const weatherData = await weatherRes.json();

    return { city, current: weatherData.current, timezone: weatherData.timezone };
}

compareForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const c1 = compareCity1.value.trim();
    const c2 = compareCity2.value.trim();

    if (!c1 || !c2) {
        compareStatus.textContent = "Please enter two city names to compare.";
        return;
    }

    compareStatus.textContent = "Comparing destinations...";
    compareGrid.innerHTML = "";
    compareBtn.disabled = true;

    try {
        const [res1, res2] = await Promise.all([fetchCityAndWeather(c1), fetchCityAndWeather(c2)]);
        compareStatus.textContent = "";

        [res1, res2].forEach((item) => {
            const card = document.createElement("div");
            card.className = "compare-card";
            card.innerHTML = `
                <h3>${escapeHtml(item.city.name)}, ${escapeHtml(item.city.country || "")}</h3>
                <p><strong>Temperature:</strong> ${Math.round(item.current.temperature_2m)}°C</p>
                <p><strong>Condition:</strong> ${describeWeatherCode(item.current.weather_code)}</p>
                <p><strong>Humidity:</strong> ${item.current.relative_humidity_2m}%</p>
                <p><strong>Wind Speed:</strong> ${item.current.wind_speed_10m} km/h</p>
                <p class="muted">Timezone: ${escapeHtml(item.timezone || "UTC")}</p>
            `;
            compareGrid.appendChild(card);
        });
    } catch (err) {
        compareStatus.textContent = err.message || "Failed to compare destinations.";
    } finally {
        compareBtn.disabled = false;
    }
});

// Simple HTML escaping helper
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text ?? "");
    return div.innerHTML;
}

function renderAll() {
    renderActiveTripInfo();
    renderSavedTrips();
    renderFavourites();
    renderItinerary();
}

// Initialize app
loadState();
applyTheme();
renderAll();
