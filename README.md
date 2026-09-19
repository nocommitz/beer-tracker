# beer-tracker

A personal beer log. Tap the big **Add drink** button to instantly log a drink, then
tap any card later to fill in its name, brewery, style, rating, and notes. The
hamburger menu (top left) has:

- **Reports** — a dashboard with stat tiles, a GitHub-style calendar heat map of
  your drinking activity, and (when Finance is on) a spend breakdown.
- **Finance** — a toggle, stored in your browser, that turns cost tracking on/off.
  When it's on, adding a drink asks for a fee, and drink cards/reports show cost data.

**Stack**

- **Frontend** — React + TypeScript (Vite), in `frontend/`
- **Backend** — C# ASP.NET Core Web API (.NET 8), in `backend/`
- **Database** — SQL Server, accessed via EF Core

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 20+](https://nodejs.org/)
- A SQL Server instance (local install, or a container: `docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=YourStrong!Passw0rd" -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest`)

## Backend (`backend/`)

1. Update the connection string in `backend/src/BeerTracker.Api/appsettings.json` (`ConnectionStrings:BeerTrackerDb`) to point at your SQL Server instance, or override it locally with `dotnet user-secrets` / environment variables.
2. Apply the database migrations:

   ```bash
   cd backend/src/BeerTracker.Api
   dotnet tool restore 2>/dev/null || dotnet tool install --global dotnet-ef
   dotnet ef database update
   ```

3. Run the API:

   ```bash
   dotnet run
   ```

   The API listens on `http://localhost:5000` by default, with Swagger UI at `http://localhost:5000/swagger`.

### Endpoints

| Method | Route            | Description       |
| ------ | ---------------- | ------------------ |
| GET    | `/api/beers`      | List all beers     |
| GET    | `/api/beers/{id}` | Get a single beer  |
| POST   | `/api/beers`      | Add a beer         |
| PUT    | `/api/beers/{id}` | Update a beer      |
| DELETE | `/api/beers/{id}` | Delete a beer      |

## Frontend (`frontend/`)

```bash
cd frontend
npm install
cp .env.example .env   # adjust VITE_API_BASE_URL if the API runs elsewhere
npm run dev
```

The dev server runs on `http://localhost:5173` and expects the API at `http://localhost:5000/api` (configurable via `VITE_API_BASE_URL`).

## Project layout

```
beer-tracker/
├── backend/
│   ├── BeerTracker.sln
│   └── src/BeerTracker.Api/
│       ├── Controllers/BeersController.cs
│       ├── Data/BeerTrackerDbContext.cs
│       ├── Models/Beer.cs
│       ├── Dtos/BeerDtos.cs
│       ├── Migrations/
│       └── Program.cs
└── frontend/
    └── src/
        ├── api/beerApi.ts
        ├── context/FinanceContext.tsx     # localStorage-backed finance on/off
        ├── hooks/useBeers.ts
        ├── lib/beerStats.ts               # stats + heat map data for Reports
        ├── pages/ (Home, Reports)
        ├── components/
        │   ├── Header.tsx                 # hamburger menu (Reports link, Finance toggle)
        │   ├── AddDrinkButton.tsx / FeePrompt.tsx
        │   ├── BeerForm.tsx / BeerList.tsx / BeerCard.tsx / StarRating.tsx
        │   ├── CalendarHeatmap.tsx / MonthlySpendChart.tsx / StatTile.tsx
        │   └── Modal.tsx
        ├── types/beer.ts
        └── App.tsx
```
