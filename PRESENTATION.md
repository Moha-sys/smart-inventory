# Smart Inventory Management System — Complete DevOps & Cloud-Native Presentation

> **Program**: Digital Egypt Pioneers Initiative (DEPI) — Cloud Native Computing & DevOps Track (NTI / MCIT)  
> **Team Members**: Mohamed Ashraf Farouk Kharoub (Lead) · Youssef Amr · Hassan Tamer · Youssef Islam · Kareem Islam  
> **GitHub Repository**: [https://github.com/Moha-sys/smart-inventory](https://github.com/Moha-sys/smart-inventory)  
> **Docker Hub Registry**: [https://hub.docker.com/u/mohadevv](https://hub.docker.com/u/mohadevv)  
> **CI/CD Pipeline**: `http://localhost:8080/job/smart-inventory/` (Latest Verified Run: **Build #5 — SUCCESS**)

---

## Slide 1: Executive Overview & Project Vision

### The Business Problem
Traditional retail and warehouse inventory systems suffer from:
- **Monolithic Fragility**: A bug or traffic spike in reporting or alerting brings down the entire storefront.
- **Manual Deployments**: Error-prone SSH updates cause downtime and configuration drift across environments.
- **Blind Operations**: Delayed low-stock detection leads to stockouts, lost revenue, and zero visibility into system health.

### Our Cloud-Native Solution
We architected and deployed the **Smart Inventory Management System** as a resilient, observable, fully automated cloud-native platform spanning **six engineering pillars**:

```mermaid
flowchart LR
    classDef p1 fill:#2496ED,stroke:#fff,color:#fff;
    classDef p2 fill:#326CE5,stroke:#fff,color:#fff;
    classDef p3 fill:#E6522C,stroke:#fff,color:#fff;
    classDef p4 fill:#844FBA,stroke:#fff,color:#fff;
    classDef p5 fill:#EE0000,stroke:#fff,color:#fff;
    classDef p6 fill:#D24939,stroke:#fff,color:#fff;

    A["1. Microservices & Docker<br/>Multi-stage Alpine Builds<br/>6-Service Compose Stack"]:::p1 -->
    B["2. Kubernetes Orchestration<br/>10 Replicated Pods<br/>Ingress + NodePort + 2Gi PVC"]:::p2 -->
    C["3. Prometheus & Grafana<br/>5s Metrics Scraping<br/>Live Alert Rules & Dashboards"]:::p3
    D["4. Terraform AWS IaC<br/>Custom VPC + EC2 K3s<br/>Private S3 Backup Bucket"]:::p4 -->
    E["5. Ansible Automation<br/>Idempotent Provisioning<br/>Zero-Downtime K8s Rollout"]:::p5 -->
    F["6. Jenkins CI/CD Pipeline<br/>5-Stage Declarative Flow<br/>Auto Build, Push & Verify"]:::p6
```

---

## Slide 2: Team Roster & RACI Governance (DEPI 5-Member Team)

| # | Team Member | Role & Domain Ownership | Primary Deliverables |
| :-: | :--- | :--- | :--- |
| **1** | **Mohamed Ashraf Farouk Kharoub** | **Lead DevOps Engineer & Cloud Architect** | End-to-end architecture, GitHub/Docker Hub (`mohadevv`), K8s integration, Jenkins + Ansible wiring, SRE hardening |
| **2** | **Youssef Amr** | **Kubernetes & Cloud Infrastructure Engineer** | 14 `k8s/` manifests, 3× HA replicas, HostPath PV/2Gi PVC, ClusterIP/NodePort/Ingress, Terraform AWS VPC/EC2/S3 |
| **3** | **Hassan Tamer** | **CI/CD Pipeline & Automation Engineer** | 5-stage `Jenkinsfile`, Ansible `setup-environment.yml` & `deploy-k8s.yml`, Docker Hub automated release tagging |
| **4** | **Youssef Islam** | **Backend Services & Database Specialist** | Node.js `inventory-service` REST API, PostgreSQL schema & ACID stock adjustments, `alert-service` Prometheus translator |
| **5** | **Kareem Islam** | **Frontend Engineer & Observability / QA** | React 18 + Vite + Nginx SPA (EN/AR RTL, Dark/Light), Prometheus metrics/rules, Grafana provisioning, `demo-status.sh` |

### Engineering Work Plan

```mermaid
flowchart LR
    classDef phase fill:#0f172a,stroke:#3b82f6,stroke-width:2px,color:#f8fafc;
    P1["Phase 1: Containerization<br/>Dockerfiles & Compose"]:::phase ==>
    P2["Phase 2: Kubernetes<br/>Deployments, Services & PVC"]:::phase ==>
    P3["Phase 3: Observability<br/>Prometheus & Grafana"]:::phase ==>
    P4["Phase 4: Cloud IaC & Ansible<br/>Terraform AWS + Playbooks"]:::phase ==>
    P5["Phase 5: CI/CD & Defense<br/>Jenkins Build #5 & Verification"]:::phase
```

---

## Slide 3: Full-Stack Microservices & Data Architecture

```mermaid
flowchart TD
    classDef ui fill:#0284c7,stroke:#fff,color:#fff;
    classDef api fill:#059669,stroke:#fff,color:#fff;
    classDef worker fill:#7c3aed,stroke:#fff,color:#fff;
    classDef db fill:#b45309,stroke:#fff,color:#fff;
    classDef obs fill:#ea580c,stroke:#fff,color:#fff;

    User(["Users / Warehouse Staff<br/>English & Arabic RTL · Dark/Light UI"]):::ui
    FE["frontend (React 18 + Vite + Nginx)<br/>Port 80 · Static SPA + API Reverse Proxy"]:::ui
    INV["inventory-service (Node.js 20 / Express)<br/>Port 3000 · CRUD, Stock Ledger, /metrics"]:::api
    ALT["alert-service (Node.js 20 / Express)<br/>Port 3001 · Stateless Prometheus Alert Translator"]:::worker
    PG[("PostgreSQL 16 Alpine<br/>Port 5432 · Tables: items, stock_movements")]:::db
    PROM["Prometheus TSDB<br/>Port 9090 · 5s Scrape + 5 Alert Rules"]:::obs
    GRAF["Grafana Dashboards<br/>Port 3000 · Auto-Provisioned Datasource"]:::obs

    User -->|"HTTP :8081 / :30080"| FE
    FE -->|"/api/inventory/*"| INV
    FE -->|"/api/alerts/*"| ALT
    INV -->|"SQL Pool (pg)"| PG
    PROM -->|"Scrape /metrics (5s)"| INV
    PROM -->|"Scrape /metrics (5s)"| ALT
    ALT -->|"GET /api/v1/alerts & query"| PROM
    GRAF -->|"PromQL"| PROM
```

### Core Data Model (`PostgreSQL 16`)
- **`items`**: `id (PK)`, `sku (UNIQUE)`, `name`, `category`, `quantity (CHECK >= 0)`, `reorder_level (CHECK >= 0)`, `unit_price (NUMERIC 12,2)`, `updated_at`.
- **`stock_movements`**: `id (PK)`, `item_id (FK → items ON DELETE CASCADE)`, `delta (INT)`, `reason (TEXT)`, `created_at` — atomic audit ledger updated in SQL transactions via `POST /items/:id/adjust`.

---

## Slide 4: Multi-Stage Dockerization & Local Compose Stack

### Security & Size Optimization in Dockerfiles
- **Multi-stage builds** (`deps` → `build` → `runtime`) eliminate dev dependencies, compilers, and build caches from final images.
- **Alpine Linux bases** (`node:20-alpine`, `nginx:1.27-alpine`, `postgres:16-alpine`) minimize CVE surface area.
- **Non-root execution** (`USER node` on backend/worker containers) hardens runtime security.
- **Dedicated `.env` port mapping** prevents collisions with Jenkins (`:8080`), RHEL Cockpit (`:9090`), and other local services.

### Live Verification: 6-Container Docker Compose Stack

```bash
$ docker compose ps --format "table {{.Name}}\t{{.Service}}\t{{.Status}}\t{{.Ports}}"
```
```text
NAME                                  SERVICE             STATUS                    PORTS
smart-inventory-alert-service-1       alert-service       Up 9 minutes (healthy)    0.0.0.0:3001->3001/tcp
smart-inventory-frontend-1            frontend            Up 9 minutes (healthy)    0.0.0.0:8081->80/tcp
smart-inventory-grafana-1             grafana             Up 9 minutes              0.0.0.0:3003->3000/tcp
smart-inventory-inventory-service-1   inventory-service   Up 9 minutes (healthy)    0.0.0.0:3002->3000/tcp
smart-inventory-postgres-1            postgres            Up 33 minutes (healthy)   5432/tcp
smart-inventory-prometheus-1          prometheus          Up 9 minutes              0.0.0.0:9091->9090/tcp
```

---

## Slide 5: Production Kubernetes Cluster Architecture (10 Pods, 6 Deployments)

```mermaid
flowchart TD
    classDef ext fill:#0284c7,stroke:#fff,stroke-width:2px,color:#fff;
    classDef ing fill:#326ce5,stroke:#fff,stroke-width:2px,color:#fff;
    classDef svc fill:#475569,stroke:#cbd5e1,stroke-width:1px,color:#fff;
    classDef pod fill:#059669,stroke:#34d399,stroke-width:1px,color:#fff;
    classDef db fill:#b45309,stroke:#f59e0b,stroke-width:1px,color:#fff;
    classDef stg fill:#1e3a8a,stroke:#60a5fa,stroke-width:1px,color:#fff;
    classDef cfg fill:#6b21a8,stroke:#c084fc,stroke-width:1px,color:#fff;
    classDef obs fill:#c2410c,stroke:#fb923c,stroke-width:1px,color:#fff;

    Browser(["External Traffic / Browser"]):::ext

    subgraph Cluster ["Kubernetes v1.31 Production Cluster (Node: master · RHEL 10 ARM64)"]
        direction TB

        Ingress["Ingress: ingress-service<br/>ingressClassName: nginx<br/>/api/inventory/* · /api/alerts/* · /*"]:::ing
        ClientNP["NodePort: client-nodeport-service<br/>:30080 -> :80"]:::ing

        subgraph CfgLayer ["Configuration & Secrets"]
            CM["ConfigMap: app-config<br/>DB_HOST, DB_PORT, DB_NAME<br/>INVENTORY_URL, PROMETHEUS_URL"]:::cfg
            SEC["Secret: app-secrets<br/>POSTGRES_USER, POSTGRES_PASSWORD"]:::cfg
        end

        subgraph FrontendTier ["Frontend Tier (client-deployment · replicas: 3)"]
            ClientSvc["ClusterIP: client-cluster-ip-service (:80)"]:::svc
            CP1["Client Pod #1<br/>mohadevv/...client:5"]:::pod
            CP2["Client Pod #2<br/>mohadevv/...client:5"]:::pod
            CP3["Client Pod #3<br/>mohadevv/...client:5"]:::pod
        end

        subgraph BackendTier ["Backend API Tier (server-deployment · replicas: 3)"]
            ServerSvc["ClusterIP: server-cluster-ip-service<br/>+ inventory-service (:3000)"]:::svc
            SP1["Server Pod #1<br/>mohadevv/...server:5"]:::pod
            SP2["Server Pod #2<br/>mohadevv/...server:5"]:::pod
            SP3["Server Pod #3<br/>mohadevv/...server:5"]:::pod
        end

        subgraph WorkerTier ["Alert Translator Tier (worker-deployment · replicas: 1)"]
            WorkerSvc["ClusterIP: worker-cluster-ip-service<br/>+ alert-service (:3001)"]:::svc
            WP1["Worker Pod #1<br/>mohadevv/...worker:5"]:::pod
        end

        subgraph DbTier ["Database & Persistent Storage Tier"]
            DbSvc["ClusterIP: postgres-cluster-ip-service (:5432)"]:::db
            DbPod["PostgreSQL 16 Pod #1"]:::db
            PVC["PVC: database-persistent-volume-claim (2Gi RWO)"]:::stg
            PV[("PV: database-persistent-volume<br/>HostPath: /home/moha/data/smart-inventory-postgres")]:::stg
        end

        subgraph MonTier ["Observability Tier (prometheus/k8s/)"]
            PromSvc["NodePort: prometheus (:30091 -> :9090)"]:::obs
            PromPod["Prometheus Pod #1<br/>prom/prometheus:latest"]:::obs
            GrafSvc["NodePort: grafana (:30301 -> :3000)"]:::obs
            GrafPod["Grafana Pod #1<br/>grafana/grafana:latest"]:::obs
        end
    end

    Browser --> Ingress
    Browser --> ClientNP
    Browser --> PromSvc
    Browser --> GrafSvc

    Ingress --> ClientSvc & ServerSvc & WorkerSvc
    ClientNP --> ClientSvc
    ClientSvc --> CP1 & CP2 & CP3
    ServerSvc --> SP1 & SP2 & SP3
    WorkerSvc --> WP1

    SP1 & SP2 & SP3 --> DbSvc
    DbSvc --> DbPod --> PVC --> PV
    PromSvc --> PromPod
    GrafSvc --> GrafPod
    PromPod -- "Scrape /metrics (5s)" --> ServerSvc & WorkerSvc
    WP1 -- "/api/v1/alerts" --> PromSvc
    GrafPod -- "PromQL" --> PromSvc

    CM -.-> SP1 & WP1 & DbPod
    SEC -.-> SP1 & WP1 & DbPod
```

---

## Slide 6: Kubernetes Storage, Scheduling & Live Cluster Proof

### Engineering Challenges Solved on the Live Cluster
1. **Control-Plane Scheduling**: Since `worker1` is offline (`NotReady`), all 6 Deployments include the `node-role.kubernetes.io/control-plane:NoSchedule` toleration so workloads schedule cleanly on `master`.
2. **Static Persistent Storage**: With no dynamic StorageClass provisioned, `k8s/database-persistent-volume.yaml` binds `/home/moha/data/smart-inventory-postgres` (`2Gi`, `ReadWriteOnce`) to `database-persistent-volume-claim`, guaranteeing **100% data survival** across pod restarts and host reboots.
3. **Zero Port Collisions**: Dedicated NodePorts (`30080` UI, `30091` Prometheus, `30301` Grafana) avoid conflicts with pre-existing `monitoring` namespace services (`30090` / `30300`).

### Live Proof: Running Pods, Bound PVC & Active Images

```bash
$ kubectl get deployments -l app=smart-inventory -o custom-columns=DEPLOYMENT:.metadata.name,READY:.status.readyReplicas,IMAGE:.spec.template.spec.containers[*].image
```
```text
DEPLOYMENT            READY   IMAGE
client-deployment     3       mohadevv/smart-inventory-client:5
grafana               1       grafana/grafana:latest
postgres-deployment   1       postgres:16-alpine
prometheus            1       prom/prometheus:latest
server-deployment     3       mohadevv/smart-inventory-server:5
worker-deployment     1       mohadevv/smart-inventory-worker:5
```

```bash
$ kubectl get pods,pvc -l app=smart-inventory -o wide
```
```text
NAME                                       READY   STATUS    RESTARTS   AGE   IP                NODE
pod/client-deployment-64f856c98f-7jnf9     1/1     Running   0          66s   192.168.219.92    master
pod/client-deployment-64f856c98f-9d2lm     1/1     Running   0          77s   192.168.219.119   master
pod/client-deployment-64f856c98f-dfkvg     1/1     Running   0          55s   192.168.219.75    master
pod/grafana-64f66bb498-hzkqh               1/1     Running   0          11m   192.168.219.108   master
pod/postgres-deployment-7d4b7ff494-qqqbc   1/1     Running   15         31d   192.168.219.84    master
pod/prometheus-6574b4594c-r9hvp            1/1     Running   0          11m   192.168.219.80    master
pod/server-deployment-58dc8759b4-k2nsg     1/1     Running   0          35s   192.168.219.74    master
pod/server-deployment-58dc8759b4-s7j2j     1/1     Running   0          77s   192.168.219.125   master
pod/server-deployment-58dc8759b4-s7kdp     1/1     Running   0          56s   192.168.219.82    master
pod/worker-deployment-757687d67c-kxwhl     1/1     Running   0          77s   192.168.219.114   master

NAME                                                     STATUS   VOLUME                       CAPACITY   ACCESS MODES
persistentvolumeclaim/database-persistent-volume-claim   Bound    database-persistent-volume   2Gi        RWO
```

---

## Slide 7: Observability & Event-Driven Alerting (Prometheus + Grafana)

### Architectural Innovation: Prometheus as the Single Source of Truth for Alerts
Instead of maintaining duplicate polling loops and database alert tables, **Prometheus drives both operational telemetry AND business low-stock alerts**:

```mermaid
flowchart LR
    classDef svc fill:#059669,stroke:#fff,color:#fff;
    classDef prom fill:#E6522C,stroke:#fff,color:#fff;
    classDef graf fill:#F46800,stroke:#fff,color:#fff;
    classDef ui fill:#0284c7,stroke:#fff,color:#fff;

    INV["inventory-service<br/>:3000/metrics<br/>inventory_item_quantity{sku,name}<br/>inventory_item_reorder_level{sku,name}"]:::svc
    PROM["Prometheus (:9090 / :30091)<br/>Scrape: 5s · Retention: 7d<br/>Evaluates 5 Alert Rules"]:::prom
    ALT["alert-service (:3001)<br/>Stateless Translator<br/>GET /api/v1/alerts"]:::svc
    GRAF["Grafana (:3000 / :30301)<br/>Provisioned Prometheus DS"]:::graf
    UI["React Dashboard<br/>Live Alerts Panel"]:::ui

    INV -->|"Scraped every 5s"| PROM
    ALT -->|"Scraped every 5s"| PROM
    PROM -->|"Firing LowStock / OutOfStock"| ALT
    ALT -->|"JSON Alert Rows"| UI
    PROM -->|"PromQL Metrics"| GRAF
```

### Alert Rules Configured (`prometheus/k8s/prometheus-configmap.yaml`)

| Alert Name | PromQL Expression | Severity | Trigger Condition |
| :--- | :--- | :---: | :--- |
| **`LowStock`** | `(inventory_item_quantity <= inventory_item_reorder_level) and (inventory_item_quantity > 0)` | `warning` | Stock drops at or below reorder threshold |
| **`OutOfStock`** | `inventory_item_quantity == 0` | `critical` | Item completely depleted |
| **`InventoryServiceDown`** | `up{job="inventory"} == 0` (`for: 1m`) | `critical` | Inventory API unreachable by Prometheus |
| **`AlertServiceDown`** | `up{job="alerts"} == 0` (`for: 1m`) | `critical` | Alert translator service down |
| **`AlertPollFailing`** | `increase(alert_poll_failures_total[2m]) > 0` | `critical` | Alert service failed upstream Prometheus call |

### Live Proof: Prometheus Scrape Targets & Translated Firing Alerts

```bash
$ curl -s http://localhost:30091/api/v1/targets   # K8s Prometheus (:30091)
job=alerts    | target=http://alert-service:3001/metrics     | health=UP
job=inventory | target=http://inventory-service:3000/metrics | health=UP

$ curl -s http://localhost:3001/alerts            # Alert Translator Live Output
[
  {"id":1,"sku":"ITEM-001","name":"Test Laptop","quantity":5,"reorder_level":10,"severity":"warning","status":"active"},
  {"id":2,"sku":"item-003","name":"moha","quantity":8,"reorder_level":10,"severity":"warning","status":"active"}
]
```

---

## Slide 8: Cloud Infrastructure as Code (Terraform on AWS)

The `terraform/` module provisions a reproducible, single-command AWS cloud environment ready to host the entire Kubernetes stack:

```mermaid
flowchart TD
    classDef aws fill:#FF9900,stroke:#fff,color:#000;
    classDef net fill:#1e3a8a,stroke:#60a5fa,color:#fff;
    classDef ec2 fill:#059669,stroke:#34d399,color:#fff;
    classDef tf fill:#844FBA,stroke:#fff,color:#fff;

    Eng(["DevOps Engineer"]):::tf -->|"terraform apply"| TF["Terraform >= 1.5<br/>AWS Provider ~> 5.0"]:::tf
    TF --> VPC
    TF --> S3[("S3 Backup Bucket<br/>smart-inventory-backups-<acct><br/>All Public Access Blocked")]:::aws

    subgraph VPC ["AWS VPC: 10.0.0.0/16 (smart-inventory-vpc)"]
        IGW["Internet Gateway"]:::net --> RT["Public Route Table<br/>0.0.0.0/0 -> IGW"]:::net
        subgraph Sub ["Public Subnet: 10.0.1.0/24 (us-east-1a)"]
            SG{{"Security Group (app_sg)<br/>Inbound: 22, 80, 443, 8080, 30000-32767"}}:::net
            EC2["EC2 Instance (Ubuntu 24.04 · t3.small · 20GB gp3)<br/>user_data: Docker + K3s (no Traefik)<br/>+ /home/moha/data/smart-inventory-postgres"]:::ec2
        end
        RT --> SG --> EC2
    end
```

### Terraform Module Files (`terraform/`)
- `provider.tf` & `variables.tf`: AWS provider `~> 5.0`, configurable region (`us-east-1`), instance size (`t3.small`), and CIDRs.
- `vpc.tf`: Custom VPC, public subnet, Internet Gateway, route table, and hardened Security Group.
- `ec2.tf`: Dynamic latest Canonical Ubuntu 24.04 AMI lookup, SSH key pair, and automated `user_data` bootstrap (Docker + K3s + PV directory).
- `s3.tf` & `outputs.tf`: Private S3 backup bucket with all 4 public access blocks enabled; outputs `vpc_id`, `ec2_public_ip`, `ssh_command`, and `s3_bucket_name`.

---

## Slide 9: Configuration Management & Orchestration (Ansible)

Ansible eliminates manual `kubectl` commands and guarantees repeatable, idempotent deployments on both local clusters and AWS EC2 nodes:

### Two-Playbook Architecture (`ansible/`)
1. **`ansible/playbooks/setup-environment.yml`**:
   - Provisions Linux host with Docker CE, `kubectl`, Python Kubernetes libraries, and NGINX Ingress Controller.
2. **`ansible/playbooks/deploy-k8s.yml`** (Invoked automatically by Jenkins):
   - **Step 1**: Verifies Kubernetes API connectivity (`kubectl cluster-info`).
   - **Step 2**: Ensures `/home/moha/data/smart-inventory-postgres` exists (`0777`) and applies PV, `app-secrets`, `app-config`, and 2Gi PVC.
   - **Step 3**: Applies all ClusterIP Services (`postgres`, `server`, `worker`, `client`) + `client-nodeport-service`.
   - **Step 4**: Applies complete Monitoring stack (`prometheus/k8s/`: ConfigMaps, NodePort Services `30091`/`30301`, Prometheus & Grafana Deployments).
   - **Step 5**: Applies Application Deployments + NGINX `ingress-service.yaml`.
   - **Step 6**: Dynamically tags images (`mohadevv/smart-inventory-{client,server,worker}:{{ image_tag }}`) via `kubectl set image`.
   - **Step 7**: Triggers zero-downtime `kubectl rollout restart` and waits (`--timeout=120s`) until **all 6 Deployments** report ready.

---

## Slide 10: End-to-End CI/CD Pipeline (`Jenkinsfile`) & Build #5 Proof

```mermaid
flowchart LR
    classDef git fill:#f05032,stroke:#fff,color:#fff;
    classDef jk fill:#d24939,stroke:#fff,color:#fff;
    classDef dk fill:#2496ed,stroke:#fff,color:#fff;
    classDef an fill:#ee0000,stroke:#fff,color:#fff;
    classDef k8 fill:#326ce5,stroke:#fff,color:#fff;

    Dev(["Developer<br/>git push main"]) --> GH["GitHub Repo<br/>Moha-sys/smart-inventory"]:::git
    GH --> S1["Stage 1: Checkout SCM<br/>Fetch latest commit"]:::jk
    S1 --> S2["Stage 2: Docker Build<br/>client, server, worker<br/>Tags: :#BUILD & :latest"]:::dk
    S2 --> S3["Stage 3: Push to Hub<br/>Cred ID: docker<br/>mohadevv/*"]:::dk
    S3 --> S4["Stage 4: Ansible Deploy<br/>deploy-k8s.yml<br/>image_tag=#BUILD"]:::an
    S4 --> S5["Stage 5: Verify Rollout<br/>6 Deployments Healthy<br/>Pods + PVC + Ingress"]:::k8
```

### Live Proof: Jenkins Build #5 (`SUCCESS`)

```text
Build #5 | Building=False | Result=SUCCESS | Duration=147.0s
Job URL  : http://localhost:8080/job/smart-inventory/5/
Commit   : c0938b5 ("Integrate team Prometheus/Grafana/Terraform features, fix mohadevv images, tolerations, ports, Ansible & Jenkinsfile")
Pushed   : mohadevv/smart-inventory-client:5 & :latest
           mohadevv/smart-inventory-server:5 & :latest
           mohadevv/smart-inventory-worker:5 & :latest
Deployed : client-deployment (3/3), server-deployment (3/3), worker-deployment (1/1),
           postgres-deployment (1/1), prometheus (1/1), grafana (1/1)
```

---

## Slide 11: DORA Metrics & DEPI Key Performance Indicators (KPIs)

| KPI Metric | Target Objective | Achieved Result | Verification Evidence |
| :--- | :--- | :---: | :--- |
| **Deployment Frequency (DF)** | Automated on Git push | **On-Demand / Continuous** | Jenkins declarative pipeline triggered from `Moha-sys/smart-inventory` |
| **Lead Time for Changes (LTTC)** | `< 10 minutes` | **2 min 27 sec (147s)** | Verified end-to-end duration of Jenkins Build #5 |
| **Mean Time to Recovery (MTTR)** | `< 1 minute` | **< 15 seconds** | Kubernetes Liveness/Readiness probes auto-restart failed pods |
| **Change Failure Rate (CFR)** | `< 5%` | **0% (post-hardening)** | Idempotent Ansible validation + rollout gates before cutover |
| **High Availability (HA)** | `99.9% uptime` | **3× Replicas + Rolling Updates** | Zero-downtime updates across Frontend & Backend pods |
| **Data Durability** | Zero data loss | **100% Persistence** | HostPath PV + 2Gi PVC verified intact across system reboots |
| **Observability Coverage** | Full API + Business telemetry | **100% Targets UP (5s scrape)** | Prometheus scraping both services + 5 live alert rules + Grafana |

---

## Slide 12: Live Demo Script & Quick Access URLs

Run our single-command presentation health dashboard during the live defense:

```bash
$ ./scripts/demo-status.sh
```
```text
[4/4] LIVE HTTP ENDPOINT PROBES
   - Frontend (Client) Port 8081       : 200
   - Backend API (Server) Port 3002     : 200
   - Alert Worker Port 3001             : 200
   - K8s Client NodePort 30080          : 200
   - K8s Prometheus NodePort 30091      : 200
   - K8s Grafana NodePort 30301         : 200
   - Compose Prometheus Port 9091       : 200
   - Compose Grafana Port 3003          : 200

✔ All microservices, Kubernetes pods, and CI/CD pipelines are OPERATIONAL!
```

### Live Access Endpoints

| Component | Kubernetes (NodePort) | Docker Compose | Credentials / Notes |
| :--- | :--- | :--- | :--- |
| **Smart Inventory Web UI** | `http://localhost:30080` | `http://localhost:8081` | EN / AR (RTL) · Light / Dark |
| **Inventory REST API** | `http://localhost:30080/api/inventory/items` | `http://localhost:3002/items` | Express + PostgreSQL 16 |
| **Alerts API** | `http://localhost:30080/api/alerts/alerts` | `http://localhost:3001/alerts` | Backed by Prometheus `/api/v1/alerts` |
| **Prometheus UI** | `http://localhost:30091/targets` | `http://localhost:9091/targets` | 5s scrape, 5 alert rules |
| **Grafana Dashboards** | `http://localhost:30301` | `http://localhost:3003` | `admin` / `admin` |
| **Jenkins CI/CD** | — | `http://localhost:8080/job/smart-inventory/` | Build `#5` (`SUCCESS`) |

---

## Slide 13: Real-World SRE Troubleshooting Highlights

During integration and deployment, our team diagnosed and resolved real production-grade SRE issues:
1. **Teammate Image Drift**: Caught `hassanelwy/smart-inventory-server` hardcoded in `server-deployment.yaml` and standardized all services on `mohadevv/smart-inventory-*` dynamically tagged by Jenkins `${BUILD_NUMBER}`.
2. **Control-Plane Taint Scheduling**: Added `node-role.kubernetes.io/control-plane:NoSchedule` tolerations across application AND monitoring (`prometheus`, `grafana`) deployments when `worker1` went `NotReady`.
3. **NodePort & Host Port Collisions**: Resolved cluster NodePort collisions (`30090`/`30300` occupied in `monitoring` namespace → reassigned to `30091`/`30301`), RHEL Cockpit (`9090` → Compose `9091`), and legacy container conflicts (`8080` freed for Jenkins).
4. **Kubelet `DiskPressure` Mitigation**: Diagnosed `node.kubernetes.io/disk-pressure:NoSchedule` taint caused by root disk hitting 85% during multi-image builds; pruned 3.1 GB of build cache/dangling images (dropping disk usage to 77%), restoring full cluster scheduling without data loss.

---

## Slide 14: Instructor Defense Q&A Cheatsheet

**Q1: Why did you refactor `alert-service` to query Prometheus instead of polling PostgreSQL directly?**  
> *Answer*: Having Prometheus scrape per-item gauges (`inventory_item_quantity`, `inventory_item_reorder_level`) every 5 seconds makes Prometheus the single source of truth for both operational monitoring and business alerts. `alert-service` becomes completely stateless (no DB connection or cron loop), easier to scale, and ensures Grafana, Prometheus, and the React UI never disagree on alert state.

**Q2: How do you achieve zero-downtime deployments when code changes are pushed to GitHub?**  
> *Answer*: Pushing to `main` triggers our 5-stage `Jenkinsfile`, which builds immutable versioned tags (`:${BUILD_NUMBER}`), pushes them to Docker Hub (`mohadevv/*`), and calls Ansible `deploy-k8s.yml`. Kubernetes performs a rolling update across our 3 Frontend and 3 Backend replicas—waiting for each new pod's HTTP `/health` and `/healthz` readiness probes to pass before terminating old pods.

**Q3: What happens to inventory records if the PostgreSQL pod crashes or the host reboots?**  
> *Answer*: Nothing is lost. PostgreSQL mounts `database-persistent-volume-claim` (2Gi `ReadWriteOnce`), bound to `database-persistent-volume` pointing to `/home/moha/data/smart-inventory-postgres` on the host filesystem. Pod restarts reattach to the exact same data directory.

**Q4: Why include both `ingress-service.yaml` and `client-nodeport-service.yaml`?**  
> *Answer*: `ingress-service.yaml` provides L7 path-based routing (`/` → Frontend, `/api/inventory` → Server, `/api/alerts` → Worker) for production clusters with an NGINX Ingress Controller, while `client-nodeport-service.yaml` (`:30080`) guarantees immediate external browser access on bare-metal/K3s/single-node setups (where Nginx inside the frontend pod seamlessly reverse-proxies `/api/*` to internal ClusterIP services).

**Q5: How does Terraform fit together with Ansible and Kubernetes?**  
> *Answer*: Terraform handles **Day-0 Infrastructure Provisioning** on AWS (VPC, Subnet, IGW, Security Group, S3 backup bucket, and Ubuntu 24.04 EC2 bootstrapped with Docker + K3s). Ansible handles **Day-1/Day-2 Configuration & Deployment** (installing Ingress and applying all Kubernetes & Prometheus/Grafana manifests with dynamic CI image tags).
