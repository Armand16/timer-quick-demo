output "webapp_url" {
  description = "URL pública de la Web App."
  value       = "https://${azurerm_linux_web_app.this.default_hostname}"
}

output "webapp_name" {
  description = "Nombre del recurso Web App (útil para az webapp deploy)."
  value       = azurerm_linux_web_app.this.name
}

output "resource_group_name" {
  description = "Nombre del Resource Group."
  value       = azurerm_resource_group.this.name
}

output "sql_server_fqdn" {
  description = "FQDN del servidor SQL."
  value       = azurerm_mssql_server.this.fully_qualified_domain_name
}

output "sql_database_name" {
  description = "Nombre de la base de datos."
  value       = azurerm_mssql_database.this.name
}

output "storage_account_name" {
  description = "Nombre de la storage account."
  value       = azurerm_storage_account.this.name
}
