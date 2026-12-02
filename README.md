# Shadow Practice

A small web app for practicing English pronunciation with the shadowing technique: listen to a phrase, record yourself repeating it, and compare.

I built this project to practice the full DevOps workflow on an application of my own, from containerization to CI/CD and deployment.

## Architecture

```mermaid
flowchart LR
    U[Browser] -->|:3000| F[frontend<br/>nginx]
    F -->|/api/*| B[backend<br/>FastAPI + uvicorn]
```

- **frontend**: nginx serves the static files (HTML/CSS/JS) and works as a reverse proxy for `/api/*` requests.
- **backend**: FastAPI REST API. It is not exposed to the host, it is reachable only through nginx on the internal Docker network.

## Tech stack

| Area | Tools |
|---|---|
| Backend | Python 3.12, FastAPI, uvicorn |
| Frontend | HTML, CSS, JavaScript |
| Web server | nginx (unprivileged image) |
| Containers | Docker, Docker Compose |
| Version control | Git, GitHub (Git Flow with feature branches and PRs) |

## Getting started

Requirements: Docker and Docker Compose.

```bash
git clone https://github.com/mushtariyburak/shadow-practice.git
cd shadow-practice
docker compose up -d --build
```

Open http://localhost:3000

Stop everything:

```bash
docker compose down
```

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/exercises` | List of practice phrases |

## Project structure

```
shadow-practice/
├── backend/
│   ├── Dockerfile
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── index.html
│   ├── style.css
│   └── app.js
└── docker-compose.yml
```

## Security notes

- Both containers run as non-root users.
- The backend has no published ports.
- Dependency versions are pinned in `requirements.txt`.

## Roadmap

- [x] FastAPI backend
- [x] Dockerfiles for backend and frontend
- [x] nginx reverse proxy
- [x] Docker Compose with healthcheck
- [ ] CI pipeline with GitHub Actions
- [ ] PostgreSQL for exercises and recordings
- [ ] Image vulnerability scanning (Trivy)
- [ ] Infrastructure as Code (Terraform, Ansible)
- [ ] Kubernetes deployment (Helm)
- [ ] Monitoring (Prometheus, Grafana)
