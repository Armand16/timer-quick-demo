using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TimerQuick.Api.Dtos;
using TimerQuick.Api.Services;

namespace TimerQuick.Api.Controllers;

[ApiController]
[Route("api/projects")]
[Authorize]
public class ProjectsController(ProjectService projectService, ImageService imageService) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub")!);

    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await projectService.GetProjectsAsync(UserId));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var project = await projectService.GetProjectAsync(id, UserId);
        return project is null ? NotFound() : Ok(project);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProjectRequest request)
    {
        var created = await projectService.CreateProjectAsync(request, UserId);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpGet("{id:int}/images")]
    public async Task<IActionResult> GetImages(int id) =>
        Ok(await imageService.GetImagesAsync(id));

    [HttpPost("{id:int}/images")]
    [RequestSizeLimit(6_000_000)]
    public async Task<IActionResult> UploadImage(int id, IFormFile file)
    {
        try
        {
            var result = await imageService.UploadAsync(id, UserId, file);
            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
