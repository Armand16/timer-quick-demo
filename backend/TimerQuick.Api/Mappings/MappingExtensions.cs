using TimerQuick.Api.Dtos;
using TimerQuick.Api.Entities;

namespace TimerQuick.Api.Mappings;

public static class MappingExtensions
{
    public static ProjectDto ToDto(this Project p) =>
        new(p.Id, p.Name, p.Client, p.Color, p.IsActive, p.CreatedAt);
}
