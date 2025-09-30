using Microsoft.EntityFrameworkCore;
using ReactApp1.Infrastructure.Data;
using System.Globalization;

namespace ReactApp1.Server.Services;

public class DictionaryService
{
    private readonly AppDb _db;
    private string[] _solutions = Array.Empty<string>();
    private HashSet<string> _allowed = new(StringComparer.Ordinal);
    private static readonly CultureInfo Tr = new("tr-TR");
    private bool _warmed;

    public DictionaryService(AppDb db) { _db = db; }

    // Bir kere yükle (idempotent). Sonraki çağrılarda RAM'den okur.
    public async Task WarmupAsync(CancellationToken ct = default)
    {
        if (_warmed) return;
        _solutions = await _db.Words.Where(w => w.IsSolution).Select(w => w.Text).ToArrayAsync(ct);
        _allowed = (await _db.Words.Where(w => w.IsAllowed).Select(w => w.Text).ToArrayAsync(ct))
                        .ToHashSet(StringComparer.Ordinal);
        _warmed = true;
    }

    public IReadOnlyList<string> Solutions => _solutions;
    public bool IsAllowed(string word) => _allowed.Contains(word.ToLower(Tr));
}
