using System.ComponentModel.DataAnnotations;

namespace BeerTracker.Api.Dtos;

public record BeerDto(
    int Id,
    string Name,
    string Brewery,
    string Style,
    decimal? Abv,
    int Rating,
    string Notes,
    DateOnly TastedOn,
    decimal? Fee);

public class BeerWriteDto
{
    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(200)]
    public string Brewery { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Style { get; set; } = string.Empty;

    [Range(0, 100)]
    public decimal? Abv { get; set; }

    [Range(0, 5)]
    public int Rating { get; set; }

    [MaxLength(2000)]
    public string Notes { get; set; } = string.Empty;

    public DateOnly TastedOn { get; set; }

    [Range(0, 100000)]
    public decimal? Fee { get; set; }
}
