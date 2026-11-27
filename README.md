# Weatherly – Real-Time Weather Dashboard

A responsive weather dashboard built with HTML, CSS, and vanilla JavaScript. It uses the Fetch API, `async/await`, JSON parsing, and error handling.

## Features
- Search weather by city name
- Current temperature, feels-like temperature, humidity, wind speed, and UV index
- Five-day forecast
- Responsive layout for desktop and mobile
- Loading and error messages
- No API key required

## API used
- Open-Meteo Geocoding API: converts a city name into latitude and longitude.
- Open-Meteo Forecast API: returns current conditions and daily forecast data.

## Run the project
1. Extract the ZIP file.
2. Open the folder in VS Code.
3. Run `index.html` using the Live Server extension (recommended).
4. Search for a city such as Ahmedabad, Mumbai, London, or Tokyo.

You can also open `index.html` directly in a modern browser. An internet connection is required because weather data is fetched from Open-Meteo.

## How it works
1. The form submit event is handled with JavaScript.
2. `getCoordinates()` sends a Fetch request to the geocoding endpoint.
3. The returned JSON provides latitude and longitude.
4. `getWeather()` requests current and five-day forecast data.
5. `renderWeather()` updates the dashboard dynamically.
6. `try/catch/finally` handles errors and restores the search button.

## Customize
- Change the default city at the bottom of `script.js`.
- Edit colors, spacing, and layout in `style.css`.
- Add more weather metrics using fields from the Open-Meteo response.

Weather data: https://open-meteo.com/
