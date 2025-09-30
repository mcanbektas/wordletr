using System.Globalization;

namespace ReactApp1.Server.Services;

public class ScoringService
{
    private static readonly CultureInfo Tr = new("tr-TR");
    public static string Normalize(string s) => s.ToLower(Tr);

    // Wordle puanlama – çift harfleri doğru sayar
    public string[] Score(string guessRaw, string solutionRaw)
    {
        var guess = Normalize(guessRaw);
        var solution = Normalize(solutionRaw);
        if (guess.Length != solution.Length) throw new ArgumentException("Length mismatch");

        var n = solution.Length;
        var marks = new string[n];
        var freq = new Dictionary<char, int>();

        // 1. tur: doğru yerdekiler
        for (int i = 0; i < n; i++)
        {
            var ch = solution[i];
            if (!freq.ContainsKey(ch)) freq[ch] = 0;
            freq[ch]++;
            if (guess[i] == ch) { marks[i] = "correct"; freq[ch]--; }
        }
        // 2. tur: present/absent
        for (int i = 0; i < n; i++)
        {
            if (marks[i] == "correct") continue;
            var g = guess[i];
            if (freq.TryGetValue(g, out var c) && c > 0) { marks[i] = "present"; freq[g]--; }
            else marks[i] = "absent";
        }
        return marks;
    }
}