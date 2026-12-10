# Portfolio Management Application

> **Final-year dissertation project**, Department of Informatics, University of Leicester (2023-24).
> Author: Rahul Basi. Submitted May 2024. Originally developed on the university's GitLab and no longer actively maintained.

A web app that helps novice investors build a stock portfolio from their interests. A user describes what they want to invest in (for example "sports" or "cars"), an LLM suggests matching stocks, and Modern Portfolio Theory decides how much of each to buy for the user's chosen risk level. Users can then track how their portfolios perform, research individual stocks and build portfolios by hand.

![Home page](docs/screenshots/home.png)

## Project aims

The dissertation set out to lower the barrier to entry for new investors. The main objectives were to:

- recommend stocks from a user's stated preferences through a step-by-step wizard
- suggest an allocation using Markowitz's Modern Portfolio Theory, based on risk and return
- surface fundamental data, such as the price-to-book (P/B) ratio, to flag potentially over- or undervalued stocks
- show real-time prices, company information and news for any ticker
- let users track portfolio performance over time behind a secure login

## Features

**Create a portfolio.** Describe what you want to invest in, choose how many stocks to generate (7 to 20) and pick a risk level: Minimum Risk, Moderate Risk (highest Sharpe ratio) or Maximum Return. The app suggests stocks, allocates shares using Modern Portfolio Theory and colour-codes each holding's P/B ratio. Unwanted suggestions can be removed before saving.

![Portfolio generation](docs/screenshots/create-portfolio.png)

**View a portfolio.** See each holding's price, share count, value and weight, along with total value, all-time return and five years of historical performance.

![Portfolio view](docs/screenshots/portfolio-view.png)

**Stock search and detail.** Search stocks across exchanges. Each stock page shows the current price, P/B ratio, company description, five-year price history and recent news, with an option to add it to a portfolio.

![Stock detail](docs/screenshots/stock-detail.png)

**Manage portfolios.** Rename portfolios, add or remove stocks, or delete them.

## How it works

1. The frontend sends the user's preferences to OpenAI's API (`gpt-3.5-turbo`), which returns matching tickers as JSON.
2. The compute service pulls each stock's price history from Financial Modeling Prep and simulates 5,000 random weightings. For each one it calculates annualised return, volatility and Sharpe ratio (assuming a 0% risk-free rate). It then picks the weighting that matches the chosen risk level: lowest volatility, highest Sharpe ratio or highest return.
3. The backend saves the portfolio and serves live prices, P/B ratios and company data (Financial Modeling Prep) and news (Polygon.io).
4. To chart a portfolio's history, the compute service combines each holding's historical prices into a single value series with pandas.

## Architecture

Three services, each in its own Docker container, run together with Docker Compose. During the project the app was hosted on a DigitalOcean droplet.

| Service | Stack | Responsibility | Port |
|---|---|---|---|
| `frontend` | React, Reactstrap (Bootstrap), Google Charts, react-step-wizard | UI, portfolio wizard, OpenAI calls | 3000 |
| `backend` | Java, Spring Boot, Spring Security with Okta (OAuth2), H2 | REST API for portfolios, stock data and users; authentication | 8080 |
| `compute` | Python, FastAPI, pandas, NumPy | Modern Portfolio Theory allocation and historical portfolio data | 8888 |

Main API endpoints:

| Service | Endpoint | Purpose |
|---|---|---|
| backend | `GET /api/portfolios` | List the signed-in user's portfolios |
| backend | `GET`, `PUT`, `DELETE /api/portfolio/{id}` | Read, update or delete a portfolio |
| backend | `POST /api/portfolio` | Create a portfolio |
| backend | `POST /api/portfolio/{id}/add` | Add a stock to a portfolio |
| backend | `GET /api/stock/{ticker}` | Price, P/B ratio, profile and news for a stock |
| backend | `GET /api/search/{query}/{exchange}` | Search stocks by exchange |
| compute | `GET /mpt/` | Optimal allocation for a set of tickers and a risk level (1 to 3) |
| compute | `POST /historical` | Historical value series for a portfolio |

The H2 database runs in memory, so saved portfolios are lost when the backend restarts.

## Running locally

You will need API keys for OpenAI, Polygon.io and Financial Modeling Prep. Copy the example environment file and fill them in:

```bash
cp .env.example .env
```

Sign-in uses Okta. The issuer and client ID in `backend/src/main/resources/application.properties` point to the Okta developer org used during the project. To run your own copy, create an Okta application and replace them.

**With Docker Compose**, from the repo root:

```bash
docker compose up --build
```

Then open http://localhost:3000.

**Without Docker**, export the variables from `.env` in your shell and start each service:

```bash
# backend
cd backend && ./mvnw spring-boot:run

# compute
cd compute && pip install -r requirements.txt && python main.py

# frontend
cd frontend && npm install && npm start
```

## Known limitations

Testing and evaluation for the dissertation identified these issues, none of which have been fixed:

- **Access control:** portfolios are looked up by a sequential ID without checking who owns them, so a signed-in user could open another user's portfolio by changing the URL.
- **Validation:** input is validated only in the frontend, so malformed requests sent straight to the API are not rejected.
- **Currency:** stocks priced in other currencies show correctly on their own page but are treated as USD inside portfolios.
- **Persistence and transport:** the database is in-memory, and the deployed version did not use HTTPS.
- **Data model:** stocks are stored as a ticker-to-quantity map, not as their own entity, so the frontend needs several requests to assemble a portfolio's data.
- **API key exposure:** the OpenAI key is used from the browser. A production version should move those calls to the backend.

## Acknowledgements

- The Modern Portfolio Theory implementation is based on [r-poli/ModernPorfolioTheory](https://github.com/r-poli/ModernPorfolioTheory).
- The Spring Boot, React and Okta authentication setup follows Okta's guide, [Use React and Spring Boot to Build a Simple CRUD App](https://developer.okta.com/blog/2022/06/17/simple-crud-react-and-spring-boot).
- Theory references: H. Markowitz, "Portfolio Selection", *The Journal of Finance* 7(1), 1952; W. F. Sharpe, ["The Sharpe Ratio"](https://web.stanford.edu/~wfsharpe/art/sr/SR.htm).
