using Microsoft.EntityFrameworkCore;
using TimerQuick.Api.Data;
using TimerQuick.Api.Dtos;
using TimerQuick.Api.Entities;
using TimerQuick.Api.Mappings;

namespace TimerQuick.Api.Services;

public class ProjectService(AppDbContext db)
{
    public async Task<List<ProjectDto>> GetProjectsAsync(int userId)
    {
        return await db.Projects
            .Where(p => p.OwnerUserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => p.ToDto())
            .ToListAsync();
    }

    public async Task<ProjectDto?> GetProjectAsync(int id, int userId)
    {
        var project = await db.Projects.FirstOrDefaultAsync(p => p.Id == id && p.OwnerUserId == userId);
        return project?.ToDto();
    }

    public async Task<ProjectDto> CreateProjectAsync(CreateProjectRequest request, int userId)
    {
        var project = new Project
        {
            Name = request.Name,
            Client = request.Client,
            Color = request.Color,
            IsActive = true,
            OwnerUserId = userId,
            CreatedAt = DateTime.UtcNow
        };
        db.Projects.Add(project);
        await db.SaveChangesAsync();
        return project.ToDto();
    }
}
