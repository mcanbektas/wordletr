using Microsoft.EntityFrameworkCore;
using ReactApp1.Core.Entities;

namespace ReactApp1.Infrastructure.Data;

public class AppDb : DbContext
{
    public AppDb(DbContextOptions<AppDb> opts) : base(opts) { }

    public DbSet<Word> Words => Set<Word>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Word>()
            .Property(x => x.Text)
            .IsRequired()
            .HasMaxLength(5);

        b.Entity<Word>()
            .HasIndex(x => x.Text)
            .IsUnique()
            .HasDatabaseName("UX_Words_Text");

        b.Entity<Word>()
            .HasIndex(x => new { x.IsSolution, x.IsAllowed });

        b.Entity<Word>()
            .ToTable(t => t.HasCheckConstraint("CK_Words_Text_Length", "length(Text) = 5"));
    }
}
