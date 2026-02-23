# Kubernetes Deploy

These manifests deploy all midemail services using one container image with `MIDEMAIL_SERVICE`.

## Files

- `namespace.yaml`
- `configmap.yaml`
- `secret.example.yaml`
- `migrate-job.yaml`
- `deployments.yaml`
- `services.yaml`

## Deploy order

1. Create namespace:

`kubectl apply -f deploy/k8s/namespace.yaml`

2. Create config + secrets:

`kubectl apply -f deploy/k8s/configmap.yaml`

Copy `secret.example.yaml` to your own secret file and apply it:

`kubectl apply -f deploy/k8s/secret.example.yaml`

3. Run migrations:

`kubectl apply -f deploy/k8s/migrate-job.yaml`

4. Deploy workloads:

`kubectl apply -f deploy/k8s/deployments.yaml`

`kubectl apply -f deploy/k8s/services.yaml`

## Notes

- Replace `ghcr.io/your-org/midemail:latest` with your image.
- SMTP services are exposed as `LoadBalancer` on ports `25` and `587`.
- IMAP service is exposed as `LoadBalancer` on port `993`.
- For production, use a proper `Secret` manager and TLS cert mounts.
