variable "linode_token" {
  description = "Linode API token"
  type        = string
  sensitive   = true
}

variable "region" {
  description = "Linode region"
  type        = string
  default     = "us-east"
}

variable "project_label" {
  description = "Project label prefix"
  type        = string
  default     = "midemail"
}

variable "k8s_version" {
  description = "LKE Kubernetes version"
  type        = string
  default     = "1.31"
}

variable "k8s_node_type" {
  description = "LKE worker node plan"
  type        = string
  default     = "g6-standard-2"
}

variable "k8s_node_count" {
  description = "Number of worker nodes"
  type        = number
  default     = 3
}

variable "redis_node_type" {
  description = "Redis VM plan"
  type        = string
  default     = "g6-nanode-1"
}

variable "redis_root_password" {
  description = "Redis server auth password"
  type        = string
  sensitive   = true
}
