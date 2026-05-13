locals {
  name_prefix = "${var.base_name}-${var.environment}"
  tags        = merge(var.tags, { environment = var.environment })
}

resource "random_string" "suffix" {
  length  = 4
  upper   = false
  special = false
}

resource "azurerm_resource_group" "this" {
  name     = "rg-${local.name_prefix}"
  location = var.location
  tags     = local.tags
}
