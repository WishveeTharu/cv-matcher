using System.Text.RegularExpressions;
using CvMatcher.Api.Models;
using Microsoft.AspNetCore.Mvc;

namespace CvMatcher.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MatchController : ControllerBase
{
    private static readonly string[] KnownSkills =
    {
        "c#", ".net", "asp.net core", "entity framework", "ef core", "sql server",
        "sql", "react", "next.js", "typescript", "javascript", "html", "css",
        "tailwind", "rest api", "git", "docker", "azure", "aws", "python",
        "node.js", "postgresql", "mongodb", "unit testing", "agile", "scrum"
    };

    [HttpPost]
    public ActionResult<MatchResult> Post(MatchRequest request)
    {
        var required = KnownSkills.Where(s => ContainsSkill(request.JobText, s)).ToList();
        var matched = required.Where(s => ContainsSkill(request.CvText, s)).ToList();
        var missing = required.Except(matched).ToList();

        var result = new MatchResult
        {
            Score = required.Count == 0 ? 0 : matched.Count * 100 / required.Count,
            MatchedSkills = matched,
            MissingSkills = missing
        };

        if (required.Count == 0)
            result.Suggestions.Add("No known skills were found in the job advert. Try pasting the full job description.");

        foreach (var skill in missing)
            result.Suggestions.Add($"The job asks for {skill}. If you have used it, add it to your CV with a real example.");

        return Ok(result);
    }

    private static bool ContainsSkill(string text, string skill) =>
        Regex.IsMatch(text, $@"(?<![a-z0-9]){Regex.Escape(skill)}(?![a-z0-9])", RegexOptions.IgnoreCase);
}