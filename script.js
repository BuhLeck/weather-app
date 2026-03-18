const apiKey = config.apiKey;
const apiUrl = 'https://api.openweathermap.org/data/2.5/weather';

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherCard = document.getElementById('weather-card');
const cityName = document.getElementById('city-name');
const weatherDesc = document.getElementById('weather-desc');
const weatherIcon = document.getElementById('weather-icon');
const temperature = document.getElementById('temperature');
const feelsLike = document.getElementById('feels-like');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const visibility = document.getElementById('visibility');
const errorMessage = document.getElementById('error-message');

function getWeatherIcon(condition) {
    const icons = {
        Clear: '☀️',
        Clouds: '☁️',
        Rain: '🌧️',
        Drizzle: '🌦️',
        Thunderstorm: '⛈️',
        Snow: '❄️',
        Mist: '🌫️',
        Fog: '🌫️',
        Haze: '🌫️',
    };
    return icons[condition] || '🌡️';
}

function kelvinToFahrenheit(kelvin) {
    return Math.round((kelvin - 273.15) * 9/5 + 32);
}

async function fetchWeather(city) {
    try {
        errorMessage.textContent = '';

        const geoResponse = await fetch(
            `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`

        );

        const geoData = await geoResponse.json();

        if (!geoData.length) {
            throw new Error('City not found');
        }

        const {lat, lon, name, state, country } = geoData[0];

        const weatherResponse = await fetch(
            `${apiUrl}?lat=${lat}&lon=${lon}&appid=${apiKey}`
        );

        if (!weatherResponse.ok) {
            throw new Error('Weather data unavailable');
        }

        const data = await weatherResponse.json();

        const locationLine = state
            ? `${name}, ${state}, ${country}`
            : `${name}, ${country}`;

        cityName.textContent = locationLine;
        weatherDesc.textContent = data.weather[0].description;
        weatherIcon.textContent = getWeatherIcon(data.weather[0].main);
        temperature.textContent = kelvinToFahrenheit(data.main.temp);
        feelsLike.textContent = kelvinToFahrenheit(data.main.feels_like) + '°F';
        humidity.textContent = data.main.humidity + '%';
        wind.textContent = Math.round(data.wind.speed * 2.237) + ' mph';
        visibility.textContent = data.visibility
            ? (data.visibility / 1609).toFixed(1) + ' mi'
            : 'N/A';

    } catch (error) {
        errorMessage.textContent = error.message === 'City not found'
            ? 'City not found. Try again.'
            : 'Something went wrong. Try again.';
    }
}

searchBtn.addEventListener('click', function ()  {
    const city = cityInput.value.trim();
    if (!city) return;
    fetchWeather(city);
});

cityInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (!city) return;
        fetchWeather(city);
    }
});