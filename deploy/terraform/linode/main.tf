resource "linode_vpc" "midemail" {
  label  = "${var.project_label}-vpc"
  region = var.region
}

resource "linode_lke_cluster" "midemail" {
  label       = "${var.project_label}-lke"
  region      = var.region
  k8s_version = var.k8s_version
  tags        = [var.project_label]

  pool {
    type  = var.k8s_node_type
    count = var.k8s_node_count
    autoscaler {
      min = var.k8s_node_count
      max = var.k8s_node_count + 3
    }
  }
}

resource "linode_instance" "redis" {
  label           = "${var.project_label}-redis"
  region          = var.region
  type            = var.redis_node_type
  image           = "linode/ubuntu24.04"
  root_pass       = var.redis_root_password
  private_ip      = true
  tags            = [var.project_label, "redis"]
  authorized_keys = []

  metadata {
    user_data = base64encode(<<-EOT
      #cloud-config
      package_update: true
      packages:
        - redis-server
      write_files:
        - path: /etc/redis/redis.conf.d/midemail.conf
          permissions: "0644"
          content: |
            bind 0.0.0.0
            protected-mode yes
            requirepass ${var.redis_root_password}
      runcmd:
        - systemctl restart redis-server
        - systemctl enable redis-server
    EOT
    )
  }
}
