namespace TimerQuick.Api.Dtos;

public record LoginRequest(string Email, string Password);

public record LoginResponse(string Token, string DisplayName, string Email);

public record ProjectDto(int Id, string Name, string Client, string Color, bool IsActive, DateTime CreatedAt);

public record CreateProjectRequest(string Name, string Client, string Color);

public record TimeEntryDto(int Id, int ProjectId, DateOnly Date, decimal Hours, string? Note);

public record UpsertTimeEntryRequest(int ProjectId, DateOnly Date, decimal Hours, string? Note);

public record WeekGridRow(
    int ProjectId,
    string ProjectName,
    string ProjectColor,
    string Client,
    decimal[] DailyHours,   // index 0=Mon ... 6=Sun
    decimal WeekTotal
);

public record WeekGridResponse(DateOnly WeekStart, WeekGridRow[] Rows, decimal GrandTotal);

public record ProjectImageDto(int Id, int ProjectId, string OriginalFileName, string SasUrl, DateTime UploadedAt);

public record DashboardDto(decimal WeeklyHours, int ActiveProjects, DailyHourPoint[] HoursPerDay);

public record DailyHourPoint(string Day, decimal Hours);
