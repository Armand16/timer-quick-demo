using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Azure.Storage.Sas;

namespace TimerQuick.Api.Services;

public class BlobStorageService(IConfiguration config)
{
    private readonly string _connectionString = config["Blob:ConnectionString"]!;
    private readonly string _container = config["Blob:Container"] ?? "project-images";

    private BlobContainerClient GetContainerClient()
    {
        var client = new BlobContainerClient(_connectionString, _container);
        return client;
    }

    public async Task<string> UploadAsync(Stream stream, string blobName, string contentType)
    {
        var container = GetContainerClient();
        await container.CreateIfNotExistsAsync(PublicAccessType.None);

        var blob = container.GetBlobClient(blobName);
        await blob.UploadAsync(stream, new BlobUploadOptions
        {
            HttpHeaders = new BlobHttpHeaders { ContentType = contentType }
        });

        return blobName;
    }

    public string GenerateSasUrl(string blobName, TimeSpan validity)
    {
        var container = GetContainerClient();
        var blob = container.GetBlobClient(blobName);

        if (!blob.CanGenerateSasUri)
        {
            // Fallback: build SAS manually via StorageSharedKeyCredential
            // This happens when using connection string (already covers it)
            throw new InvalidOperationException("Cannot generate SAS URI. Ensure a storage key connection string is used.");
        }

        var sasBuilder = new BlobSasBuilder
        {
            BlobContainerName = _container,
            BlobName = blobName,
            Resource = "b",
            ExpiresOn = DateTimeOffset.UtcNow.Add(validity)
        };
        sasBuilder.SetPermissions(BlobSasPermissions.Read);

        return blob.GenerateSasUri(sasBuilder).ToString();
    }

    public async Task DeleteAsync(string blobName)
    {
        var container = GetContainerClient();
        await container.GetBlobClient(blobName).DeleteIfExistsAsync();
    }
}
