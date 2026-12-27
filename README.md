# Shadow Practice

![CI](https://github.com/mushtariyburak/shadow-practice/actions/workflows/ci.yml/badge.svg)

A small web app for practicing English pronunciation with the shadowing technique: listen to a phrase, record yourself repeating it, and compare.

I built this project to practice the full DevOps workflow on an application of my own, from containerization to CI/CD and deployment.

## Architecture

```mermaid
flowchart LR
    U[Browser] -->|:3000| F[frontend<br/>nginx]
    F -->|/api/*| B[backend<br/>FastAPI + uvicorn]
```

- **frontend**: nginx serves the static files (HTML/CSS/JS) and works as a reverse proxy for `/api/*` requests.
- **backend**: FastAPI REST API. It is not exposed to the host, it is reachable only through nginx on the internal network.

The same images run with Docker Compose and on Kubernetes. In both cases nginx finds the backend by its service name `backend`.

On Kubernetes, an Ingress (ingress-nginx) sits in front of the frontend and serves the app over HTTPS at `https://shadow.local`:

```mermaid
flowchart LR
    U[Browser] -->|HTTPS| I[Ingress<br/>ingress-nginx]
    I --> F[frontend<br/>nginx]
    F -->|/api/*| B[backend<br/>FastAPI + uvicorn]
```

## Tech stack

| Area | Tools |
|---|---|
| Backend | Python 3.12, FastAPI, uvicorn |
| Frontend | HTML, CSS, JavaScript |
| Web server | nginx (unprivileged image) |
| Containers | Docker, Docker Compose |
| Orchestration | Kubernetes (minikube), ingress-nginx |
| Version control | Git, GitHub (Git Flow with feature branches and PRs) |
| CI | GitHub Actions |
| Registry | GitHub Container Registry (multi-arch: amd64, arm64) |
| Security | Trivy image scanning, branch protection, TLS (mkcert for local HTTPS) |

## Getting started

```bash
git clone https://github.com/mushtariyburak/shadow-practice.git
cd shadow-practice
```

### Run with Docker Compose

Requirements: Docker and Docker Compose.

```bash
docker compose up -d --build
```

Open http://localhost:3000

Stop everything:

```bash
docker compose down
```

### Run on Kubernetes (minikube)

Requirements: [minikube](https://minikube.sigs.k8s.io/), `kubectl` and [mkcert](https://github.com/FiloSottile/mkcert).

1. Start the cluster and enable the Ingress controller:

   ```bash
   minikube start
   minikube addons enable ingress
   ```

2. Deploy the app:

   ```bash
   kubectl apply -f k8s/
   kubectl get pods -n shadow-practice
   ```

3. Create a local TLS certificate and store it in a Secret. Run this outside the repository, so the key is never committed:

   ```bash
   mkcert -install
   mkdir -p ~/certs && cd ~/certs
   mkcert shadow.local
   kubectl create secret tls shadow-local-tls \
     --cert=shadow.local.pem \
     --key=shadow.local-key.pem \
     -n shadow-practice
   ```

4. Add the host name to `/etc/hosts`:

   ```bash
   sudo sh -c 'echo "127.0.0.1 shadow.local" >> /etc/hosts'
   ```

5. Open a tunnel to the cluster (keep this terminal open):

   ```bash
   minikube tunnel
   ```

Open https://shadow.local

HTTPS is required for recording: browsers allow microphone access only on HTTPS pages or on `localhost`.

What is inside `k8s/`:

| File | Resources |
|---|---|
| `00-namespace.yaml` | Namespace `shadow-practice` |
| `10-backend.yaml` | Deployment (2 replicas) and Service `backend` |
| `20-frontend.yaml` | Deployment (2 replicas) and Service `frontend`, with an init container that waits for the backend DNS name |
| `30-ingress.yaml` | Ingress for `shadow.local` with TLS from the Secret `shadow-local-tls` |

Both Deployments use readiness and liveness probes and have CPU and memory requests and limits. Images are pulled from GitHub Container Registry.

Without Ingress, you can still open the app with a port-forward:

```bash
kubectl port-forward -n shadow-practice svc/frontend 3000:80
```

Then open http://localhost:3000

Remove everything:

```bash
kubectl delete namespace shadow-practice
```

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/exercises` | List of practice phrases |

## Project structure

```
shadow-practice/
├── .github/workflows/
│   └── ci.yml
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
├── k8s/
│   ├── 00-namespace.yaml
│   ├── 10-backend.yaml
│   ├── 20-frontend.yaml
│   └── 30-ingress.yaml
├── .trivyignore
└── docker-compose.yml
```

## CI pipeline

Every pull request to `develop` or `main` runs the following steps:

1. Build the images and start the containers with Docker Compose
2. Scan both images with Trivy (HIGH and CRITICAL findings fail the build)
3. Check the API through nginx with `curl`

After a merge into `develop` or `main`, CI also builds multi-arch images (amd64 and arm64) and pushes them to GitHub Container Registry, tagged with the commit SHA and the branch name.

Branch protection requires a pull request and a green CI run before merging.

## Security notes

- Both containers run as non-root users.
- The backend has no published ports.
- Dependency versions are pinned in `requirements.txt`.
- OS packages are upgraded during the image build.
- Images are scanned with Trivy in CI. HIGH and CRITICAL findings fail the build.
- Accepted risks are documented in `.trivyignore` with a reason and an expiry date.
- Kubernetes pods have CPU and memory limits.
- The app is served over HTTPS on Kubernetes. Certificates and keys are kept out of Git (`*.pem` and `*.key` are in `.gitignore`), the TLS key is stored only in a Kubernetes Secret.

## Roadmap

- [x] FastAPI backend
- [x] Dockerfiles for backend and frontend
- [x] nginx reverse proxy
- [x] Docker Compose with healthcheck
- [x] CI pipeline with GitHub Actions
- [x] Image vulnerability scanning (Trivy)
- [x] Container registry (GitHub Container Registry)
- [x] Kubernetes manifests (minikube)
- [x] Ingress with HTTPS (local TLS certificate)
- [ ] Helm chart
- [ ] cert-manager with Let's Encrypt for a public domain
- [ ] PostgreSQL for exercises and recordings
- [ ] Infrastructure as Code (Terraform, Ansible)
- [ ] Monitoring (Prometheus, Grafana)