import express from "express";
import cors from "cors";
import https from "node:https";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

function getJson(url, options = {}) {
  return new Promise((resolve, reject) => {
    https
      .get(url, options, (response) => {
        let raw = "";

        response.on("data", (chunk) => {
          raw += chunk;
        });

        response.on("end", () => {
          if (response.statusCode < 200 || response.statusCode >= 300) {
            reject(new Error(`HTTP ${response.statusCode}`));
            return;
          }

          try {
            resolve(JSON.parse(raw));
          } catch {
            reject(new Error("Invalid JSON from weather provider"));
          }
        });
      })
      .on("error", reject);
  });
}

async function getJsonWithRetry(url) {
  try {
    return await getJson(url);
  } catch (error) {
    // Fallback for environments where IPv6 route fails.
    return getJson(url, { family: 4 });
  }
}

const cities = {
  Antananarivo: { lat: -18.8792, lon: 47.5079 },
  Toamasina: { lat: -18.1496, lon: 49.4023 },
  Mahajanga: { lat: -15.7167, lon: 46.3167 },
  Fianarantsoa: { lat: -21.4524, lon: 47.0857 },
  Toliara: { lat: -23.35, lon: 43.6667 },
  Antsiranana: { lat: -12.2787, lon: 49.2917 },
  Morondava: { lat: -20.2886, lon: 44.3176 },
  NosyBe: { lat: -13.3124, lon: 48.2593 }
};

app.get("/", (_req, res) => {
  res.json({
    message: "Madagascar Weather API",
    endpoints: ["/api/health", "/api/cities", "/api/weather?city=Antananarivo"]
  });
});

app.get("/api/cities", (_req, res) => {
  res.json({ cities: Object.keys(cities) });
});

app.get("/api/weather", async (req, res) => {
  const city = req.query.city;

  if (!city || typeof city !== "string") {
    return res.status(400).json({ error: "Parametre city manquant." });
  }

  if (!cities[city]) {
    return res.status(400).json({
      error: "Ville non autorisee. Selectionnez une ville de Madagascar."
    });
  }

  const { lat, lon } = cities[city];

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m");
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,weather_code");
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "5");

  try {
    const data = await getJsonWithRetry(url);

    return res.json({
      city,
      coordinates: { lat, lon },
      current: data.current,
      daily: data.daily
    });
  } catch (error) {
    console.error("Weather provider error:", error.message);
    return res.status(502).json({
      error: "Erreur API meteo externe.",
      details: error.message
    });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
