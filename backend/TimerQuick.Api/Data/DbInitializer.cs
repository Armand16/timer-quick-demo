using Microsoft.EntityFrameworkCore;
using TimerQuick.Api.Entities;

namespace TimerQuick.Api.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext db)
    {
        await db.Database.MigrateAsync();

        // Solo saltar si tanto usuarios COMO proyectos existen (seed completo)
        if (await db.Users.AnyAsync() && await db.Projects.AnyAsync()) return;

        var user = new User
        {
            Email = "demo@timerquick.dev",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("demo123"),
            DisplayName = "Alex Demo",
            CreatedAt = DateTime.UtcNow
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        var colors = new[] { "#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b" };
        var projectData = new[]
        {
            ("Migración CRM Enterprise", "Acme Corp"),
            ("App Mobile Banca Digital", "FinTech Global"),
            ("Portal de Reportes BI", "DataVision SA"),
            ("Rediseño E-commerce", "RetailMax")
        };

        var projects = projectData.Select((p, i) => new Project
        {
            Name = p.Item1,
            Client = p.Item2,
            Color = colors[i % colors.Length],
            IsActive = true,
            CreatedAt = DateTime.UtcNow.AddDays(-i * 7),
            OwnerUserId = user.Id
        }).ToList();

        db.Projects.AddRange(projects);
        await db.SaveChangesAsync();

        // Seed time entries for current week (Mon–Fri)
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var monday = today.AddDays(-(int)today.DayOfWeek + (int)DayOfWeek.Monday);
        if (today.DayOfWeek == DayOfWeek.Sunday) monday = monday.AddDays(-7);

        var random = new Random(42);
        var entries = new List<TimeEntry>();
        foreach (var project in projects)
        {
            for (int d = 0; d < 5; d++)
            {
                var hours = (decimal)(random.Next(0, 10) / 2.0 + 1); // 1.0 to 5.0
                entries.Add(new TimeEntry
                {
                    ProjectId = project.Id,
                    UserId = user.Id,
                    Date = monday.AddDays(d),
                    Hours = hours
                });
            }
        }
        db.TimeEntries.AddRange(entries);
        await db.SaveChangesAsync();
    }
}
