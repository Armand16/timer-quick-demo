using Microsoft.EntityFrameworkCore;
using TimerQuick.Api.Data;
using TimerQuick.Api.Dtos;
using TimerQuick.Api.Entities;

namespace TimerQuick.Api.Services;

public class ImageService(AppDbContext db, BlobStorageService blob)
{
    private static readonly string[] AllowedContentTypes = ["image/jpeg", "image/png", "image/webp"];
    private const long MaxFileSizeBytes = 5 * 1024 * 1024; // 5 MB

    public async Task<ProjectImageDto> UploadAsync(int projectId, int userId, IFormFile file)
    {
        if (!AllowedContentTypes.Contains(file.ContentType))
            throw new ArgumentException("Only JPEG, PNG and WebP images are accepted.");

        if (file.Length > MaxFileSizeBytes)
            throw new ArgumentException("File exceeds the 5 MB limit.");

        var ext = file.ContentType switch
        {
            "image/jpeg" => ".jpg",
            "image/png" => ".png",
            _ => ".webp"
        };

        var blobName = $"{projectId}/{Guid.NewGuid()}{ext}";

        using var stream = file.OpenReadStream();
        await blob.UploadAsync(stream, blobName, file.ContentType);

        var image = new ProjectImage
        {
            ProjectId = projectId,
            BlobName = blobName,
            OriginalFileName = file.FileName,
            ContentType = file.ContentType,
            UploadedAt = DateTime.UtcNow
        };
        db.ProjectImages.Add(image);
        await db.SaveChangesAsync();

        var sasUrl = blob.GenerateSasUrl(blobName, TimeSpan.FromHours(1));
        return new ProjectImageDto(image.Id, image.ProjectId, image.OriginalFileName, sasUrl, image.UploadedAt);
    }

    public async Task<List<ProjectImageDto>> GetImagesAsync(int projectId)
    {
        var images = await db.ProjectImages
            .Where(i => i.ProjectId == projectId)
            .OrderByDescending(i => i.UploadedAt)
            .ToListAsync();

        return images.Select(i =>
        {
            var sasUrl = blob.GenerateSasUrl(i.BlobName, TimeSpan.FromHours(1));
            return new ProjectImageDto(i.Id, i.ProjectId, i.OriginalFileName, sasUrl, i.UploadedAt);
        }).ToList();
    }
}
