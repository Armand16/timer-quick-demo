using Microsoft.EntityFrameworkCore;
using TimerQuick.Api.Data;
using TimerQuick.Api.Dtos;

namespace TimerQuick.Api.Services;

public class DashboardService(AppDbContext db)
{
    public async Task<DashboardDto> GetAsync(int userId)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var monday = today.AddDays(-(int)today.DayOfWeek + (int)DayOfWeek.Monday);
        if (today.DayOfWeek == DayOfWeek.Sunday) monday = monday.AddDays(-7);
        var sunday = monday.AddDays(6);

        var weekEntries = await db.TimeEntries
            .Where(t => t.UserId == userId && t.Date >= monday && t.Date <= sunday)
            .ToListAsync();

        var weeklyHours = weekEntries.Sum(t => t.Hours);
        var activeProjects = await db.Projects.CountAsync(p => p.OwnerUserId == userId && p.IsActive);

        var dayNames = new[] { "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom" };
        var hoursPerDay = Enumerable.Range(0, 7).Select(i =>
        {
            var day = monday.AddDays(i);
            var hours = weekEntries.Where(t => t.Date == day).Sum(t => t.Hours);
            return new DailyHourPoint(dayNames[i], hours);
        }).ToArray();

        return new DashboardDto(weeklyHours, activeProjects, hoursPerDay);
    }
}
