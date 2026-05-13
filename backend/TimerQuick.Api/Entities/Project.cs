namespace TimerQuick.Api.Entities;

public class Project
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Client { get; set; } = string.Empty;
    public string Color { get; set; } = "#6366f1"; // indigo default
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public int OwnerUserId { get; set; }
    public User Owner { get; set; } = null!;

    public ICollection<TimeEntry> TimeEntries { get; set; } = [];
    public ICollection<ProjectImage> Images { get; set; } = [];
}
