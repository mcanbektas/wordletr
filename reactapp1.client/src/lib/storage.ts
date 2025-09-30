type SavedState = {
    guesses: string[];
    marks: ("correct" | "present" | "absent")[][];
    hardMode?: boolean;
    ts?: number;
};

const KEY = (pid: string) => `wordletr:${pid}`;

export const loadState = (puzzleId: string): SavedState | null => {
    try {
        const raw = localStorage.getItem(KEY(puzzleId));
        return raw ? JSON.parse(raw) : null;
    } catch {                    // <-- parametre yok
        return null;
    }
};

export const saveState = (puzzleId: string, state: SavedState) => {
    try {
        localStorage.setItem(KEY(puzzleId), JSON.stringify(state));
    } catch {                    // <-- parametre yok, boþ deðil
        // kotalar / gizlilik modunda yazýlamayabilir: yok say
        void 0;
    }
};

export const clearOldStates = () => {
    const now = Date.now();
    for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) ?? "";
        if (!k.startsWith("wordletr:")) continue;
        try {
            const v = JSON.parse(localStorage.getItem(k) ?? "{}");
            if (v?.ts && now - v.ts > 30 * 24 * 60 * 60 * 1000) {
                localStorage.removeItem(k);
            }
        } catch {                  // <-- parametre yok, boþ deðil
            // bozuk JSON vs. durumlarýný yok say
            void 0;
        }
    }
};
