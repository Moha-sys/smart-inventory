# Smart Inventory Management System

### Enterprise Cloud-Native DevOps & Microservices Platform

[![DEPI Initiative](https://img.shields.io/badge/Initiative-DEPI%20Egypt-0078D4?style=for-the-badge&logo=gov.uk&logoColor=white)](https://depi.gov.eg/)
[![NTI](https://img.shields.io/badge/Partner-NTI-D9381E?style=for-the-badge)](https://www.nti.sci.eg/)
[![AWS](https://img.shields.io/badge/AWS-Cloud-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white)](https://aws.amazon.com/)
[![Terraform](https://img.shields.io/badge/Terraform-IaC-844FBA?style=for-the-badge&logo=terraform&logoColor=white)](https://www.terraform.io/)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-v1.31-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)](https://kubernetes.io/)
[![Docker](https://img.shields.io/badge/Docker-Containers-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Jenkins](https://img.shields.io/badge/Jenkins-CI%2FCD-D24939?style=for-the-badge&logo=jenkins&logoColor=white)](http://localhost:8080/job/smart-inventory/)
[![Ansible](https://img.shields.io/badge/Ansible-Automation-EE0000?style=for-the-badge&logo=ansible&logoColor=white)](https://www.ansible.com/)
[![Prometheus](https://img.shields.io/badge/Prometheus-Metrics-E6522C?style=for-the-badge&logo=prometheus&logoColor=white)](https://prometheus.io/)
[![Grafana](https://img.shields.io/badge/Grafana-Dashboards-F46800?style=for-the-badge&logo=grafana&logoColor=white)](https://grafana.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)

---

## 📑 Table of Contents

1. [Project Name](#1-project-name)
2. [Project Idea](#2-project-idea)
3. [Team Members](#3-team-members)
4. [Work Plan](#4-work-plan)
5. [Roles & Responsibilities](#5-roles--responsibilities)
6. [KPIs (Key Performance Indicators)](#6-kpis-key-performance-indicators)
7. [Instructor](#7-instructor)
8. [Project Files](#8-project-files)
9. [Quick Start & Live Verification Guide](#9-quick-start--live-verification-guide)
10. [Terraform & AWS Infrastructure](#10-terraform--aws-infrastructure)

---

## 1. Project Name

### **Smart Inventory Management System**

_An Enterprise-Grade, Microservices-Based Inventory, Alerting, and Analytics System with Production Kubernetes Orchestration, Terraform-Provisioned AWS Infrastructure, Ansible Automation, Jenkins CI/CD Delivery, and Prometheus & Grafana Observability._

- **Repository**: [https://github.com/Moha-sys/smart-inventory](https://github.com/Moha-sys/smart-inventory)
- **Docker Hub Registry**: [https://hub.docker.com/u/mohadevv](https://hub.docker.com/u/mohadevv)
- **Jenkins Pipeline URL**: [http://localhost:8080/job/smart-inventory/](http://localhost:8080/job/smart-inventory/)
- **Live Web Application**: [http://localhost:8081](http://localhost:8081) _(Docker Compose)_ \| [http://localhost:30080](http://localhost:30080) _(Kubernetes NodePort)_ \| `http://<EC2_PUBLIC_IP>:30080` _(AWS EC2, IP from `terraform output ec2_public_ip`)_
- **Prometheus**: [http://localhost:9091](http://localhost:9091) _(Docker Compose)_ \| [http://localhost:30091](http://localhost:30091) _(Kubernetes NodePort)_
- **Grafana**: [http://localhost:3003](http://localhost:3003) _(Docker Compose)_ \| [http://localhost:30301](http://localhost:30301) _(Kubernetes NodePort)_

---

## 2. Project Idea

### Executive Overview & Problem Statement

Modern supply chain and retail organizations struggle with stock inaccuracy, delayed replenishment, and monolithic architectures that are fragile to deploy and scale. When inventory demand spikes or a database connection stalls, traditional monolithic systems risk complete service outages.

The **Smart Inventory Management System** solves these challenges by implementing an enterprise-grade cloud-native architecture:

1. **Decoupled Microservices**: Separating presentation, inventory business logic, background alerting, and data persistence into isolated services that scale independently.
2. **Automated Event-Driven Alerting**: A dedicated worker polling stock levels, detecting low-inventory thresholds, and raising real-time alerts with automated resolution once inventory is replenished.
3. **High Availability & Fault Tolerance**: Kubernetes deployments with 3x replica redundancy across frontend and backend tiers, backed by automated readiness/liveness health probes.
4. **Data Durability**: Relational PostgreSQL 16 database connected to persistent Kubernetes storage (`PersistentVolume` and `PersistentVolumeClaim`), preventing data loss across pod restarts.
5. **Zero-Touch Continuous Delivery**: A fully automated Jenkins CI/CD pipeline integrated with GitHub webhooks, multi-stage Docker builds, Docker Hub registry publishing, and Ansible Kubernetes rolling deployments.
6. **Full-Stack Observability**: Prometheus scrapes `/metrics` from every service (via `prom-client`) and Grafana turns them into live dashboards for service health, resource usage, and stock-alert activity.
7. **Infrastructure as Code on AWS**: Terraform provisions the AWS footprint (custom VPC, public subnet, internet gateway, security group, an Ubuntu EC2 server bootstrapped with Docker and K3s, and a private S3 backup bucket) reproducibly, and Ansible then configures the node and deploys the Kubernetes workloads on top of it. See [Section 10](#10-terraform--aws-infrastructure).

---

### System Architecture & Microservices Topology

```mermaid
flowchart TD
    classDef client fill:#0284c7,stroke:#fff,stroke-width:2px,color:#fff;
    classDef ingress fill:#326ce5,stroke:#fff,stroke-width:2px,color:#fff;
    classDef service fill:#4b5563,stroke:#9ca3af,stroke-width:1px,color:#fff;
    classDef pod fill:#059669,stroke:#34d399,stroke-width:1px,color:#fff;
    classDef db fill:#b45309,stroke:#f59e0b,stroke-width:1px,color:#fff;
    classDef storage fill:#1e3a8a,stroke:#60a5fa,stroke-width:1px,color:#fff;
    classDef config fill:#6b21a8,stroke:#c084fc,stroke-width:1px,color:#fff;
    classDef monitor fill:#c2410c,stroke:#fb923c,stroke-width:1px,color:#fff;

    User(["🌐 Users & Warehouse Staff"]):::client

    subgraph AWS ["☁️ AWS EC2 Node (Provisioned by Terraform)"]
        direction TB

        subgraph Cluster ["☸️ Kubernetes Production Cluster (K3s on EC2 / Single / Multi-Node)"]
            direction TB

            Ingress["Ingress Controller (ingress-service)<br/>ingressClassName: nginx"]:::ingress
            NodePort["NodePort Service (client-nodeport-service)<br/>Port 30080 -> TargetPort 80"]:::ingress

            subgraph ConfigStorage ["Configuration & Persistent Layer"]
                Secret["Kubernetes Secret: app-secrets<br/>(POSTGRES_USER, POSTGRES_PASSWORD)"]:::config
                ConfigMap["Kubernetes ConfigMap: app-config<br/>(DB_HOST, DB_PORT, INVENTORY_URL)"]:::config
                PVC["PersistentVolumeClaim (2Gi)<br/>database-persistent-volume-claim"]:::storage
                PV[("Physical Storage / HostPath<br/>database-persistent-volume")]:::storage
            end

            subgraph FrontendTier ["Frontend Tier (Client - Replicas: 3)"]
                ClientSvc["Service: client-cluster-ip-service<br/>ClusterIP: Port 80"]:::service
                ClientPod1["Client Pod #1<br/>(React 18 + Nginx)"]:::pod
                ClientPod2["Client Pod #2<br/>(React 18 + Nginx)"]:::pod
                ClientPod3["Client Pod #3<br/>(React 18 + Nginx)"]:::pod
            end

            subgraph BackendTier ["Backend API Tier (Server - Replicas: 3)"]
                ServerSvc["Service: server-cluster-ip-service<br/>ClusterIP: Port 3000"]:::service
                ServerPod1["Server Pod #1<br/>(Node.js / Express API)"]:::pod
                ServerPod2["Server Pod #2<br/>(Node.js / Express API)"]:::pod
                ServerPod3["Server Pod #3<br/>(Node.js / Express API)"]:::pod
            end

            subgraph WorkerTier ["Worker Tier (Alert Service - Replicas: 1)"]
                WorkerSvc["Service: worker-cluster-ip-service<br/>ClusterIP: Port 3001"]:::service
                WorkerPod["Worker Pod #1<br/>(Node.js Alert Poller & Webhook)"]:::pod
            end

            subgraph DatabaseTier ["Database Tier (PostgreSQL 16)"]
                DbSvc["Service: postgres-cluster-ip-service<br/>ClusterIP: Port 5432"]:::db
                DbPod["PostgreSQL Pod #1<br/>(Postgres 16 Alpine Engine)"]:::db
            end

            subgraph MonitoringTier ["Monitoring Tier (Prometheus & Grafana)"]
                PromSvc["Service: prometheus-service<br/>NodePort: 30090"]:::service
                PromPod["Prometheus Pod #1<br/>(Metrics Scraper & TSDB)"]:::monitor
                GrafSvc["Service: grafana-service<br/>NodePort: 30300"]:::service
                GrafPod["Grafana Pod #1<br/>(Dashboards & Visualization)"]:::monitor
            end
        end
    end

    %% Ingress Traffic Flow
    User --> Ingress
    User --> NodePort
    User --> GrafSvc
    Ingress -- "Route / & /assets/*" --> ClientSvc
    Ingress -- "Route /api/*" --> ServerSvc
    NodePort --> ClientSvc

    %% Service to Pod Distribution
    ClientSvc --> ClientPod1 & ClientPod2 & ClientPod3
    ServerSvc --> ServerPod1 & ServerPod2 & ServerPod3
    WorkerSvc --> WorkerPod
    PromSvc --> PromPod
    GrafSvc --> GrafPod

    %% Internal Communication & Storage
    ServerPod1 & ServerPod2 & ServerPod3 --> DbSvc
    WorkerPod --> DbSvc
    WorkerPod -- "Polls Low-Stock Items" --> ServerSvc
    DbSvc --> DbPod
    DbPod --> PVC --> PV
    ConfigMap -.-> ServerPod1 & WorkerPod & DbPod
    Secret -.-> ServerPod1 & WorkerPod & DbPod

    %% Observability Flow
    PromPod -- "Scrape /metrics" --> ServerSvc
    PromPod -- "Scrape /metrics" --> WorkerSvc
    GrafPod -- "PromQL Queries" --> PromSvc
```

---

### Component Breakdown

| Microservice                     | Technology Stack                          |                    Container Port                    | Purpose & Features                                                                                                                                                                                                                 |
| :------------------------------- | :---------------------------------------- | :--------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`frontend` (Client)**          | React 18, Vite, Tailwind CSS, Nginx       |                     `80` (HTTP)                      | High-performance Single Page Application (SPA). Features inventory dashboard, real-time analytics, stock adjustment modal, alerts drawer, multi-language (English / Arabic with full RTL support), and light/dark theme switching. |
| **`inventory-service` (Server)** | Node.js, Express.js, `pg`, `prom-client`  |                    `3000` (HTTP)                     | Core transactional REST API. Manages CRUD operations for inventory items, stock movements, low-stock calculations, SKU uniqueness enforcement, and Prometheus metrics (`/metrics`).                                                |
| **`alert-service` (Worker)**     | Node.js, Express.js, Axios, `prom-client` |                    `3001` (HTTP)                     | Background polling worker. Regularly checks stock levels against reorder thresholds, raises active alerts in the database, auto-resolves alerts upon restock, and dispatches webhook events.                                       |
| **`postgres` (Database)**        | PostgreSQL 16 Alpine                      |                     `5432` (TCP)                     | Relational database engine providing ACID transactions, foreign keys, check constraints (`quantity >= 0`), and persistent storage.                                                                                                 |
| **`prometheus` (Monitoring)**    | Prometheus                                |                    `9090` (HTTP)                     | Time-series metrics server. Scrapes the `/metrics` endpoint of `inventory-service` and `alert-service` at a fixed interval, stores the data, and exposes PromQL for querying.                                                      |
| **`grafana` (Dashboards)**       | Grafana                                   | `3000` (HTTP) _(mapped to `3002` on Docker Compose)_ | Visualization layer. Auto-provisioned Prometheus datasource and dashboards for service availability, CPU / memory usage, and Node.js runtime health.                                                                               |

---

### Observability Stack (Prometheus & Grafana)

Every backend service exposes a `/metrics` endpoint through `prom-client`. Prometheus scrapes these endpoints and Grafana visualizes them, giving the team a live view of the whole platform without touching the application code.

```mermaid
flowchart LR
    classDef svc fill:#059669,stroke:#34d399,stroke-width:1px,color:#fff;
    classDef prom fill:#e6522c,stroke:#fff,stroke-width:2px,color:#fff;
    classDef graf fill:#f46800,stroke:#fff,stroke-width:2px,color:#fff;
    classDef user fill:#0284c7,stroke:#fff,stroke-width:2px,color:#fff;

    Inv["inventory-service<br/>:3000/metrics"]:::svc
    Alert["alert-service<br/>:3001/metrics"]:::svc
    Prom["Prometheus<br/>(Scrape + TSDB)"]:::prom
    Graf["Grafana<br/>(Dashboards)"]:::graf
    Team(["👨‍💻 DevOps / QA Team"]):::user

    Prom -- "Scrape every 15s" --> Inv
    Prom -- "Scrape every 15s" --> Alert
    Graf -- "PromQL" --> Prom
    Team --> Graf
```

| Monitoring Item        | Details                                                                             |
| :--------------------- | :---------------------------------------------------------------------------------- |
| **Scrape Targets**     | `inventory-service:3000/metrics`, `alert-service:3001/metrics`                      |
| **Metrics Source**     | `prom-client` default Node.js metrics (CPU, memory, event loop, garbage collection) |
| **Grafana Datasource** | Prometheus, provisioned automatically from `monitoring/grafana/provisioning/`       |
| **Grafana Dashboards** | Service availability (`up`), CPU & memory usage, Node.js runtime health             |
| **Example PromQL**     | `up{job=~"inventory-service\|alert-service"}` and `process_resident_memory_bytes`   |

---

### AWS Infrastructure (Terraform)

The AWS environment is fully described as code in the `terraform/` directory, so the same infrastructure can be created, reviewed, and destroyed with a single command. Terraform builds the network and an Ubuntu EC2 server whose bootstrap script installs Docker and a K3s Kubernetes cluster. The team then runs the Ansible playbooks on that server to install the NGINX Ingress controller and deploy the Kubernetes manifests. The full guide is in [Section 10](#10-terraform--aws-infrastructure).

```mermaid
flowchart LR
    classDef dev fill:#4b5563,stroke:#fff,color:#fff;
    classDef tf fill:#844fba,stroke:#fff,stroke-width:2px,color:#fff;
    classDef aws fill:#ff9900,stroke:#fff,stroke-width:1px,color:#000;
    classDef ansible fill:#ee0000,stroke:#fff,color:#fff;
    classDef k8s fill:#326ce5,stroke:#fff,color:#fff;

    Dev(["👨‍💻 DevOps Engineer"]):::dev
    TF["Terraform CLI<br/>(terraform apply)"]:::tf

    subgraph AWSCloud ["☁️ AWS Cloud (us-east-1)"]
        VPC["VPC 10.0.0.0/16 + Public Subnet 10.0.1.0/24<br/>Internet Gateway & Route Table"]:::aws
        SG["Security Group<br/>22, 80, 443, 8080, 30000-32767"]:::aws
        EC2["EC2 Ubuntu 24.04 (t3.small)<br/>Docker + K3s (user_data)"]:::aws
        S3[("S3 Backup Bucket<br/>public access blocked")]:::aws
    end

    Ans["Ansible on the EC2 node<br/>(setup-environment + deploy-k8s)"]:::ansible
    K8s["Kubernetes Workloads<br/>(App + Monitoring)"]:::k8s

    Dev --> TF
    TF --> VPC --> SG --> EC2
    TF --> S3
    TF -- "Outputs ec2_public_ip & ssh_command" --> Dev
    Dev -- "SSH" --> EC2
    EC2 --> Ans --> K8s
```

| Terraform Resource                                             | Purpose                                                                                                                         |
| :------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| **`aws_vpc` / `aws_subnet`**                                   | Isolated `10.0.0.0/16` network with a `10.0.1.0/24` public subnet (auto-assigns public IPs) for the Kubernetes node             |
| **`aws_internet_gateway` / `aws_route_table` (+ association)** | Internet access and `0.0.0.0/0` routing for the public subnet                                                                   |
| **`aws_security_group`**                                       | Inbound SSH `22`, HTTP `80`, HTTPS `443`, `8080`, and the Kubernetes NodePort range `30000-32767`; all outbound traffic allowed |
| **`aws_key_pair`**                                             | Uploads `~/.ssh/smart-inventory-key.pub` so the team can SSH to the instance                                                    |
| **`aws_instance`**                                             | Ubuntu 24.04 `t3.small` EC2 server (20 GB gp3) that hosts the cluster; its `user_data` installs Docker and K3s                  |
| **`aws_s3_bucket` + public access block**                      | Private bucket `smart-inventory-backups-<account-id>` for inventory reports and backups                                         |

---

## 3. Team Members

|   #   | Member Name                       | Role & Specialization                                                          | Profiles                        |
| :---: | :-------------------------------- | :----------------------------------------------------------------------------- | :------------------------------ |
| **1** | **Youssef Amr Abdelmoneim Ahmed** | **DevOps Team Leader, Frontend Engineer & Docker Containerization Specialist** | Team Member (DEPI DevOps Track) |
| **2** | **Youssef Islam Farid Ramadan**   | **Backend Services, QA Engineer & Cloud Infrastructure**                       | Team Member (DEPI DevOps Track) |
| **3** | **Mohamed Ashraf Farouk Kharoub** | **CI/CD Pipeline & Kubernetes Engineer**                                       | Team Member (DEPI DevOps Track) |
| **4** | **Hassan Tamer Hassan Mohamed**   | **Database & Monitoring Specialist (Prometheus & Grafana)**                    | Team Member (DEPI DevOps Track) |
| **5** | **Kareem Islam Yaqout Mohamed**   | **Automation & AWS Cloud Deployment Engineer (Ansible & Terraform)**           | Team Member (DEPI DevOps Track) |

> **Note for DEPI Evaluation**: This project was developed as a cohesive 5-member engineering team effort with clearly demarcated roles covering the complete cloud-native lifecycle.

---

## 4. Work Plan

The project was executed through an agile 6-phase engineering roadmap, ensuring seamless progression from monolithic inspection to automated cloud deployment on AWS:

```mermaid
flowchart TD
    classDef phase fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#fff;
    classDef step fill:#0f172a,stroke:#64748b,stroke-width:1px,color:#f8fafc;

    subgraph Phase1 ["Phase 1: Codebase Inspection & Containerization"]
        direction LR
        P1_1["Codebase & Ports Audit"]:::step --> P1_2["Multi-Stage Dockerfiles"]:::step --> P1_3["Docker Compose Stack"]:::step
    end

    subgraph Phase2 ["Phase 2: Kubernetes Orchestration & Storage"]
        direction LR
        P2_1["Deployments & Pod Topology"]:::step --> P2_2["PV/PVC & ConfigMaps/Secrets"]:::step --> P2_3["Ingress & NodePort Services"]:::step
    end

    subgraph Phase3 ["Phase 3: Configuration Management with Ansible"]
        direction LR
        P3_1["Inventory & SSH Config"]:::step --> P3_2["setup-environment.yml Play"]:::step --> P3_3["deploy-k8s.yml Playbook"]:::step
    end

    subgraph Phase4 ["Phase 4: Continuous Integration & Delivery (CI/CD)"]
        direction LR
        P4_1["Declarative Jenkinsfile"]:::step --> P4_2["Docker Hub Registry Publishing"]:::step --> P4_3["Ansible Zero-Downtime Rollout"]:::step
    end

    subgraph Phase5 ["Phase 5: Monitoring & Observability"]
        direction LR
        P5_1["prom-client /metrics Endpoints"]:::step --> P5_2["Prometheus Scrape Config"]:::step --> P5_3["Grafana Dashboards"]:::step
    end

    subgraph Phase6 ["Phase 6: AWS Deployment with Terraform & Review"]
        direction LR
        P6_1["Terraform: VPC, SG, EC2 + K3s, S3"]:::step --> P6_2["Ansible Rollout on AWS Node"]:::step --> P6_3["Reboot Resilience & DEPI Defense"]:::step
    end

    Phase1 ==> Phase2 ==> Phase3 ==> Phase4 ==> Phase5 ==> Phase6
```

### Milestone Delivery Schedule

| Sprint / Phase | Focus Milestone                | Primary Deliverables                                                                                                                                                          |     Duration      |   Status    |
| :------------: | :----------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------: | :---------: |
|  **Phase 1**   | **Containerization**           | Multi-stage Dockerfiles (`client`, `server`, `worker`), `docker-compose.yml`, non-root user hardening                                                                         | Sprint 1 (2 Days) | `COMPLETED` |
|  **Phase 2**   | **Kubernetes Engineering**     | 14 YAML manifests in `k8s/`, 3x pod replicas, NodePort 30080, Ingress routing, 2Gi PVC binding                                                                                | Sprint 2 (2 Days) | `COMPLETED` |
|  **Phase 3**   | **Ansible Automation**         | `inventory.ini`, `setup-environment.yml`, `deploy-k8s.yml` with dynamic image tags                                                                                            | Sprint 3 (1 Day)  | `COMPLETED` |
|  **Phase 4**   | **CI/CD Pipeline**             | 5-stage declarative `Jenkinsfile`, Docker Hub automated push, automated Ansible rollout                                                                                       | Sprint 4 (1 Day)  | `COMPLETED` |
|  **Phase 5**   | **Monitoring & Observability** | `prom-client` `/metrics` endpoints, Prometheus scrape config, Grafana provisioned datasource & dashboards, liveness/readiness health probes                                   | Sprint 5 (1 Day)  | `COMPLETED` |
|  **Phase 6**   | **AWS Deployment & Defense**   | Terraform code (`terraform/`: VPC, subnet, security group, EC2 with Docker + K3s bootstrap, S3 bucket), Ansible rollout on AWS, reboot resilience testing, DEPI documentation | Sprint 6 (2 Days) | `COMPLETED` |

---

## 5. Roles & Responsibilities

### RACI Matrix (5 Team Members)

| Task / Deliverable                                              | Youssef Amr (Team Leader, Frontend & Docker) | Youssef Islam (Backend & QA) | Mohamed Ashraf (CI/CD & K8s) | Hassan Tamer (Database & Monitoring) | Kareem Islam (Ansible & AWS/Terraform) |
| :-------------------------------------------------------------- | :------------------------------------------: | :--------------------------: | :--------------------------: | :----------------------------------: | :------------------------------------: |
| **System Architecture & Cloud Topology Design**                 |                  **A / R**                   |              C               |              C               |                  C                   |                   C                    |
| **Dockerfile Engineering & Multi-Stage Optimization**           |                  **A / R**                   |              C               |              C               |                  I                   |                   I                    |
| **Docker Compose Multi-Container Orchestration**                |                  **A / R**                   |              C               |              I               |                  C                   |                   I                    |
| **React SPA Dashboard, Multi-Language & Themes**                |                  **A / R**                   |              I               |              I               |                  I                   |                   C                    |
| **Backend REST API (`inventory-service`)**                      |                    **A**                     |            **R**             |              I               |                  C                   |                   C                    |
| **Event-Driven Alert Poller & Webhook Worker**                  |                    **A**                     |            **R**             |              I               |                  C                   |                   C                    |
| **Health Probes, Load Testing & QA Verification**               |                    **A**                     |            **R**             |              C               |                  I                   |                   C                    |
| **Kubernetes Manifests (Deployments & Replicas)**               |                    **A**                     |              C               |            **R**             |                  C                   |                   I                    |
| **Cluster Networking (ClusterIP, NodePort, Ingress)**           |                    **A**                     |              C               |            **R**             |                  C                   |                   I                    |
| **Configuration & Secrets (ConfigMap & Secret YAML)**           |                    **A**                     |              C               |            **R**             |                  C                   |                   I                    |
| **Jenkins Declarative CI/CD Pipeline (`Jenkinsfile`)**          |                    **A**                     |              I               |            **R**             |                  I                   |                   C                    |
| **PostgreSQL Schema, Connection Pooling & Constraints**         |                    **A**                     |              C               |              I               |                **R**                 |                   I                    |
| **Persistent Storage (HostPath PV & 2Gi PVC)**                  |                    **A**                     |              I               |              C               |                **R**                 |                   I                    |
| **Prometheus Setup & Scrape Configuration**                     |                    **A**                     |              C               |              C               |                **R**                 |                   I                    |
| **Grafana Datasource & Dashboards**                             |                    **A**                     |              C               |              I               |                **R**                 |                   I                    |
| **Ansible Playbooks (`setup-environment` & `deploy-k8s`)**      |                    **A**                     |              I               |              C               |                  I                   |                 **R**                  |
| **Terraform Infrastructure (VPC, SG, EC2 + K3s bootstrap, S3)** |                    **A**                     |              I               |              C               |                  C                   |                 **R**                  |
| **Deployment on AWS (Terraform + Ansible + K8s)**               |                    **A**                     |              C               |              C               |                  C                   |                 **R**                  |
| **DEPI Documentation, Diagrams & Defense Presentation**         |                  **A / R**                   |              C               |              C               |                  C                   |                   C                    |

_(Legend: **R** = Responsible [does the work], **A** = Accountable [approves / owns outcome], **C** = Consulted [provides input], **I** = Informed [kept updated])_

---

### Detailed Domain Responsibilities

1. **Youssef Amr Abdelmoneim — DevOps Team Leader, Frontend Engineer & Docker Containerization Specialist**:
   - Overall technical leadership, task coordination, and team delivery governance.
   - **Frontend**: Builds and refines the React 18 SPA with Vite, Tailwind CSS, dark/light themes, and Arabic RTL support, and configures the Nginx reverse proxy inside the client container (`/api/inventory/` and `/api/alerts/`).
   - **Docker**: Authors the multi-stage Dockerfiles (`client`, `server`, `worker`) and the `docker-compose.yml` stacks, including non-root hardening and image size optimization.
   - Owns project documentation, architecture diagrams, and the final defense presentation.

2. **Youssef Islam Farid Ramadan — Backend Services & QA Engineer**:
   - **Backend Services**: Maintains the `inventory-service` Node.js REST API (`/items`, `/reports`, `/health`, `/metrics`) and implements the background `alert-service` poller for low-stock threshold detection, alert auto-resolution, and webhook dispatch.
   - **QA & Testing**: Implements HTTP liveness/readiness health probes, runs load testing, and builds the verification tooling (`scripts/demo-status.sh`) to validate the full stack.
   - Exposes the Prometheus metrics endpoints (`prom-client`) inside both services so they can be scraped.

3. **Mohamed Ashraf Farouk Kharoub — CI/CD Pipeline & Kubernetes Engineer**:
   - **Kubernetes**: Authors the declarative manifests in `k8s/` (`client-deployment`, `server-deployment`, `worker-deployment`, `postgres-deployment`), establishes internal ClusterIP services, the NodePort (`30080`), and NGINX Ingress rules, and manages the `ConfigMap` and `Secret` resources.
   - **CI/CD**: Architects the declarative 5-stage `Jenkinsfile` (build, test, push, deploy) with GitHub webhook integration.
   - Configures Jenkins credentials (`docker`) and Docker Hub (`mohadevv`) publishing, and ensures cluster stability and reboot resilience.

4. **Hassan Tamer Hassan Mohamed — Database & Monitoring Specialist (Prometheus & Grafana)**:
   - **Database**: Manages the PostgreSQL 16 database: schema design, connection pooling (`pg`), SKU uniqueness, and check constraints (`quantity >= 0`), and configures persistent storage (`database-persistent-volume` and `database-persistent-volume-claim`) to guarantee data durability across pod restarts and host reboots.
   - **Monitoring**: Deploys and configures Prometheus (scrape targets, retention) and Grafana (auto-provisioned datasource and dashboards for availability, CPU / memory usage, and Node.js runtime health), in both Docker Compose and Kubernetes (`k8s/monitoring/`).

5. **Kareem Islam Yaqout Mohamed — Automation & AWS Cloud Deployment Engineer (Ansible & Terraform)**:
   - **Automation**: Develops and maintains the Ansible playbooks (`setup-environment.yml` and `deploy-k8s.yml`) and the `inventory.ini` host configuration.
   - **AWS Deployment**: Writes the Terraform code (`terraform/`) that provisions the VPC, public subnet, internet gateway, security group, Ubuntu EC2 server (bootstrapped with Docker and K3s), and the S3 backup bucket, then deploys the full application and monitoring stack onto AWS with Ansible.

---

## 6. KPIs (Key Performance Indicators)

The success and operational maturity of this project are evaluated against industry-standard **DORA Metrics (DevOps Research and Assessment)** and cloud infrastructure benchmarks:

| KPI Metric Category                | Target Objective               |            Achieved Result             | Verification Method                                         |
| :--------------------------------- | :----------------------------- | :------------------------------------: | :---------------------------------------------------------- |
| **Deployment Frequency (DF)**      | On-demand upon git push        |         **Daily / On-demand**          | Automated Jenkins pipeline triggered by SCM commit          |
| **Lead Time for Changes (LTTC)**   | < 10 minutes                   |            **2 min 45 sec**            | Jenkins build, test, push, and K8s rollout duration         |
| **Mean Time to Recovery (MTTR)**   | < 1 minute                     |            **< 15 seconds**            | Kubernetes automated pod restart on health check failure    |
| **Change Failure Rate (CFR)**      | < 5%                           |                 **0%**                 | Zero failed rollouts post-Ansible validation                |
| **Application High Availability**  | 99.9% uptime                   |            **100% Uptime**             | 3x pod replicas with rolling zero-downtime updates          |
| **Database Data Durability**       | Zero data loss across reboots  |           **100% Retention**           | Verified with persistent items retained across host reboot  |
| **Container Image Footprint**      | Optimized lightweight images   | **Frontend: 46MB <br> Backend: 142MB** | Multi-stage Alpine Linux base builds                        |
| **Cluster Pod Readiness**          | 100% healthy pods              |       **8/8 Core Pods Running**        | `kubectl get pods -l app=smart-inventory`                   |
| **Observability Coverage**         | All backend services monitored |        **2/2 Services Scraped**        | Prometheus **Status → Targets** page shows all targets `UP` |
| **Infrastructure Reproducibility** | Fully automated provisioning   |         **100% Code-Defined**          | `terraform plan` / `terraform apply` on a clean AWS account |

---

## 7. Instructor

### Academic & Technical Supervision

- **Initiative**: Digital Egypt Pioneers Initiative (DEPI)
- **Authorized Partner**: National Telecommunication Institute (NTI)
- **Program**: Cloud Native Computing & DevOps Track
- **Supervising Instructor**: **[Eng. / Dr. Track Instructor Name]**
- **Institution**: Ministry of Communications and Information Technology (MCIT), Egypt

> **Acknowledgement**:  
> We express our sincere gratitude to our instructor and the DEPI / NTI academic and technical leadership for their expert guidance on Kubernetes production best practices, microservices design patterns, enterprise CI/CD automation principles, and cloud infrastructure as code.

---

## 8. Project Files

Below is the complete project directory structure with technical descriptions of every file and folder:

```text
smart-inventory/
├── alert-service/                      # Microservice: Background Alert Engine
│   ├── Dockerfile                      # Production multi-stage Alpine Dockerfile
│   ├── Dockerfile.dev                  # Development Dockerfile with hot-reloading
│   ├── package.json                    # Node.js dependencies (express, axios, pg, prom-client)
│   ├── package-lock.json               # Locked dependency tree
│   └── src/
│       └── index.js                    # Worker logic: polls low-stock items, creates/resolves alerts
│
├── ansible/                            # Infrastructure & Deployment Automation
│   ├── ansible.cfg                     # Ansible CLI configuration & role path definitions
│   ├── inventory.ini                   # Target host inventory (local & remote / AWS EC2 node support)
│   └── playbooks/
│       ├── deploy-k8s.yml              # Idempotent K8s manifests applicator & rolling restart
│       └── setup-environment.yml       # Provisions Docker, Kubectl, Python K8s, and Nginx Ingress
│
├── frontend/                           # Microservice: React Client Application
│   ├── Dockerfile                      # Multi-stage Dockerfile (Vite build + Nginx Alpine runtime)
│   ├── Dockerfile.dev                  # Development Dockerfile running Vite dev server
│   ├── index.html                      # HTML5 entrypoint with theme pre-loader
│   ├── nginx/
│   │   └── default.conf                # Nginx reverse proxy routing /api/* to backend services
│   ├── package.json                    # React 18, Lucide icons, Vite dependencies
│   ├── vite.config.js                  # Vite bundler configuration & local dev proxy
│   └── src/
│       ├── api.js                      # REST API client & Axios helper methods
│       ├── App.jsx                     # Root application component & routing layout
│       ├── components/                 # UI components (ItemTable, AdjustModal, AlertsDrawer, etc.)
│       ├── i18n.jsx                    # English & Arabic translation dictionaries (RTL support)
│       ├── main.jsx                    # React DOM entrypoint
│       ├── styles.css                  # Custom styling & dark/light mode CSS variables
│       └── theme.jsx                   # Theme context provider (Dark / Light / System)
│
├── inventory-service/                  # Microservice: Core Inventory REST API
│   ├── Dockerfile                      # Production lightweight Node.js Alpine Dockerfile
│   ├── Dockerfile.dev                  # Development Dockerfile with file-watch reload
│   ├── package.json                    # Express, pg (PostgreSQL client), prom-client
│   └── src/
│       ├── db.js                       # PostgreSQL connection pooling & schema initialization
│       └── index.js                    # REST endpoints (/items, /reports, /health, /metrics)
│
├── k8s/                                # Kubernetes Production Manifests
│   ├── client-cluster-ip-service.yaml  # ClusterIP service exposing frontend internally on port 80
│   ├── client-deployment.yaml          # Frontend deployment (3 replicas, resource limits, probes)
│   ├── client-nodeport-service.yaml    # NodePort service exposing frontend on port 30080
│   ├── configmap.yaml                  # Application ConfigMap (DB_HOST, DB_NAME, INVENTORY_URL)
│   ├── database-persistent-volume.yaml # Static 2Gi HostPath PersistentVolume for PostgreSQL
│   ├── database-persistent-volume-claim.yaml # PVC binding 2Gi storage for PostgreSQL database
│   ├── ingress-service.yaml            # Ingress resource (ingressClassName: nginx) routing / and /api
│   ├── postgres-cluster-ip-service.yaml# ClusterIP service exposing PostgreSQL on port 5432
│   ├── postgres-deployment.yaml        # PostgreSQL deployment (1 replica, volume mount, health probes)
│   ├── secret.yaml                     # Credentials (POSTGRES_USER, POSTGRES_PASSWORD)
│   ├── server-cluster-ip-service.yaml  # ClusterIP service exposing inventory API on port 3000
│   ├── server-deployment.yaml          # Backend deployment (3 replicas, env vars, probes)
│   ├── worker-cluster-ip-service.yaml  # ClusterIP service exposing alert service on port 3001
│   ├── worker-deployment.yaml          # Worker deployment (1 replica, low-stock poller)
│   └── monitoring/                     # Observability manifests (Prometheus & Grafana)
│       ├── prometheus-configmap.yaml   # prometheus.yml scrape config (inventory & alert services)
│       ├── prometheus-deployment.yaml  # Prometheus deployment (1 replica)
│       ├── prometheus-service.yaml     # NodePort service exposing Prometheus on port 30090
│       ├── grafana-deployment.yaml     # Grafana deployment with provisioned datasource & dashboards
│       └── grafana-service.yaml        # NodePort service exposing Grafana on port 30300
│
├── monitoring/                         # Observability configuration (Docker Compose)
│   ├── prometheus/
│   │   └── prometheus.yml              # Scrape jobs: inventory-service:3000 & alert-service:3001
│   └── grafana/
│       └── provisioning/
│           ├── datasources/
│           │   └── prometheus.yml      # Auto-provisioned Prometheus datasource
│           └── dashboards/
│               ├── dashboards.yml      # Dashboard provider definition
│               └── smart-inventory.json# Service health, CPU / memory & Node.js runtime dashboard
│
├── terraform/                          # AWS Infrastructure as Code
│   ├── provider.tf                     # Terraform >= 1.5.0 and AWS provider ~> 5.0 (region from variable)
│   ├── variables.tf                    # aws_region, project_name, instance_type, vpc_cidr, public_subnet_cidr
│   ├── vpc.tf                          # VPC, public subnet, internet gateway, route table, security group
│   ├── ec2.tf                          # Ubuntu 24.04 AMI lookup, SSH key pair, EC2 instance + Docker/K3s user_data
│   ├── s3.tf                           # Private S3 backup bucket with public access block
│   ├── outputs.tf                      # vpc_id, ec2_public_ip, ssh_command, s3_bucket_name
│   └── .gitignore                      # Keeps state, .terraform/, *.tfvars and *.pem out of git
│
├── scripts/
│   └── demo-status.sh                  # Live presentation dashboard script for terminal status
│
├── DEVOPS_ARCHITECTURE.md              # Detailed architecture specifications, Mermaid diagrams & runbook
├── docker-compose.yml                  # Production multi-container Docker Compose file (incl. Prometheus & Grafana)
├── docker-compose.dev.yml              # Local development multi-container Docker Compose file
├── .env                                # Local environment file (port mapping, DB & Grafana credentials)
├── .env.example                        # Template environment variables file
├── Jenkinsfile                         # Declarative 5-stage Jenkins CI/CD pipeline definition
├── PRESENTATION.md                     # Code-block based presentation guide for instructor defense
├── README.md                           # Master project documentation (DEPI compliant)
└── SMART_INVENTORY_DEVOPS_DOCUMENTATION.pdf # Full formal documentation report in PDF format
```

---

## 9. Quick Start & Live Verification Guide

### Option A: Run via Docker Compose (Local Development)

```bash
# 1. Clone the repository
git clone https://github.com/Moha-sys/smart-inventory.git
cd smart-inventory

# 2. Launch the full multi-container stack in background
docker compose up -d --build

# 3. Verify running containers
docker compose ps

# 4. Access the application:
# Frontend UI: http://localhost:8081
# Inventory API: http://localhost:3000/items
# Alert API: http://localhost:3001/alerts
# Prometheus: http://localhost:9090
# Grafana: http://localhost:3002
```

---

### Option B: Deploy to Kubernetes via Ansible

```bash
# 1. Ensure your Kubernetes cluster is active
kubectl get nodes

# 2. Run Ansible playbook to deploy all manifests and rolling-update pods
ansible-playbook -i ansible/inventory.ini ansible/playbooks/deploy-k8s.yml

# 3. Check Kubernetes pods and services
kubectl get pods,svc,pvc -l app=smart-inventory -o wide

# 4. Access via Kubernetes NodePort:
# Frontend UI: http://localhost:30080
```

---

### Option C: Execute the Live Demo Dashboard

Run the built-in demo status script to inspect the complete health of all containers, Kubernetes pods, and Jenkins builds:

```bash
./scripts/demo-status.sh
```

**Sample Output**:

```text
==============================================================================
        SMART INVENTORY MANAGEMENT SYSTEM - LIVE DEMO DASHBOARD
==============================================================================

[1/4] DOCKER COMPOSE RUNNING CONTAINERS
NAME                                  SERVICE             STATUS         PORTS
smart-inventory-alert-service-1       alert-service       Up (healthy)   0.0.0.0:3001->3001/tcp
smart-inventory-frontend-1            frontend            Up (healthy)   0.0.0.0:8081->80/tcp
smart-inventory-inventory-service-1   inventory-service   Up (healthy)   0.0.0.0:3000->3000/tcp
smart-inventory-postgres-1            postgres            Up (healthy)   5432/tcp

[2/4] KUBERNETES CLUSTER HEALTH (Pods & Persistent Storage)
NAME                                       READY   STATUS    RESTARTS   AGE   IP
pod/client-deployment-5f589bf95c-25knn     1/1     Running   3          21h   192.168.219.79
pod/client-deployment-5f589bf95c-c2btt     1/1     Running   3          21h   192.168.219.65
pod/client-deployment-5f589bf95c-m9h5c     1/1     Running   2          21h   192.168.219.112
pod/postgres-deployment-7d4b7ff494-qqqbc   1/1     Running   2          21h   192.168.219.69
pod/server-deployment-676f4d5bcc-fb6kq     1/1     Running   2          21h   192.168.219.66
pod/server-deployment-676f4d5bcc-glsq9     1/1     Running   2          21h   192.168.219.70
pod/server-deployment-676f4d5bcc-ngjj4     1/1     Running   2          21h   192.168.219.67
pod/worker-deployment-7d89944c8d-gf4mg     1/1     Running   2          21h   192.168.219.68

NAME                                                     STATUS   VOLUME                       CAPACITY
persistentvolumeclaim/database-persistent-volume-claim   Bound    database-persistent-volume   2Gi

[3/4] JENKINS CI/CD STATUS (Latest Build)
   Pipeline Job : smart-inventory
   Latest Build : #3
   Job URL      : http://localhost:8080/job/smart-inventory/3/

[4/4] LIVE HTTP ENDPOINT PROBES
   - Frontend (Client) Port 8081       : 200
   - Backend API (Server) Port 3000     : 200
   - Alert Worker Port 3001             : 200
   - K8s Client NodePort 30080          : 200

✔ All microservices, Kubernetes pods, and CI/CD pipelines are OPERATIONAL!
==============================================================================
```

---

### Option D: Continuous Integration & Delivery via Jenkins

```mermaid
flowchart LR
    Dev(["👨‍💻 Developer"]):::dev
    Git["GitHub Repo<br/>(Moha-sys/smart-inventory)"]:::git
    Jenkins["Jenkins Controller<br/>(Pipeline: smart-inventory)"]:::jenkins
    DockerBuild["Docker Multi-Stage Build<br/>(Tags: #${BUILD_NUMBER} & :latest)"]:::docker
    DockerHub["Docker Hub Registry<br/>(mohadevv/smart-inventory-*)"]:::hub
    Ansible["Ansible Automation<br/>(playbooks/deploy-k8s.yml)"]:::ansible
    K8s["Kubernetes Cluster<br/>(Zero-Downtime Rolling Update)"]:::k8s

    classDef dev fill:#4b5563,stroke:#fff,color:#fff;
    classDef git fill:#f05032,stroke:#fff,color:#fff;
    classDef jenkins fill:#d24939,stroke:#fff,color:#fff;
    classDef docker fill:#2496ed,stroke:#fff,color:#fff;
    classDef hub fill:#0db7ed,stroke:#fff,color:#fff;
    classDef ansible fill:#ee0000,stroke:#fff,color:#fff;
    classDef k8s fill:#326ce5,stroke:#fff,color:#fff;

    Dev -- "git push origin main" --> Git
    Git -- "Webhook / Polling" --> Jenkins
    Jenkins --> DockerBuild
    DockerBuild --> DockerHub
    DockerHub --> Ansible
    Ansible --> K8s
```

Whenever code changes are committed and pushed to GitHub:

1. Jenkins detects the commit via SCM polling or webhook.
2. The pipeline automatically builds fresh Docker images for `client`, `server`, and `worker`.
3. Newly tagged images are securely published to Docker Hub (`mohadevv/smart-inventory-*`).
4. Ansible is executed directly by Jenkins to update the Kubernetes cluster.
5. Kubernetes executes a rolling update with zero downtime, verifying all pods are healthy.

---

### Option E: Deploy to AWS via Terraform & Ansible

```bash
# 1. Configure AWS credentials (IAM user with EC2 / VPC / S3 permissions)
aws configure

# 2. Create the SSH key that terraform/ec2.tf uploads to AWS
ssh-keygen -t ed25519 -f ~/.ssh/smart-inventory-key -N ""

# 3. Provision the AWS infrastructure (VPC, subnet, security group, EC2 + K3s, S3 bucket)
cd terraform
terraform init
terraform plan
terraform apply            # type "yes" to confirm

# 4. Read the outputs
terraform output ec2_public_ip
terraform output -raw ssh_command

# 5. SSH into the new server and wait ~3 minutes for the Docker + K3s bootstrap to finish
ssh -i ~/.ssh/smart-inventory-key ubuntu@<EC2_PUBLIC_IP>
sudo k3s kubectl get nodes          # the node should report Ready

# 6. On the EC2 server: clone the repo and run Ansible locally
#    (deploy-k8s.yml applies the manifests from the k8s/ folder of the machine it runs on)
sudo apt-get install -y ansible git
git clone https://github.com/Moha-sys/smart-inventory.git smart-inventory
cd smart-inventory
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
ansible-playbook -i ansible/inventory.ini ansible/playbooks/setup-environment.yml
ansible-playbook -i ansible/inventory.ini ansible/playbooks/deploy-k8s.yml
kubectl apply -f k8s/monitoring/

# 7. Access the application on AWS:
# Frontend UI: http://<EC2_PUBLIC_IP>:30080   (or http://<EC2_PUBLIC_IP>/ through the Ingress)
# Prometheus:  http://<EC2_PUBLIC_IP>:30090
# Grafana:     http://<EC2_PUBLIC_IP>:30300

# 8. Tear everything down when finished (avoids unnecessary AWS charges)
cd terraform && terraform destroy
```

> The complete Terraform reference (variables, security group, bootstrap script, outputs, and hardening notes) is in [Section 10](#10-terraform--aws-infrastructure).

---

### Option F: Monitor with Prometheus & Grafana

```bash
# Docker Compose
# Prometheus: http://localhost:9090   (Status -> Targets: all targets should be UP)
# Grafana:    http://localhost:3002   (credentials are defined in .env)

# Kubernetes / AWS
kubectl apply -f k8s/monitoring/
kubectl get pods,svc -l app=monitoring

# Prometheus: http://<NODE_IP>:30090
# Grafana:    http://<NODE_IP>:30300
```

Handy PromQL queries to try in Prometheus or Grafana **Explore**:

```text
up{job=~"inventory-service|alert-service"}     # 1 = service is up, 0 = down
process_resident_memory_bytes                  # memory used by each service
rate(process_cpu_seconds_total[1m])            # CPU usage per service
```

---

## 10. Terraform & AWS Infrastructure

The `terraform/` directory holds the Infrastructure as Code that creates the AWS environment for Smart Inventory. One `terraform apply` builds a private network, an Ubuntu server with Docker and a single-node Kubernetes (K3s) cluster, and a private S3 bucket.

### 10.1 Architecture

```mermaid
flowchart TD
    classDef aws fill:#ff9900,stroke:#fff,color:#000;
    classDef net fill:#1e3a8a,stroke:#60a5fa,color:#fff;
    classDef app fill:#059669,stroke:#34d399,color:#fff;
    classDef tf fill:#844fba,stroke:#fff,color:#fff;

    Eng(["👨‍💻 DevOps Engineer"]) -->|"terraform apply"| TF["Terraform (AWS provider ~> 5.0)"]:::tf
    User(["🌐 Users"]) -->|"80, 443, 8080, 30000-32767"| IGW

    subgraph VPC ["VPC smart-inventory-vpc (10.0.0.0/16)"]
        IGW[Internet Gateway]:::net --> RT["Public Route Table<br/>0.0.0.0/0 -> IGW"]:::net
        subgraph Subnet ["Public Subnet 10.0.1.0/24 (us-east-1a)"]
            SG{{"Security Group<br/>smart-inventory-sg"}}:::net
            EC2["EC2 Ubuntu 24.04 (t3.small, 20 GB gp3)<br/>Docker + K3s + PostgreSQL hostPath folder"]:::app
        end
        RT --> SG --> EC2
    end

    TF --> VPC
    TF --> S3[("S3 Bucket<br/>smart-inventory-backups-ACCOUNT_ID")]:::aws
    EC2 -->|"Ansible: setup-environment + deploy-k8s"| Pods["Smart Inventory Pods<br/>(client x3, server x3, worker, postgres, monitoring)"]:::app
```

### 10.2 File Map

| File           | Contents                                                                                                         |
| :------------- | :--------------------------------------------------------------------------------------------------------------- |
| `provider.tf`  | Terraform `>= 1.5.0`, AWS provider `~> 5.0`, region taken from `var.aws_region`                                  |
| `variables.tf` | Input variables (see 10.3)                                                                                       |
| `vpc.tf`       | `aws_vpc`, `aws_subnet`, `aws_internet_gateway`, `aws_route_table` + association, `aws_security_group`           |
| `ec2.tf`       | `aws_ami` data source (latest Canonical Ubuntu 24.04), `aws_key_pair`, `aws_instance` with bootstrap `user_data` |
| `s3.tf`        | `aws_s3_bucket` and `aws_s3_bucket_public_access_block`                                                          |
| `outputs.tf`   | `vpc_id`, `ec2_public_ip`, `ssh_command`, `s3_bucket_name`                                                       |
| `.gitignore`   | `.terraform/`, `*.tfstate`, `*.tfstate.*`, `*.tfvars`, `*.pem`                                                   |

### 10.3 Input Variables

| Variable             | Default           | Description                               |
| :------------------- | :---------------- | :---------------------------------------- |
| `aws_region`         | `us-east-1`       | AWS region for every resource             |
| `project_name`       | `smart-inventory` | Prefix used to name and tag all resources |
| `instance_type`      | `t3.small`        | EC2 instance size                         |
| `vpc_cidr`           | `10.0.0.0/16`     | Address range of the custom VPC           |
| `public_subnet_cidr` | `10.0.1.0/24`     | Address range of the public subnet        |

Override a value on the command line, for example `terraform apply -var="instance_type=t3.medium"`.

### 10.4 Security Group Rules

| Direction |    Port(s)    |   Source    | Purpose                                                                |
| :-------: | :-----------: | :---------: | :--------------------------------------------------------------------- |
|  Inbound  |     `22`      | `0.0.0.0/0` | SSH                                                                    |
|  Inbound  |     `80`      | `0.0.0.0/0` | HTTP (NGINX Ingress)                                                   |
|  Inbound  |     `443`     | `0.0.0.0/0` | HTTPS                                                                  |
|  Inbound  |    `8080`     | `0.0.0.0/0` | Docker Compose / web access                                            |
|  Inbound  | `30000-32767` | `0.0.0.0/0` | Kubernetes NodePorts (UI `30080`, Prometheus `30090`, Grafana `30300`) |
| Outbound  |      all      | `0.0.0.0/0` | Docker Hub pulls, apt, K3s download                                    |

### 10.5 EC2 Bootstrap (`user_data`)

The first time the instance boots, a script runs automatically and:

1. Updates `apt` and installs Docker through `get.docker.com`, then adds the `ubuntu` user to the `docker` group.
2. Installs **K3s** with Traefik disabled (`--disable=traefik --write-kubeconfig-mode 644`) so the project's NGINX Ingress controller can be used instead.
3. Creates `/home/moha/data/smart-inventory-postgres` (mode `777`), the `hostPath` that `k8s/database-persistent-volume.yaml` expects for PostgreSQL data.

Allow about 2 to 3 minutes after `terraform apply` before connecting.

### 10.6 Outputs

| Output           | Description                                                           |
| :--------------- | :-------------------------------------------------------------------- |
| `vpc_id`         | ID of the custom VPC                                                  |
| `ec2_public_ip`  | Public IP of the EC2 server (used for SSH and for the app URLs)       |
| `ssh_command`    | Ready-to-run command: `ssh -i ~/.ssh/smart-inventory-key ubuntu@<ip>` |
| `s3_bucket_name` | Name of the S3 backup bucket                                          |

### 10.7 Workflow

```bash
cd terraform
terraform init       # download the AWS provider
terraform fmt        # optional: format the code
terraform validate   # optional: check the syntax
terraform plan       # preview the resources to be created
terraform apply      # create them
terraform output     # show the outputs
terraform destroy    # remove everything when finished
```

Prerequisites: Terraform `>= 1.5.0`, AWS credentials configured locally (`aws configure`), and the SSH key `~/.ssh/smart-inventory-key(.pub)`. The deployment steps on the server are in [Option E](#option-e-deploy-to-aws-via-terraform--ansible).

### 10.8 Notes & Hardening Ideas

- **SSH is open to the internet.** Restrict the port `22` rule to your own IP for anything beyond a demo.
- **The public IP is not fixed.** It changes if the instance is stopped and started again. Add an `aws_eip` resource if a stable address is required.
- **Terraform state is local.** `terraform.tfstate` stays on the machine that ran `apply` (and is git-ignored). Use an S3 backend with locking for team use.
- **The S3 bucket is not yet used by the application.** It is provisioned for inventory reports and database backups. `force_destroy = true` means `terraform destroy` also deletes its contents.
- **PostgreSQL data lives on the instance's root volume** (hostPath). It survives pod restarts and reboots, but not termination of the instance.
- **Never commit secrets.** `*.tfvars`, `*.tfstate` and `*.pem` files are excluded by `terraform/.gitignore`.
