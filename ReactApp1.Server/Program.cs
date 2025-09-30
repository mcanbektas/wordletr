using Microsoft.EntityFrameworkCore;
using ReactApp1.Infrastructure.Data;
using ReactApp1.Server.Dtos;
using ReactApp1.Server.Services;

var builder = WebApplication.CreateBuilder(args);

// --- Services ---
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// EF Core (SQLite)
var cs = builder.Configuration.GetConnectionString("Default") ?? "Data Source=wordletr.db";
builder.Services.AddDbContext<AppDb>(opt => opt.UseSqlite(cs));

// Seeder (app start'ta TXT -> DB)
builder.Services.AddHostedService<WordSeeder>();

// Oyun servisleri
builder.Services.AddScoped<DictionaryService>();
builder.Services.AddSingleton<ScoringService>();
builder.Services.AddScoped<PuzzleService>();

// CORS (Vite 5173)
builder.Services.AddCors(opt =>
{
    opt.AddPolicy("frontend", p =>
        p.WithOrigins("http://localhost:5173", "https://localhost:5173")
         .AllowAnyHeader()
         .AllowAnyMethod()
         .AllowCredentials());
});

var app = builder.Build();

// --- DB migrate + sözlüðü ýsýt (opsiyonel ama faydalý) ---
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDb>();
    db.Database.Migrate();

    var dict = scope.ServiceProvider.GetRequiredService<DictionaryService>();
    await dict.WarmupAsync();
}

// --- Static files (ileride wwwroot kullanýrsak) ---
app.UseDefaultFiles();
app.UseStaticFiles();

// --- Swagger ---
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// CORS: endpoint’lerden ÖNCE
app.UseCors("frontend");

app.UseAuthorization();

// --- Debug endpoints ---
app.MapGet("/debug/words/count", async (AppDb db) => await db.Words.CountAsync());

app.MapGet("/debug/words/solutions/count", async (DictionaryService dict) =>
{
    await dict.WarmupAsync();
    return Results.Ok(new { count = dict.Solutions.Count });
});

app.MapGet("/debug/words/is-allowed", async (string word, DictionaryService dict) =>
{
    await dict.WarmupAsync();
    return Results.Ok(new { word, allowed = dict.IsAllowed(word) });
});

// --- Game API ---
app.MapGet("/api/game/today", (PuzzleService p) =>
{
    var id = p.TodayPuzzleId();
    return Results.Ok(new TodayResponse(id, 5));
});

app.MapPost("/api/game/guess", async (GuessRequest req, DictionaryService dict, PuzzleService p, ScoringService s) =>
{
    if (string.IsNullOrWhiteSpace(req.PuzzleId) || string.IsNullOrWhiteSpace(req.Guess))
        return Results.BadRequest("PuzzleId ve Guess zorunludur.");

    var g = ScoringService.Normalize(req.Guess.Trim());
    if (g.Length != 5) return Results.BadRequest("Kelime uzunluðu 5 olmalý.");

    await dict.WarmupAsync();
    if (!dict.IsAllowed(g)) return Results.BadRequest("Sözlükte olmayan kelime.");

    var solution = await p.PickSolutionAsync(req.PuzzleId);
    var marks = s.Score(g, solution);
    var isWin = marks.All(m => m == "correct");

    return Results.Ok(new GuessResponse(marks, isWin, 5));
});

app.MapControllers();

// Frontend build’i wwwroot’a koyarsak SPA fallback
app.MapFallbackToFile("/index.html");

app.Run();
