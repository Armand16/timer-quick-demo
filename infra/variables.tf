variable "base_name" {
  description = "Nombre base usado en todos los recursos (solo letras minúsculas y números)."
  type        = string
  default     = "timerquick"

  validation {
    condition     = can(regex("^[a-z0-9]{3,16}$", var.base_name))
    error_message = "base_name debe tener 3-16 caracteres en minúsculas o números."
  }
}

variable "environment" {
  description = "Nombre del entorno (dev, staging, prod)."
  type        = string
  default     = "dev"
}

variable "location" {
  description = "Región de Azure."
  type        = string
  default     = "westeurope"
}

variable "app_service_sku" {
  description = "SKU del App Service Plan."
  type        = string
  default     = "B1"
}

variable "sql_admin_login" {
  description = "Usuario administrador del servidor SQL."
  type        = string
  default     = "tqadmin"
}

variable "sql_admin_password" {
  description = "Contraseña del administrador SQL. Debe cumplir la política de complejidad de Azure SQL."
  type        = string
  sensitive   = true
}

variable "jwt_key" {
  description = "Clave secreta usada para firmar tokens JWT (mínimo 32 caracteres)."
  type        = string
  sensitive   = true

  validation {
    condition     = length(var.jwt_key) >= 32
    error_message = "jwt_key debe tener al menos 32 caracteres."
  }
}

variable "jwt_issuer" {
  description = "Issuer JWT."
  type        = string
  default     = "timerquick-api"
}

variable "jwt_audience" {
  description = "Audience JWT."
  type        = string
  default     = "timerquick-client"
}

variable "tags" {
  description = "Tags aplicadas a todos los recursos."
  type        = map(string)
  default = {
    project = "timerquick"
    managed = "terraform"
  }
}
