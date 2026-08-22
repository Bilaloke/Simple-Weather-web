// ===== CONFIG =====
let apiKey = "234b25336ecb9c06b2983e37de8d94f2";
let city = "Lagos"; // default city

// ===== DOM ELEMENTS =====
let cityElement = document.getElementById("city");
let searchInput = document.getElementById("cityInput");
let searchBtn = document.getElementById("searchBtn");

// ===== INIT =====
window.addEventListener("DOMContentLoaded", () => {
    fetchWeather(city);
    fetchForecast(city);
});

if (searchBtn) {
    searchBtn.addEventListener("click", () => {
        const newCity = searchInput.value.trim();
        if (newCity) changeCity(newCity);
    });
}

if (searchInput) {
    searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            const newCity = searchInput.value.trim();
            if (newCity) changeCity(newCity);
        }
    });
}

// ===== CHANGE CITY =====
function changeCity(newCity) {
    city = newCity;
    fetchWeather(city);
    fetchForecast(city);
}

// ===== CURRENT WEATHER =====
function fetchWeather(cityName) {
    let weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${apiKey}&units=metric`;

    fetch(weatherUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error('Weather data not available');
            }
            return response.json();
        })
        .then(data => {
            console.log("Weather Data:", data);
            if (cityElement) {
                cityElement.innerHTML = data.name;
            }
            displayWeather(data);
        })
        .catch(error => {
            console.error("Error fetching weather:", error);
            alert("Could not fetch weather data. Please check the city name and try again.");
        });
}

function displayWeather(data) {
    const temp = Math.round(data.main.temp);
    const tempElement = document.querySelector(".temperature");
    if (tempElement) {
        tempElement.innerHTML = `${temp}°`;
    }

    const description = data.weather[0].description;
    const descElement = document.querySelector(".weather-desc");
    if (descElement) {
        descElement.innerHTML = capitalizeWords(description);
    }

    const detailElement = document.querySelector(".weather-detail");
    if (detailElement) {
        detailElement.innerHTML = `Today, expect ${description} with temperatures around ${temp}°C. ${getWeatherAdvice(data.weather[0].main)}`;
    }

    const feelsLike = Math.round(data.main.feels_like);
    const feelsLikeValue = document.querySelector(".twolft .box-value");
    if (feelsLikeValue) {
        feelsLikeValue.innerHTML = `${feelsLike}°`;
    }

    const humidity = data.main.humidity;
    const humidityBoxes = document.querySelectorAll(".tworgt .box-value");
    if (humidityBoxes.length > 0) {
        humidityBoxes[0].innerHTML = `${humidity}%`;
    }

    const visibilityMiles = (data.visibility / 1609.34).toFixed(1);
    const visibilityValue = document.querySelectorAll(".twolft .box-value")[1];
    if (visibilityValue) {
        visibilityValue.innerHTML = `${visibilityMiles} mi`;
    }

    const windSpeed = Math.round(data.wind.speed * 2.237);
    const windValue = document.querySelector(".rgt .box-value");
    if (windValue) {
        windValue.innerHTML = `${windSpeed} <span style="font-size: 16px;">MPH</span>`;
    }

    updateWeatherIcon(data.weather[0].main);
}

// ===== FORECAST =====
function fetchForecast(cityName) {
    let forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${apiKey}&units=metric`;

    fetch(forecastUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error('Forecast data not available');
            }
            return response.json();
        })
        .then(data => {
            console.log("Forecast Data:", data);
            displayHourlyForecast(data);
            displayDailyForecast(data);
        })
        .catch(error => console.error("Error fetching forecast:", error));
}

function displayHourlyForecast(data) {
    const hourlyScroll = document.querySelector('.hourly-scroll');
    if (!hourlyScroll) return;

    hourlyScroll.innerHTML = '';

    for (let i = 0; i < 12 && i < data.list.length; i++) {
        const forecast = data.list[i];
        const temp = Math.round(forecast.main.temp);
        const time = new Date(forecast.dt * 1000);
        const hour = i === 0 ? 'Now' : time.getHours() + ':00';
        const weatherIcon = getWeatherEmoji(forecast.weather[0].main);

        const hourlyItem = `
            <div class="hourly-item">
                <div class="hour">${hour}</div>
                <div>${weatherIcon}</div>
                <div class="hourly-temp">${temp}°</div>
            </div>
        `;
        hourlyScroll.innerHTML += hourlyItem;
    }
}

function displayDailyForecast(data) {
    const dailyList = document.querySelector('.daily-list');
    if (!dailyList) return;

    dailyList.innerHTML = '';

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 0; i < data.list.length; i += 8) {
        if (dailyList.children.length >= 10) break;

        const forecast = data.list[i];
        const temp = Math.round(forecast.main.temp);
        const date = new Date(forecast.dt * 1000);
        const dayName = i === 0 ? 'Today' : days[date.getDay()];
        const dateStr = date.getDate() + '/' + (date.getMonth() + 1);
        const weatherIcon = getWeatherEmoji(forecast.weather[0].main);

        const dailyItem = `
            <div class="daily-item">
                <div>
                    <div class="day-name">${dayName}</div>
                    <div class="day-date">${dateStr}</div>
                </div>
                <div>${weatherIcon}</div>
                <div class="daily-temp">${temp}°</div>
            </div>
        `;
        dailyList.innerHTML += dailyItem;
    }
}

// ===== HELPERS =====
function capitalizeWords(str) {
    return str.split(' ').map(word =>
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

function getWeatherAdvice(weatherType) {
    const advice = {
        'Clear': 'Perfect day to go outside!',
        'Clouds': 'Comfortable weather today.',
        'Rain': 'Make sure to grab your umbrella and prepare before heading out.',
        'Drizzle': 'Light rain expected, bring an umbrella.',
        'Thunderstorm': 'Stay indoors if possible, severe weather expected.',
        'Snow': 'Bundle up and drive carefully!',
        'Mist': 'Visibility may be reduced, drive safely.',
        'Fog': 'Be careful when driving, visibility is low.'
    };
    return advice[weatherType] || 'Have a great day!';
}

function updateWeatherIcon(weatherType) {
    const icon = getWeatherEmoji(weatherType);
    const hourlyItems = document.querySelectorAll('.hourly-item > div:nth-child(2)');
    hourlyItems.forEach(item => {
        item.innerHTML = icon;
    });
}

function getWeatherEmoji(weatherType) {
    const emojis = {
        'Clear': '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Drizzle': '🌦️',
        'Thunderstorm': '⛈️',
        'Snow': '❄️',
        'Mist': '🌫️',
        'Fog': '🌫️'
    };
    return emojis[weatherType] || '🌤️';
}