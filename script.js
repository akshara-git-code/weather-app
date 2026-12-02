
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");

const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weather-condition");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const weatherIcon = document.getElementById("weather-icon");
const weatherTime = document.getElementById("weather-time");
const message = document.getElementById("message");

const forecastContainer = document.getElementById("forecast-container");
const recentCitiesContainer = document.getElementById("recent-cities");
const clearBtn = document.getElementById("clear-btn");

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

clearBtn.addEventListener("click", function() {
    localStorage.removeItem("recentCities");
    displayRecentCities();
});

async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    message.textContent = "Loading weather";
    message.classList.add("loading");
    searchBtn.disabled = true;

    try {

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Could not search for this city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Try another city.");
        }

        const location = geoData.results[0];

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        cityName.textContent =
            `${location.name}, ${location.country}`;

        temperature.textContent =
            `${current.temperature_2m}°C`;

        humidity.textContent =
            `${current.relative_humidity_2m}%`;

        windSpeed.textContent =
            `${current.wind_speed_10m} km/h`;

        weatherTime.textContent =
            `Local time: ${current.time.replace("T", " ")}`;

        const currentWeather = getWeatherInfo(current.weather_code);

        weatherCondition.textContent = currentWeather.condition;
        weatherIcon.textContent = currentWeather.icon;

        displayForecast(weatherData.daily);

        saveRecentCity(location.name);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

    } finally {

        message.classList.remove("loading");
        searchBtn.disabled = false;

    }
}

function getWeatherInfo(code) {

    if (code === 0) {
        return { condition: "Clear Sky", icon: "☀️" };
    }

    if (code <= 3) {
        return { condition: "Partly Cloudy", icon: "⛅" };
    }

    if (code === 45 || code === 48) {
        return { condition: "Foggy", icon: "🌫️" };
    }

    if (code >= 51 && code <= 67) {
        return { condition: "Rainy", icon: "🌧️" };
    }

    if (code >= 71 && code <= 77) {
        return { condition: "Snowy", icon: "❄️" };
    }

    if (code >= 80 && code <= 82) {
        return { condition: "Rain Showers", icon: "🌦️" };
    }

    if (code >= 85 && code <= 86) {
        return { condition: "Snow Showers", icon: "🌨️" };
    }

    if (code >= 95) {
        return { condition: "Thunderstorm", icon: "⛈️" };
    }

    return { condition: "Cloudy", icon: "☁️" };
}

function displayForecast(daily) {

    forecastContainer.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {

        const date = new Date(daily.time[i] + "T12:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const formattedDate = date.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short"
        });

        const weather = getWeatherInfo(daily.weather_code[i]);

        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);

        const card = document.createElement("div");

        card.className = "forecast-card";

        const heading = document.createElement("h3");
        heading.textContent = `${day}, ${formattedDate}`;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = weather.icon;

        const condition = document.createElement("p");
        condition.className = "forecast-condition";
        condition.textContent = weather.condition;

        const temps = document.createElement("p");
        temps.className = "forecast-temp";

        const high = document.createElement("strong");
        high.textContent = `${maxTemp}°C`;

        const low = document.createElement("span");
        low.textContent = ` / ${minTemp}°C`;

        temps.append(high, low);
        card.append(heading, icon, condition, temps);

        forecastContainer.appendChild(card);
    }
}

function saveRecentCity(city) {

    let cities = JSON.parse(
        localStorage.getItem("recentCities")
    ) || [];

    cities = cities.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    cities.unshift(city);
    cities = cities.slice(0, 5);

    localStorage.setItem(
        "recentCities",
        JSON.stringify(cities)
    );

    displayRecentCities();
}

function displayRecentCities() {

    const cities = JSON.parse(
        localStorage.getItem("recentCities")
    ) || [];

    recentCitiesContainer.innerHTML = "";

    cities.forEach(city => {

        const button = document.createElement("button");

        button.textContent = city;

        button.addEventListener("click", function() {
            cityInput.value = city;
            getWeather();
        });

        recentCitiesContainer.appendChild(button);
    });

    clearBtn.disabled = cities.length === 0;
}

displayRecentCities();
