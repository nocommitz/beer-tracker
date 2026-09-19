namespace BeerTracker.Api.Models;

public class Beer
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Brewery { get; set; } = string.Empty;
    public string Style { get; set; } = string.Empty;
    public decimal? Abv { get; set; }
    public int Rating { get; set; }
    public string Notes { get; set; } = string.Empty;
    public DateOnly TastedOn { get; set; }
    public decimal? Fee { get; set; }
}
