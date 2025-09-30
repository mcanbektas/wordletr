using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ReactApp1.Core.Entities
{
    public class Word
    {
        public int Id { get; set;}
        public string Text { get; set; } = default!;
        public bool IsSolution { get; set; }
        public bool IsAllowed { get; set; }
        public int? FrequencyRank { get; set; }
        public string? Source { get; set; }
        public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    }
}
