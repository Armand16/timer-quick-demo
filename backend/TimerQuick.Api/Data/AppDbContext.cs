using Microsoft.EntityFrameworkCore;
using TimerQuick.Api.Entities;

namespace TimerQuick.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<TimeEntry> TimeEntries => Set<TimeEntry>();
    public DbSet<ProjectImage> ProjectImages => Set<ProjectImage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
            e.Property(u => u.Email).HasMaxLength(256);
            e.Property(u => u.DisplayName).HasMaxLength(100);
        });

        modelBuilder.Entity<Project>(e =>
        {
            e.Property(p => p.Name).HasMaxLength(100);
            e.Property(p => p.Client).HasMaxLength(100);
            e.Property(p => p.Color).HasMaxLength(20);
            // EF no resuelve Owner → OwnerUserId por convención; se configura explícitamente
            e.HasOne(p => p.Owner).WithMany(u => u.Projects)
                .HasForeignKey(p => p.OwnerUserId);
        });

        modelBuilder.Entity<TimeEntry>(e =>
        {
            e.HasIndex(t => new { t.UserId, t.ProjectId, t.Date }).IsUnique();
            e.Property(t => t.Hours).HasColumnType("decimal(4,2)");
            // SQL Server no permite múltiples rutas de cascada desde TimeEntries
            // (→ Users directa y → Projects → Users). Se usa Restrict en la FK a Users.
            e.HasOne(t => t.User).WithMany(u => u.TimeEntries)
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ProjectImage>(e =>
        {
            e.Property(i => i.BlobName).HasMaxLength(512);
            e.Property(i => i.OriginalFileName).HasMaxLength(256);
            e.Property(i => i.ContentType).HasMaxLength(100);
        });
    }
}
