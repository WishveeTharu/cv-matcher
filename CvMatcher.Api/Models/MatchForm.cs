namespace CvMatcher.Api.Models;

public class MatchForm
{
    public IFormFile? CvFile { get; set; }
    public string? CvText { get; set; }
    public IFormFile? JobFile { get; set; }
    public string? JobText { get; set; }
    public string? JobLanguage { get; set; }
}