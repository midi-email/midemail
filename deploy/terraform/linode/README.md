# Terraform Linode

This stack provisions baseline Linode infrastructure for midemail:

- VPC
- LKE Kubernetes cluster
- Redis VM (for queue backend)

It intentionally does not provision PostgreSQL so you can use either:
- Linode Managed Database for PostgreSQL, or
- your existing PostgreSQL endpoint.

## Usage

1. Copy example vars:

`cp deploy/terraform/linode/terraform.tfvars.example deploy/terraform/linode/terraform.tfvars`

2. Edit `terraform.tfvars` with your token/passwords.

3. Initialize and apply:

`cd deploy/terraform/linode`

`terraform init`

`terraform apply`

4. Get kubeconfig:

`terraform output -raw lke_kubeconfig > kubeconfig.yaml`

`export KUBECONFIG=$PWD/kubeconfig.yaml`

5. Deploy Kubernetes manifests:

`kubectl apply -f ../../../deploy/k8s/namespace.yaml`

`kubectl apply -f ../../../deploy/k8s/configmap.yaml`

`kubectl apply -f ../../../deploy/k8s/secret.example.yaml`

`kubectl apply -f ../../../deploy/k8s/migrate-job.yaml`

`kubectl apply -f ../../../deploy/k8s/deployments.yaml`

`kubectl apply -f ../../../deploy/k8s/services.yaml`

## Outputs

- `lke_cluster_id`
- `lke_api_endpoints`
- `lke_kubeconfig`
- `redis_private_ip`
- `redis_url`
