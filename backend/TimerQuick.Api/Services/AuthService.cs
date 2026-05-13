using Microsoft.EntityFrameworkCore;
using TimerQuick.Api.Data;
using TimerQuick.Api.Dtos;
using TimerQuick.Api.Entities;

namespace TimerQuick.Api.Services;

public class AuthService(AppDbContext db, JwtService jwtService)
{
    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var token = jwtService.GenerateToken(user);
        return new LoginResponse(token, user.DisplayName, user.Email);
    }
}
