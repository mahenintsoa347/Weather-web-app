import { useEffect, useState } from "react";

const API_BASE = "http://localhost:4000/api";

const weatherCodeMap = {
  0: "Ciel degage",
  1: "Plutot degage",
  2: "Partiellement nuageux",
  3: "Nuageux",
  45: "Brouillard",
  48: "Brouillard givrant",
  51: "Bruine legere",
  53: "Bruine moderee",
  55: "Bruine dense",
  61: "Pluie legere",
  63: "Pluie moderee",
  65: "Pluie forte",
  71: "Neige legere",
  73: "Neige moderee",
  75: "Neige forte",
  80: "Averses legeres",
  81: "Averses moderees",
  82: "Averses violentes",
  95: "Orage"
};

function getWeatherVisualType(code) {
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82, 95].includes(code)) return "rain";
  if ([0, 1].includes(code)) return "sun";
  return "cloud";
}

function WeatherVisual({ code }) {
  const type = getWeatherVisualType(code);

  return (
    <div className={`weather-visual ${type}`} aria-hidden="true">
      <div className="sky-symbol" />
      {type === "rain" && (
        <div className="rain-layer">
          {Array.from({ length: 16 }).map((_, index) => (
            <span key={index} className="raindrop" />
          ))}
        </div>
      )}
    </div>
  );
}

function App() {
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchCities() {
      try {
        const res = await fetch(`${API_BASE}/cities`);
        const data = await res.json();
        setCities(data.cities || []);
        if ((data.cities || []).length > 0) {
          setSelectedCity(data.cities[0]);
        }
      } catch (_err) {
        setError("Impossible de charger la liste des villes.");
      }
    }

    fetchCities();
  }, []);

  useEffect(() => {
    if (!selectedCity) return;

    async function fetchWeather() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/weather?city=${encodeURIComponent(selectedCity)}`);
        const data = await res.json();

        if (!res.ok) {
          const fullError = data.details
            ? `${data.error || "Erreur lors du chargement meteo."} (${data.details})`
            : (data.error || "Erreur lors du chargement meteo.");
          throw new Error(fullError);
        }

        setWeather(data);
      } catch (err) {
        setError(err.message);
        setWeather(null);
      } finally {
        setLoading(false);
      }
    }

    fetchWeather();
  }, [selectedCity]);

  const current = weather?.current;
  const daily = weather?.daily;

  return (
    <main className="page">
      <section className="card">
        <h1>Meteo Madagascar</h1>
        <p className="subtitle">Application limitee aux villes de Madagascar</p>

        <label htmlFor="city">Ville</label>
        <select
          id="city"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
        >
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>

        {loading && <p>Chargement...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && current && (
          <section className="current">
            <WeatherVisual code={current.weather_code} />
            <h2>{weather.city}</h2>
            <p className="temp">{Math.round(current.temperature_2m)}°C</p>
            <p>{weatherCodeMap[current.weather_code] || "Condition inconnue"}</p>
            <p>Ressenti: {Math.round(current.apparent_temperature)}°C</p>
            <p>Humidite: {current.relative_humidity_2m}%</p>
            <p>Vent: {Math.round(current.wind_speed_10m)} km/h</p>
          </section>
        )}

        {!loading && !error && daily && (
          <section className="forecast">
            <h3>Previsions 5 jours</h3>
            <div className="forecast-grid">
              {daily.time.map((date, index) => (
                <article key={date} className="forecast-item">
                  <p>{date}</p>
                  <p>{Math.round(daily.temperature_2m_max[index])}° / {Math.round(daily.temperature_2m_min[index])}°</p>
                  <p>{weatherCodeMap[daily.weather_code[index]] || "-"}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}

export default App;
