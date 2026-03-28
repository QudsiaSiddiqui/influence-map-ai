# InfluenceMap

InfluenceMap is a full-stack financial transaction analysis platform consisting of:
- **AI Engine**: FastAPI service that detects transaction cycles with NetworkX and asks an LLM (via Ollama) to explain risk patterns.
- **Backend**: Spring Boot REST API with PostgreSQL persistence for transactions and a proxy `/transactions/analyze` endpoint that invokes the AI Engine.
- **Frontend**: React app with `react-force-graph-2d` visualization; displays transaction graph and AI forensic report.

## Project Structure

- `ai engine/`
  - `main.py` - FastAPI service exposing POST `/analyze`
  - `requirements.txt` (if added) - Python deps for FastAPI, pydantic, networkx, ollama

- `backend/backend/`
  - `pom.xml` - Maven configuration (Spring Boot 4.0.4, JPA, PostgreSQL)
  - `src/main/java/com/ai/backend/` - Java app
    - `BackendApplication.java` - Spring Boot entrypoint
    - `Controller/TransactionController.java` - CRUD and analysis endpoint
    - `Service/TransactionService.java` - business logic
    - `Repository/TransactionRepository.java` - `JpaRepository`
    - `Entity/Transaction.java` - JPA entity
  - `src/main/resources/application.properties` - DB config

- `frontend/`
  - `src/App.js` - React UI, graph render, add transaction
  - `package.json` - React dependencies and scripts

## Technical Summary

### AI Engine (FastAPI)
- Endpoint: `POST /analyze`
- Input: `{"transactions": [{"sender":"A","receiver":"B"}, ...]}`
- Logic:
  - Builds directed graph with `networkx.DiGraph`
  - Detects cycles (`nx.simple_cycles`)
  - Marks cycle nodes as suspicious
  - Sends prompt to `ollama.chat(model="llama3", ...)` for human-readable analysis
- Response fields:
  - `cycles`, `edges`, `suspicious_accounts`, `ai_explanation`

### Backend (Spring Boot)
- Base path: `/transactions`
- `POST /transactions` -> create transaction in PostgreSQL
- `GET /transactions` -> list all transactions
- `GET /transactions/analyze` -> fetch all transactions from DB, format as `{transactions:[...]}`, call AI Engine at `http://localhost:8000/analyze`, and return AI Engine response
- Data model: `Transaction` {id, sender, receiver}

### Frontend (React)
- Fetch from `http://localhost:8080/transactions/analyze`
- Graph nodes: sender/receiver addresses
- Links: each transaction edge
- Suspicious nodes in red
- Add transaction form calls `POST /transactions`, then refreshes graph

## Prerequisites

- Java 17
- Maven (3.9+)
- Node.js 18+ (or compatible)
- Python 3.11+ (for AI Engine)
- PostgreSQL (or alternative JDBC-compatible DB)
- Ollama installed and model `llama3` available (or adjust in `main.py`)

## Setup

### 1. PostgreSQL

1. Start PostgreSQL and create DB/user matching `backend/backend/src/main/resources/application.properties`:
   - `spring.datasource.url=jdbc:postgresql://localhost:5432/influence_map`
2. Optionally adjust `application.properties` for your credentials.

### 2. AI Engine

Inside `ai engine/`:

```bash
python -m pip install fastapi uvicorn networkx ollama pydantic
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Backend

Inside `backend/backend/`:

```bash
./mvnw clean package
./mvnw spring-boot:run
```

`backend` listens by default on `http://localhost:8080`.

### 4. Frontend

Inside `frontend/`:

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## Usage

1. Start AI Engine and Backend.
2. Load UI at `http://localhost:3000`.
3. Add transactions using the form.
4. The graph updates and cycles will highlight suspicious nodes.
5. AI forensic report appears in right panel.

## Development notes

- `backend` uses `spring.jpa.hibernate.ddl-auto=update`: schema evolves automatically but not for production.
- `TransactionController.analyzeTransactions` calls AI Engine unconditionally; if engine is down, request fails.
- `ai engine` catches AI request errors and returns `AI unavailable` with basic analysis.

## Tests

### Backend

Inside `backend/backend/`:

```bash
./mvnw test
```

### Frontend

Inside `frontend/`:

```bash
npm test
```

## Deploy

- Backend can be packaged via `./mvnw clean package` and run JAR.
- Frontend can be built via `npm run build` and served through any static host.
- AI Engine can be deployed as Python service behind a gateway.

## Troubleshooting

- CORS on backend already set via `@CrossOrigin(origins = "*")` for local dev.
- If `ollama.chat` fails, verify Ollama daemon is running and model name is correct.
- If DB connection fails, check `application.properties` and that `influence_map` DB exists.

## Future enhancements

- Add user authentication and role-based access
- Add bulk transaction import (CSV/JSON)
- Add edge weights or transaction amounts
- Use robust AI model handling with retries and timeouts
- Add complete test coverage for API routes and UI
