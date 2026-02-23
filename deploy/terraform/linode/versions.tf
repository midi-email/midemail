terraform {
  required_version = ">= 1.6.0"

  required_providers {
    linode = {
      source  = "linode/linode"
      version = ">= 2.30.0"
    }
  }
}

provider "linode" {
  token = var.linode_token
}
