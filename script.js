const API_BASE = "https://api.open-meteo.com/v1/forecast";
const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";

const form = document.querySelector("#search-form");
const input = document.querySelector("#city-input");
const button = document.querySelector("#search-button");
const statusText = document.querySelector("#status");
const weatherContent = document.querySelector("#weather-content");

const weatherCodes = {
  0: ["Clear sky", "☀️"], 1: ["Mainly clear", "🌤️"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"], 45: ["Fog", "🌫️"], 48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Dense drizzle", "🌧️"],
  56: ["Freezing drizzle", "🌧️"], 57: ["Heavy freezing drizzle", "🌧️"],
  61: ["Light rain", "🌦️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"], 67: ["Heavy freezing rain", "🌧️"],
  71: ["Light snow", "🌨️"], 73: ["Snow", "❄️"], 75: ["Heavy snow", "❄️"],
  77: ["Snow grains", "🌨️"], 80: ["Rain showers", "🌦️"], 81: ["Rain showers", "🌧️"],
  82: ["Heavy showers", "⛈️"], 85: ["Snow showers", "🌨️"], 86: ["Heavy snow showers", "❄️"],
  95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm with hail", "⛈️"], 99: ["Thunderstorm with hail", "⛈️"]
};

function getWeatherInfo(code) {
  return weatherCodes[code] || ["Weather unavailable", "🌡️"];
}

function showStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.style.color = isError ? "#c2413b" : "";
}

function formatTemperature(value) {
  return `${Math.round(value)}°`;
}

function formatDay(dateString, index) {
  if (index === 0) return "Today";
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" });
}

async function getCoordinates(city) {
  const url = new URL(GEOCODE_URL);
  url.search = new URLSearchParams({ name: city, count: "1", language: "en", format: "json" });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not connect to the location service. Please try again.");
  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`We couldn't find "${city}". Check the spelling and try another city.`);
  }
  return data.results[0];
}

async function getWeather(latitude, longitude) {
  const url = new URL(API_BASE);
  url.search = new URLSearchParams({
    latitude, longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,uv_index_max",
    forecast_days: "5",
    timezone: "auto"
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather data is temporarily unavailable. Please try again later.");
  return response.json();
}

function renderForecast(daily) {
  const list = document.querySelector("#forecast-list");
  list.innerHTML = "";
  daily.time.forEach((date, index) => {
    const [description, icon] = getWeatherInfo(daily.weather_code[index]);
    const item = document.createElement("article");
    item.className = "forecast-day";
    item.setAttribute("aria-label", `${formatDay(date, index)}: ${description}, high ${Math.round(daily.temperature_2m_max[index])} degrees, low ${Math.round(daily.temperature_2m_min[index])} degrees`);
    const day = document.createElement("div");
    day.className = "day";
    day.textContent = formatDay(date, index);
    const symbol = document.createElement("div");
    symbol.className = "icon";
    symbol.textContent = icon;
    symbol.setAttribute("aria-hidden", "true");
    const temps = document.createElement("div");
    temps.className = "temps";
    temps.textContent = `${Math.round(daily.temperature_2m_max[index])}°`;
    const low = document.createElement("span");
    low.className = "low";
    low.textContent = `${Math.round(daily.temperature_2m_min[index])}°`;
    temps.append(" ", low);
    item.append(day, symbol, temps);
    list.append(item);
  });
}

function renderWeather(place, data) {
  const current = data.current;
  const [description, icon] = getWeatherInfo(current.weather_code);
  const unit = data.current_units;
  const region = [place.admin1, place.country].filter(Boolean).join(", ");

  document.querySelector("#location-name").textContent = place.name;
  document.querySelector("#location-detail").textContent = region;
  document.querySelector("#weather-icon").textContent = icon;
  document.querySelector("#temperature").textContent = formatTemperature(current.temperature_2m);
  document.querySelector("#condition").textContent = description;
  document.querySelector("#feels-like").textContent = `${formatTemperature(current.apparent_temperature)}${unit.apparent_temperature}`;
  document.querySelector("#feels-metric").textContent = `${formatTemperature(current.apparent_temperature)}${unit.apparent_temperature}`;
  document.querySelector("#humidity").textContent = `${current.relative_humidity_2m}${unit.relative_humidity_2m}`;
  document.querySelector("#wind").textContent = `${Math.round(current.wind_speed_10m)} ${unit.wind_speed_10m}`;
  document.querySelector("#uv").textContent = data.daily.uv_index_max?.[0] ?? "—";
  document.querySelector("#local-date").textContent = new Date(current.time).toLocaleString(undefined, {
    weekday: "long", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
  });
  document.querySelector("#day-summary").textContent = current.is_day ? "Daytime conditions" : "Nighttime conditions";
  renderForecast(data.daily);
  weatherContent.hidden = false;
}

async function searchWeather(city) {
  const query = city.trim();
  if (!query) {
    showStatus("Please enter a city name.", true);
    input.focus();
    return;
  }

  button.disabled = true;
  button.textContent = "Loading...";
  showStatus(`Finding weather for ${query}...`);
  weatherContent.hidden = true;

  try {
    const place = await getCoordinates(query);
    const weather = await getWeather(place.latitude, place.longitude);
    renderWeather(place, weather);
    showStatus(`Showing live weather for ${place.name}.`);
  } catch (error) {
    showStatus(error.message || "Something went wrong. Please check your connection and try again.", true);
  } finally {
    button.disabled = false;
    button.innerHTML = 'Search <span aria-hidden="true">→</span>';
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchWeather(input.value);
});

searchWeather("Ahmedabad");
