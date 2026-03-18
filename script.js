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
const suggestionsDropdown = document.getElementById('suggestions-dropdown');
let debounceTimer;
let selectedIndex = -1;
let currentSuggestions = [];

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

function debounce(func, delay) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(func, delay);
}

async function fetchSuggestions(query) {
    if (query.length < 2) {
        hideSuggestions();
        return;
    }

    try {
        const response = await fetch(
            `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${apiKey}`
        );
        const data = await response.json();

        currentSuggestions = data;
        selectedIndex = -1;
        renderSuggestions(data);
    }   catch (error) {
        hideSuggestions();
    }
}

function renderSuggestions(suggestions) {
    suggestionsDropdown.innerHTML = '';

    if (!suggestions.length) {
        hideSuggestions();
        return;
    }

    suggestions.forEach(function(place, index) {
        const item = document.createElement('div');
        item.classList.add('suggestion-item');

        const locationText = place.state
            ? `${place.name}, ${place.state}, ${place.country}`
            : `${place.name}, ${place.country}`;

        item.textContent = locationText;

        item.addEventListener('click', function() {
            cityInput.value = locationText;
            hideSuggestions();
            fetchWeather(place.name, place.state, place.country, place.lat, place.lon);
        });

        suggestionsDropdown.appendChild(item);
    });

    suggestionsDropdown.classList.add('open');
}

function hideSuggestions() {
    suggestionsDropdown.classList.remove('open');
    suggestionsDropdown.innerHTML = '';
    selectedIndex = -1;
}

async function fetchWeather(city, state, country, lat, lon) {
    try {
        errorMessage.textContent = '';

        let weatherLat = lat;
        let weatherLon = lon;

        if (!lat || !lon) {
            const geoResponse = await fetch(
                `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`

            );
            const geoData = await geoResponse.json();

            if (!geoData.length) {
                throw new Error('City not found');
        }

        weatherLat = geoData[0].lat;
        weatherLon = geoData[0].lon;
        state = geoData[0].state;
        country = geoData[0].country;
        city = geoData[0].name;
    }

        const weatherResponse = await fetch(
            `${apiUrl}?lat=${weatherLat}&lon=${weatherLon}&appid=${apiKey}`
        );

        if (!weatherResponse.ok) {
            throw new Error('Weather data unavailable');
        }

        const data = await weatherResponse.json();

        const locationLine = state
            ? `${city}, ${state}, ${country}`
            : `${city}, ${country}`;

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

cityInput.addEventListener('input', function() {
    const query = cityInput.value.trim();
    debounce(function() {
        fetchSuggestions(query);
    }, 300);
});

cityInput.addEventListener('keydown', function(e) {
    const items = suggestionsDropdown.querySelectorAll('.suggestion-item');

    if(e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIndex = Math.min(selectedIndex + 1, items.length - 1);
        items.forEach(function(item, i) {
            item.classList.toggle('active', i === selectedIndex);
        });
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIndex = Math.max(selectedIndex -1, -1);
        items.forEach(function(item, i) {
            item.classList.toggle('active', i === selectedIndex);
        });
    } else if (e.key === 'Enter') {
        if (selectedIndex >= 0 && currentSuggestions[selectedIndex]) {
            const place = currentSuggestions[selectedIndex];
            const locationText = place.state
                ? `${place.name}, ${place.state}, ${place.country}`
                : `${place.name}, ${place.country}`;
            cityInput.value = locationText;
            hideSuggestions();
            fetchWeather(place.name, place.state, place.country, place.lat, place.lon);
        } else {
            const city = cityInput.value.trim();
            if (!city) return;
            hideSuggestions();
            fetchWeather(city);
        }
    }
});

searchBtn.addEventListener('click', function ()  {
    const city = cityInput.value.trim();
    if (!city) return;
    hideSuggestions();
    fetchWeather(city);
});

document.addEventListener('click', function(e) {
    if (!e.target.closest('.search-wrapper')) {
        hideSuggestions();
    }
});