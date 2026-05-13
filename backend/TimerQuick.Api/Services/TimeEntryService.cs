using Microsoft.EntityFrameworkCore;
using TimerQuick.Api.Data;
using TimerQuick.Api.Dtos;
using TimerQuick.Api.Entities;

namespace TimerQuick.Api.Services;

public class TimeEntryService(AppDbContext db)
{
    public async Task<WeekGridResponse> GetWeekGridAsync(int userId, DateOnly weekStart)
    {
        // Normalize to Monday
        var days = Enumerable.Range(0, 7).Select(i => weekStart.AddDays(i)).ToArray();

        var projects = await db.Projects
            .Where(p => p.OwnerUserId == userId && p.IsActive)
            .OrderBy(p => p.Name)
            .ToListAsync();

        var entries = await db.TimeEntries
            .Where(t => t.UserId == userId && t.Date >= weekStart && t.Date <= weekStart.AddDays(6))
            .ToListAsync();

        var entryLookup = entries.ToDictionary(e => (e.ProjectId, e.Date));

        var rows = projects.Select(p =>
        {
            var daily = days.Select(day =>
                entryLookup.TryGetValue((p.Id, day), out var e) ? e.Hours : 0m
            ).ToArray();

            return new WeekGridRow(p.Id, p.Name, p.Color, p.Client, daily, daily.Sum());
        }).ToArray();

        return new WeekGridResponse(weekStart, rows, rows.Sum(r => r.WeekTotal));
    }

    public async Task<TimeEntryDto> UpsertAsync(int userId, UpsertTimeEntryRequest request)
    {
        var entry = await db.TimeEntries
            .FirstOrDefaultAsync(t => t.UserId == userId && t.ProjectId == request.ProjectId && t.Date == request.Date);

        if (entry is null)
        {
            entry = new TimeEntry
            {
                UserId = userId,
                ProjectId = request.ProjectId,
                Date = request.Date,
                Hours = request.Hours,
                Note = request.Note
            };
            db.TimeEntries.Add(entry);
        }
        else
        {
            entry.Hours = request.Hours;
            entry.Note = request.Note;
        }

        await db.SaveChangesAsync();
        return new TimeEntryDto(entry.Id, entry.ProjectId, entry.Date, entry.Hours, entry.Note);
    }
}
