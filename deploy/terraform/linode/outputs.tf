output "lke_cluster_id" {
  value = linode_lke_cluster.midemail.id
}

output "lke_api_endpoints" {
  value = linode_lke_cluster.midemail.api_endpoints
}

output "lke_kubeconfig" {
  value     = linode_lke_cluster.midemail.kubeconfig
  sensitive = true
}

output "redis_private_ip" {
  value = linode_instance.redis.private_ip_address
}

output "redis_url" {
  value     = "redis://:${var.redis_root_password}@${linode_instance.redis.private_ip_address}:6379/0"
  sensitive = true
}
