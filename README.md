# TripWise — Smart Travel Planner

## Project Description

TripWise is a simple, single-page travel planning web application built with HTML, CSS, and Vanilla JavaScript. It helps users search destinations, view live weather and 7-day forecasts, convert travel budgets across currencies, compare cities, and manage day-wise trip itineraries with `localStorage` persistence.

## Problem Statement

Planning a trip often requires juggling multiple websites for destination weather, local timezones, currency conversion, and itinerary/budget tracking. TripWise brings these together in one lightweight dashboard without requiring a backend or user login.

## Features

### Core Features
- **Destination Search:** Search cities using the Open-Meteo Geocoding API with loading, empty, and retry states.
- **Weather & Local Time:** Displays current temperature, condition, humidity, wind speed, rain probability, sunrise/sunset, local time, and a 7-day forecast.
- **Currency Converter:** Converts travel budgets using live exchange rates from the Frankfurter API with validation and retry handling.
- **Day-Wise Itinerary Management:** Create, edit, and delete activities; filter by day and category; automatically sort by day and time; and calculate total spent vs. remaining budget.
- **Saved Trips & LocalStorage:** Create, open, and delete multiple trips with automatic persistence across browser refreshes.

### Advanced Features Implemented
1. **Destination Comparison:** Compare two cities side-by-side (temperature, condition, humidity, wind speed, timezone).
2. **Favourite Destinations:** Save/remove favourite cities in `localStorage` for quick one-click loading.
3. **Dark Mode Toggle:** Light/dark theme switcher persisted in `localStorage`.
4. **Export & Print Itinerary:** Export the active trip as a `.json` file or print the itinerary directly.

## APIs Used

1. **Open-Meteo Geocoding API** — `https://geocoding-api.open-meteo.com/v1/search`
2. **Open-Meteo Weather API** — `https://api.open-meteo.com/v1/forecast`
3. **Frankfurter Currency API** — `https://api.frankfurter.dev/v1/latest`

## How to Run the Project

1. Clone or download this folder.
2. Open `index.html` directly in any modern web browser (or serve it with VS Code Live Server).

## Screenshots

### Dashboard (Light Mode)
![TripWise Dashboard Light Mode](./screenshots/dashboard-light.jpg)

### Dashboard (Dark Mode)
![TripWise Dashboard Dark Mode](./screenshots/dashboard-dark.jpg)

### Currency Converter & Trip Itinerary
![Currency Converter and Trip Itinerary](./screenshots/currency-itinerary.jpg)

### Saved Trips
![Saved Trips View](./screenshots/saved-trips.jpg)

### Compare Two Destinations
![Compare Two Destinations](./screenshots/compare-destinations.jpg)

## Responsive Behaviour

- **Desktop (> 900px):** Two-column layout with sidebar (Active Trip & Favourites) and main workspace.
- **Tablet (<= 900px):** Single-column layout with stacked sidebar and 3-column forecast grid.
- **Mobile (<= 600px):** Stacked forms, 2-column forecast grid, and single-column trip/comparison cards.

## Known Limitations

- Requires an internet connection to fetch live weather, geocoding, and currency exchange rates.
- Data is stored locally in the browser's `localStorage` and does not sync across different devices.

## Future Improvements

- Interactive map view for selected destinations.
- Drag-and-drop reordering for itinerary activities.
- Multi-city support within a single trip.
