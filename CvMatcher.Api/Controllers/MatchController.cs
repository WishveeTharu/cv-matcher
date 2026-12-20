using CvMatcher.Api.Models;
using CvMatcher.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace CvMatcher.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MatchController : ControllerBase
{
    private const long MaxFileBytes = 5 * 1024 * 1024;
    private static readonly HashSet<string> AllowedTypes = new()
    {
        "application/pdf", "image/png", "image/jpeg", "image/webp"
    };

    private readonly GeminiService _gemini;
    private readonly ILogger<MatchController> _logger;

    public MatchController(GeminiService gemini, ILogger<MatchController> logger)
    {
        _gemini = gemini;
        _logger = logger;
    }

    [HttpPost]
    [RequestSizeLimit(12 * 1024 * 1024)]
    public async Task<IActionResult> Post([FromForm] MatchForm form, CancellationToken ct)
    {
        var (cv, cvError) = await ReadDoc(form.CvFile, form.CvText, "CV", ct);
        if (cv is null) return BadRequest(new { error = cvError });

        var (job, jobError) = await ReadDoc(form.JobFile, form.JobText, "job advert", ct);
        if (job is null) return BadRequest(new { error = jobError });

        try
        {
            return Ok(await _gemini.MatchAsync(cv, job, ct));
        }
        // catch (HttpRequestException ex) when (ex.StatusCode == System.Net.HttpStatusCode.TooManyRequests)
        // {
        //     _logger.LogWarning(ex, "Gemini rate limit reached");
        //     return StatusCode(429, new { error = "The AI is busy right now. Please try again in a minute." });
        // }
        catch (HttpRequestException ex) when (ex.StatusCode is System.Net.HttpStatusCode.TooManyRequests
                                         or System.Net.HttpStatusCode.ServiceUnavailable)
        {
            _logger.LogWarning(ex, "Gemini is busy or rate limited");
            return StatusCode(429, new { error = "The AI is busy right now. Please try again in a minute." });
       }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Gemini call failed");
            return StatusCode(502, new { error = "The AI could not analyse these files. Please try again." });
        }
    }

    private static async Task<(InputDoc? Doc, string? Error)> ReadDoc(
        IFormFile? file, string? text, string label, CancellationToken ct)
    {
        if (file is { Length: > 0 })
        {
            if (file.Length > MaxFileBytes) return (null, $"The {label} file is larger than 5 MB.");
            if (!AllowedTypes.Contains(file.ContentType))
                return (null, $"The {label} file must be a PDF, PNG, JPG or WebP.");

            using var ms = new MemoryStream();
            await file.CopyToAsync(ms, ct);
            return (new InputDoc(null, ms.ToArray(), file.ContentType), null);
        }

        if (!string.IsNullOrWhiteSpace(text))
        {
            if (text.Length > 20000) return (null, $"The {label} text is too long.");
            return (new InputDoc(text, null, null), null);
        }

        return (null, $"Please add your {label} as a file or as text.");
    }
}