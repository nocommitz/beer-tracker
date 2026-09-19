using BeerTracker.Api.Data;
using BeerTracker.Api.Dtos;
using BeerTracker.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BeerTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BeersController(BeerTrackerDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<BeerDto>>> GetAll()
    {
        var beers = await db.Beers
            .OrderByDescending(b => b.TastedOn)
            .Select(b => ToDto(b))
            .ToListAsync();

        return Ok(beers);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BeerDto>> GetById(int id)
    {
        var beer = await db.Beers.FindAsync(id);
        if (beer is null)
        {
            return NotFound();
        }

        return Ok(ToDto(beer));
    }

    [HttpPost]
    public async Task<ActionResult<BeerDto>> Create(BeerWriteDto input)
    {
        var beer = new Beer
        {
            Name = input.Name,
            Brewery = input.Brewery,
            Style = input.Style,
            Abv = input.Abv,
            Rating = input.Rating,
            Notes = input.Notes,
            TastedOn = input.TastedOn,
            Fee = input.Fee,
        };

        db.Beers.Add(beer);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = beer.Id }, ToDto(beer));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, BeerWriteDto input)
    {
        var beer = await db.Beers.FindAsync(id);
        if (beer is null)
        {
            return NotFound();
        }

        beer.Name = input.Name;
        beer.Brewery = input.Brewery;
        beer.Style = input.Style;
        beer.Abv = input.Abv;
        beer.Rating = input.Rating;
        beer.Notes = input.Notes;
        beer.TastedOn = input.TastedOn;
        beer.Fee = input.Fee;

        await db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var beer = await db.Beers.FindAsync(id);
        if (beer is null)
        {
            return NotFound();
        }

        db.Beers.Remove(beer);
        await db.SaveChangesAsync();

        return NoContent();
    }

    private static BeerDto ToDto(Beer beer) =>
        new(beer.Id, beer.Name, beer.Brewery, beer.Style, beer.Abv, beer.Rating, beer.Notes, beer.TastedOn, beer.Fee);
}
