using System.ComponentModel.DataAnnotations;

namespace CvMatcher.Api.Models;

public class MatchRequest
{
    [Required, MaxLength(20000)]
    public string CvText { get; set; } = "";

    [Required, MaxLength(20000)]
    public string JobText { get; set; } = "";
}