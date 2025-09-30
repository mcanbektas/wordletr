using Microsoft.EntityFrameworkCore;
using ReactApp1.Core.Entities;
using ReactApp1.Infrastructure.Data;
using System.Globalization;

namespace ReactApp1.Server.Services;

public class WordSeeder : IHostedService
{
    private readonly IWebHostEnvironment _env;
    private readonly IServiceScopeFactory _sf;
    private static readonly CultureInfo Tr = new("tr-TR");

    public WordSeeder(IWebHostEnvironment env, IServiceScopeFactory sf)
    {
        _env = env; _sf = sf;
    }

    public async Task StartAsync(CancellationToken ct)
    {
        using var scope = _sf.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDb>();

        // Şema hazır değilse uygular
        await db.Database.MigrateAsync(ct);

        // Daha önce tohumlandıysa geç
        if (await db.Words.AnyAsync(ct)) return;

        var dir = Path.Combine(_env.ContentRootPath, "Dictionaries");
        Directory.CreateDirectory(dir);

        var sol = ReadFiveLetterWords(Path.Combine(dir, "solutions.txt"))
                  .ToHashSet(StringComparer.Ordinal);
        var allowed = ReadFiveLetterWords(Path.Combine(dir, "allowed.txt"))
                      .ToHashSet(StringComparer.Ordinal);

        // Dosyalar boşsa minik fallback
        if (sol.Count == 0) sol = new(new[] { "kalem", "şeker", "dünya", "güneş", "martı" }, StringComparer.Ordinal);
        if (allowed.Count == 0) allowed = new(sol.Concat(new[] { "kitap", "meyve", "siyah" }), StringComparer.Ordinal);

        var union = new HashSet<string>(allowed.Concat(sol), StringComparer.Ordinal);

        var rows = union.Select(w => new Word
        {
            Text = w.ToLower(Tr),         // TR küçük harf normalizasyonu
            IsAllowed = true,
            IsSolution = sol.Contains(w),
            Source = "seed",
            CreatedAtUtc = DateTime.UtcNow
        }).ToList();

        await db.Words.AddRangeAsync(rows, ct);
        await db.SaveChangesAsync(ct);
    }

    public Task StopAsync(CancellationToken ct) => Task.CompletedTask;

    private static IEnumerable<string> ReadFiveLetterWords(string path)
    {
        if (!File.Exists(path)) yield break;
        foreach (var raw in File.ReadAllLines(path))
        {
            var s = raw.Trim();
            if (s.Length == 5 && s.All(char.IsLetter)) yield return s;
        }
    }
}
