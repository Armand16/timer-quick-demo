using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TimerQuick.Api.Dtos;
using TimerQuick.Api.Services;

namespace TimerQuick.Api.Controllers;

[ApiController]
[Route("api/time-entries")]
[Authorize]
public class TimeEntriesController(TimeEntryService timeEntryService) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub")!);

    [HttpGet("week")]
    public async Task<IActionResult> GetWeekGrid([FromQuery] DateOnly weekStart)
    {
        var grid = await timeEntryService.GetWeekGridAsync(UserId, weekStart);
        return Ok(grid);
    }

    [HttpPut]
    public async Task<IActionResult> Upsert([FromBody] UpsertTimeEntryRequest request)
    {
        var entry = await timeEntryService.UpsertAsync(UserId, request);
        return Ok(entry);
    }
}
