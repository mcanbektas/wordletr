using System.Security.Cryptography;
using System.Text;

namespace ReactApp1.Server.Services;

public class PuzzleService
{
    private readonly DictionaryService _dict;

    // Cevabı doğrudan tahmin edilmesin diye sabit bir salt.
    // İstersen ileride appsettings veya user-secrets'dan alırız.
    private const string Salt = "WORDLE_TR_SALT_v2";

    public PuzzleService(DictionaryService dict) { _dict = dict; }

    public static DateOnly TodayIstanbul()
    {
        try
        {
            var tz = TimeZoneInfo.FindSystemTimeZoneById("Europe/Istanbul");
            return DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTime.UtcNow, tz));
        }
        catch
        {
            // Windows id fallback
            var tz = TimeZoneInfo.FindSystemTimeZoneById("Turkey Standard Time");
            return DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTime.UtcNow, tz));
        }
    }

    public string TodayPuzzleId() => TodayIstanbul().ToString("yyyyMMdd");

    // puzzleId + Salt -> SHA256 -> int -> index -> Solutions[index]
    public async Task<string> PickSolutionAsync(string puzzleId)
    {
        await _dict.WarmupAsync();
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(puzzleId + "|" + Salt));
        var idx = Math.Abs(BitConverter.ToInt32(bytes, 0)) % _dict.Solutions.Count;
        return _dict.Solutions[idx];
    }
}
