# Terraform: AWS Infrastructure for Smart Inventory

This folder provisions the AWS infrastructure that hosts the Smart Inventory platform: a private network, one Ubuntu server with Docker and a single-node Kubernetes (K3s) cluster, and an S3 bucket for backups.

## What gets created

```mermaid
flowchart TD
    classDef aws fill:#ff9900,stroke:#fff,color:#000;
    classDef net fill:#1e3a8a,stroke:#60a5fa,color:#fff;
    classDef app fill:#059669,stroke:#34d399,color:#fff;

    User([Users / Team]) -->|"80, 443, 8080, 30000-32767, 22"| SG
    subgraph VPC ["VPC 10.0.0.0/16 (smart-inventory-vpc)"]
        IGW[Internet Gateway]:::net
        RT[Public Route Table 0.0.0.0/0]:::net
        subgraph Subnet ["Public Subnet 10.0.1.0/24 (us-east-1a)"]
            SG{{Security Group}}:::net
            EC2["EC2 Ubuntu 24.04 (t3.small, 20 GB gp3)<br/>Docker + K3s"]:::app
        end
    end
    S3[(S3 Bucket: backups<br/>public access blocked)]:::aws
    User --> IGW --> RT --> SG --> EC2
```

| File | Resources |
| :--- | :--- |
| `provider.tf` | Terraform `>= 1.5.0`, AWS provider `~> 5.0`, region from `var.aws_region` |
| `variables.tf` | Region, project name, instance type, VPC and subnet CIDR blocks |
| `vpc.tf` | VPC, public subnet, internet gateway, route table + association, security group |
| `ec2.tf` | Latest official Ubuntu 24.04 AMI lookup, SSH key pair, EC2 instance with bootstrap script |
| `s3.tf` | S3 bucket `smart-inventory-backups-<account-id>` with all public access blocked |
| `outputs.tf` | `vpc_id`, `ec2_public_ip`, `ssh_command`, `s3_bucket_name` |

### Variables

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `aws_region` | `us-east-1` | Region for every resource |
| `project_name` | `smart-inventory` | Prefix for resource names and tags |
| `instance_type` | `t3.small` | EC2 size |
| `vpc_cidr` | `10.0.0.0/16` | VPC address range |
| `public_subnet_cidr` | `10.0.1.0/24` | Public subnet address range |

### Security group (inbound)

| Port | Purpose |
| :--- | :--- |
| 22 | SSH |
| 80 / 443 | HTTP / HTTPS (NGINX Ingress) |
| 8080 | Docker Compose / web access |
| 30000-32767 | Kubernetes NodePorts (UI `30080`, Prometheus `30090`, Grafana `30300`) |

All outbound traffic is allowed (image pulls, apt, Docker Hub).

### EC2 bootstrap (`user_data`)

On first boot the instance runs a script that:

1. Updates apt and installs Docker (`get.docker.com`), adding `ubuntu` to the `docker` group.
2. Installs K3s with Traefik disabled (`--disable=traefik --write-kubeconfig-mode 644`), so the project's NGINX Ingress can be used instead.
3. Creates `/home/moha/data/smart-inventory-postgres` with mode `777`, the `hostPath` used by `k8s/database-persistent-volume.yaml`.

## Prerequisites

- Terraform `>= 1.5.0`
- An AWS account and credentials configured locally (`aws configure`, or `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`)
- An SSH key pair at `~/.ssh/smart-inventory-key` (`ec2.tf` uploads `~/.ssh/smart-inventory-key.pub`):

```bash
ssh-keygen -t ed25519 -f ~/.ssh/smart-inventory-key -N ""
```

## Provision the infrastructure

```bash
cd terraform
terraform init        # download the AWS provider
terraform plan        # preview the resources
terraform apply       # create them (type "yes")
```

Useful outputs after `apply`:

```bash
terraform output ec2_public_ip
terraform output -raw ssh_command
terraform output s3_bucket_name
```

Wait 2-3 minutes for the bootstrap script, then check the server:

```bash
ssh -i ~/.ssh/smart-inventory-key ubuntu@<ec2_public_ip>
docker --version
sudo k3s kubectl get nodes        # node should be Ready
```

## Deploy the application on the server

### Option 1: Docker Compose (fastest)

```bash
git clone https://github.com/Moha-sys/smart-inventory.git
cd smart-inventory
docker compose up -d --build
# UI: http://<ec2_public_ip>:<FRONTEND_PORT>  (8080 is open in the security group)
```

`FRONTEND_PORT` comes from `.env` (`8081` in the committed `.env`, `8080` in `.env.example`). Use `8080`, or add the port to the security group.

### Option 2: Kubernetes with Ansible (matches the CI/CD design)

`ansible/playbooks/deploy-k8s.yml` runs `kubectl apply -f` against the `k8s/` folder **on the target host**, so the repository must exist on the server. Run Ansible on the EC2 instance itself using the default `localhost` inventory:

```bash
# on the EC2 instance
sudo apt-get install -y ansible git
git clone https://github.com/Moha-sys/smart-inventory.git
cd smart-inventory
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml

ansible-playbook -i ansible/inventory.ini ansible/playbooks/setup-environment.yml
ansible-playbook -i ansible/inventory.ini ansible/playbooks/deploy-k8s.yml \
  --extra-vars "image_tag=latest dockerhub_username=mohadevv"

# optional: monitoring stack
kubectl apply -f prometheus/k8s/
```

Access:

| Service | URL |
| :--- | :--- |
| Web UI (NodePort) | `http://<ec2_public_ip>:30080` |
| Web UI (Ingress) | `http://<ec2_public_ip>/` |
| Prometheus | `http://<ec2_public_ip>:30090` |
| Grafana | `http://<ec2_public_ip>:30300` |

## Tear down

```bash
terraform destroy     # removes every resource, including the S3 bucket and its contents
```

## Notes and hardening ideas

- **SSH is open to `0.0.0.0/0`.** Restrict `cidr_blocks` for port 22 to your own IP for anything beyond a demo.
- **The public IP changes** if the instance is stopped and started. Add an `aws_eip` resource if a stable address is needed.
- **Terraform state is local** (`terraform.tfstate`, git-ignored). Use an S3 backend with locking for team use.
- **The S3 bucket is not yet used by the application.** It is provisioned for inventory reports and database backups. `force_destroy = true` means `terraform destroy` deletes its contents.
- **PostgreSQL data lives on the instance's root volume** (hostPath). It survives pod restarts and reboots but not instance termination.
- Never commit `*.tfvars`, `*.tfstate` or `*.pem` files (already in `terraform/.gitignore`).
