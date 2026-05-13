locals {
  sql_connection_string  = "Server=tcp:${azurerm_mssql_server.this.fully_qualified_domain_name},1433;Initial Catalog=${azurerm_mssql_database.this.name};Persist Security Info=False;User ID=${var.sql_admin_login};Password=${var.sql_admin_password};MultipleActiveResultSets=False;Encrypt=True;TrustServerCertificate=False;Connection Timeout=60;"
  blob_connection_string = azurerm_storage_account.this.primary_connection_string
  deploy_zip_path        = "${path.module}/../deploy.zip"
}

resource "azurerm_service_plan" "this" {
  name                = "asp-${local.name_prefix}"
  resource_group_name = azurerm_resource_group.this.name
  location            = azurerm_resource_group.this.location
  os_type             = "Linux"
  sku_name            = var.app_service_sku
  tags                = local.tags
}

resource "azurerm_linux_web_app" "this" {
  name                = "app-${local.name_prefix}-${random_string.suffix.result}"
  resource_group_name = azurerm_resource_group.this.name
  location            = azurerm_service_plan.this.location
  service_plan_id     = azurerm_service_plan.this.id
  https_only          = true
  tags                = local.tags

  # Sube el zip cada vez que cambia su contenido (hash). Requiere que deploy.zip exista.
  zip_deploy_file = fileexists(local.deploy_zip_path) ? local.deploy_zip_path : null

  site_config {
    always_on        = true
    app_command_line = "dotnet TimerQuick.Api.dll"

    application_stack {
      dotnet_version = "8.0"
    }
  }

  app_settings = {
    ASPNETCORE_ENVIRONMENT                 = "Production"
    "ConnectionStrings__DefaultConnection" = local.sql_connection_string
    "Jwt__Key"                             = var.jwt_key
    "Jwt__Issuer"                          = var.jwt_issuer
    "Jwt__Audience"                        = var.jwt_audience
    "Blob__ConnectionString"               = local.blob_connection_string
    "Blob__Container"                      = azurerm_storage_container.images.name
  }
}
