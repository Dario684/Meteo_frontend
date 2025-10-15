import React, { useState, useEffect } from 'react';
import { Cloud, Sun, Wind, Droplet, Search, MapPin, CloudRain, CloudSnow, CloudDrizzle } from 'lucide-react';
import './style.css';



const WeatherIconMap = {
  '01d': Sun,
  '01n': Sun,
  '02d': Cloud,
  '02n': Cloud,
  '03d': Cloud,
  '03n': Cloud,
  '04d': Cloud,
  '04n': Cloud,
  '09d': CloudDrizzle,
  '09n': CloudDrizzle,
  '10d': CloudRain,
  '10n': CloudRain,
  '11d': Cloud,
  '11n': Cloud,
  '13d': CloudSnow,
  '13n': CloudSnow,
  '50d': Wind,
  '50n': Wind,
};

const App = () => {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [multiCityData, setMultiCityData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentCity, setCurrentCity] = useState('Roma');
  const [showMultiCity, setShowMultiCity] = useState(false);

  const fetchWeather = async (searchCity) => {
    if (!searchCity) {
      setError('Per favore, inserisci il nome di una città.');
      setWeatherData(null);
      return;
    }

    setLoading(true);
    setError('');
    setCurrentCity(searchCity);

    try {
      const response = await fetch(`${DJANGO_BASE_URL}${searchCity}`);
      const result = await response.json();

      if (result.success) {
        setWeatherData(result.data);
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      console.error('Errore di fetching:', err.message);
      setError(err.message);
      setWeatherData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchMultiCityWeather = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${DJANGO_BASE_URL}multiple`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cities: ['Roma', 'Milano'] }),
      });
      const result = await response.json();

      if (result.success) {
        setMultiCityData(result.data);
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      console.error('Errore fetching multi-città:', err.message);
      setError(err.message);
      setMultiCityData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(currentCity);
    fetchMultiCityWeather();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchWeather(city);
    setCity('');
  };

  const CurrentIcon = weatherData?.icon ? (WeatherIconMap[weatherData.icon] || Sun) : Sun;

  const renderWeatherContent = () => {
    if (loading) {
      return (
        <div className="loading">
          <div className="spinner-wrapper">
            <div className="spinner-background"></div>
            <div className="spinner"></div>
          </div>
          <p className="loading-text">Caricamento...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="error-container">
          <div className="error-icon">
            <span className="error-symbol">⚠️</span>
          </div>
          <p className="error-title">Errore</p>
          <p className="error-message">{error}</p>
        </div>
      );
    }

    if (!weatherData && !showMultiCity) {
      return (
        <div className="no-data">
          <Cloud className="no-data-icon" />
          <p className="no-data-text">Cerca una città per visualizzare il meteo</p>
        </div>
      );
    }

    const singleView = (
      <div className="weather-container">
        <div className="toggle-section">
          <button className="toggle-button" onClick={() => setShowMultiCity(true)}>
            Mostra Altre Città (Roma & Milano)
          </button>
        </div>
        <CurrentIcon className="weather-icon" />
        <div className="city-header">
          <h2 className="city-name">{weatherData.city}</h2>
          <span className="country-code">{weatherData.country}</span>
        </div>
        <div className="temp-badge-single">
          <span className="summary-temp">{weatherData.temperature}°</span>
        </div>
        <p className="description">{weatherData.description}</p>
        <div className="summary-details">
          <div className="summary-detail">
            <div className="summary-detail-label">Umidità</div>
            <div className="summary-detail-value">{weatherData.humidity}%</div>
          </div>
          <div className="summary-detail">
            <div className="summary-detail-label">Vento</div>
            <div className="summary-detail-value">{weatherData.wind_speed} km/h</div>
          </div>
          <div className="summary-detail">
            <div className="summary-detail-label">Percepita</div>
            <div className="summary-detail-value">{weatherData.feels_like}°C</div>
          </div>
        </div>
      </div>
    );

    const multiView = (
      <div>
        <div className="toggle-section">
          <button className="toggle-button" onClick={() => setShowMultiCity(false)}>
            Torna alla Vista Singola
          </button>
        </div>
        <div className="multi-city-container">
          {multiCityData.map((data, index) => {
            const Icon = WeatherIconMap[data.icon] || Sun;
            return (
              <div key={index} className="city-summary">
                <Icon className="weather-icon-small" />
                <div className="city-header-multi">
                  <h3 className="city-name-small">{data.city}</h3>
                  <span className="country-code-small">{data.country}</span>
                </div>
                <div className="temp-badge">
                  <span className="summary-temp">{data.temperature}°</span>
                </div>
                <p className="summary-desc">{data.description}</p>
                <div className="summary-details">
                  <div className="summary-detail">
                    <div className="summary-detail-label">Umidità</div>
                    <div className="summary-detail-value">{data.humidity}%</div>
                  </div>
                  <div className="summary-detail">
                    <div className="summary-detail-label">Vento</div>
                    <div className="summary-detail-value">{data.wind_speed} km/h</div>
                  </div>
                  <div className="summary-detail">
                    <div className="summary-detail-label">Percepita</div>
                    <div className="summary-detail-value">{data.feels_like}°C</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );

    return showMultiCity ? multiView : singleView;
  };

  return (
    <div className="outer">
      <div className="inner">
        <div className="title-section">
          <div className="title-wrapper">
            <h1 className="title">Weather Pro</h1>
            <div className="title-underline"></div>
          </div>
          <p className="subtitle">Previsioni meteo in tempo reale</p>
        </div>

        <div className="search-form">
          <div className="input-wrapper">
            <input
              className="input"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Cerca una città..."
              aria-label="Cerca città per il meteo"
            />
          </div>
          <button
            className="search-button"
            onClick={handleSearch}
            disabled={loading}
            aria-label="Avvia la ricerca"
          >
            <Search className="search-icon" />
          </button>
        </div>

        <div className="content-container">
          {renderWeatherContent()}
        </div>

        <div className="footer">
          <p className="footer-text">Powered by React + Node.js</p>
        </div>
      </div>
    </div>
  );
};

export default App;