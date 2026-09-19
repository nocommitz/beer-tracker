using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BeerTracker.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddFeeToBeer : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "Fee",
                table: "Beers",
                type: "decimal(10,2)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Fee",
                table: "Beers");
        }
    }
}
