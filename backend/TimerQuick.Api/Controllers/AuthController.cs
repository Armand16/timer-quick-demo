using Microsoft.AspNetCore.Mvc;
using TimerQuick.Api.Dtos;
using TimerQuick.Api.Services;

namespace TimerQuick.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AuthService authService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await authService.LoginAsync(request);
        if (result is null)
            return Unauthorized(new { message = "Credenciales incorrectas." });

        return Ok(result);
    }
}
