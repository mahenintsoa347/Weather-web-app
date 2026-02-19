# Weather App Madagascar (React + Node)

Application web meteo limitee aux villes de Madagascar.

## Stack
- Frontend: React (Vite)
- Backend: Node.js + Express
- API meteo: Open-Meteo

## Installation

### 1) Backend
```bash
cd backend
npm install
npm run dev
```
Le backend tourne sur `http://localhost:4000`.

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```
Le frontend tourne sur `http://localhost:5173`.

## Endpoints backend
- `GET /api/health`
- `GET /api/cities`
- `GET /api/weather?city=Antananarivo`

## Villes autorisees
- Antananarivo
- Toamasina
- Mahajanga
- Fianarantsoa
- Toliara
- Antsiranana
- Morondava
- NosyBe
