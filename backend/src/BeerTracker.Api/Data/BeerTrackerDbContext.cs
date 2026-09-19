using BeerTracker.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace BeerTracker.Api.Data;

public class BeerTrackerDbContext(DbContextOptions<BeerTrackerDbContext> options) : DbContext(options)
{
    public DbSet<Beer> Beers => Set<Beer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Beer>(entity =>
        {
            entity.Property(b => b.Name).HasMaxLength(200).IsRequired();
            entity.Property(b => b.Brewery).HasMaxLength(200).IsRequired();
            entity.Property(b => b.Style).HasMaxLength(100);
            entity.Property(b => b.Abv).HasColumnType("decimal(4,1)");
            entity.Property(b => b.Notes).HasMaxLength(2000);
            entity.Property(b => b.Fee).HasColumnType("decimal(10,2)");
        });
    }
}
