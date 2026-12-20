namespace CvMatcher.Api.Models;

public class MatchResult
{
    public int Score { get; set; }
    public string Summary { get; set; } = "";
    public List<string> MatchedSkills { get; set; } = new();
    public List<string> MissingSkills { get; set; } = new();
    public List<string> Suggestions { get; set; } = new();
}