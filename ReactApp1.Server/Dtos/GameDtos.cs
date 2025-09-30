namespace ReactApp1.Server.Dtos;

public record TodayResponse(string PuzzleId, int Length);
public record GuessRequest(string PuzzleId, string Guess);
public record GuessResponse(string[] Marks, bool IsWin, int Length);
