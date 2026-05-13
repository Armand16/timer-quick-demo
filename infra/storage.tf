resource "azurerm_storage_account" "this" {
  name                     = "st${var.base_name}${var.environment}${random_string.suffix.result}"
  resource_group_name      = azurerm_resource_group.this.name
  location                 = azurerm_resource_group.this.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  min_tls_version          = "TLS1_2"
  tags                     = local.tags
}

resource "azurerm_storage_container" "images" {
  name                  = "project-images"
  storage_account_id    = azurerm_storage_account.this.id
  container_access_type = "private"
}
