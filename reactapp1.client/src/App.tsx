import { useEffect, useMemo, useState } from "react";
import { getToday, postGuess, type GuessResponse, type TodayResponse } from "./api";
import Keyboard from "./components/Keyboard";
import type { KeyState } from "./components/Keyboard";


// tek tip
type Mark = "correct" | "present" | "absent" | undefined;

const ROWS = 6;
const COLS = 5;

export default function App() {
    const [puzzle, setPuzzle] = useState<TodayResponse | null>(null);
    const [board, setBoard] = useState<string[][]>(() =>
        Array.from({ length: ROWS }, () => Array(COLS).fill(""))
    );
    const [marks, setMarks] = useState<Mark[][]>(() =>
        Array.from({ length: ROWS }, () => Array(COLS).fill(undefined))
    );
    const [row, setRow] = useState(0);
    const [col, setCol] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [win, setWin] = useState(false);

    // bugünün oyunu
    useEffect(() => {
        getToday()
            .then(setPuzzle)
            .catch(() => setError("Sunucuya bağlanılamadı"));
    }, []);

    // klavye renkleri (harf -> en iyi durum)
    const keyStates: Record<string, KeyState> = useMemo(() => {
        const map: Record<string, KeyState> = {};
        const rank = (s?: KeyState) =>
            s === "correct" ? 3 : s === "present" ? 2 : s === "absent" ? 1 : 0;
        for (let r = 0; r < row; r++) {
            for (let c = 0; c < COLS; c++) {
                const ch = board[r][c]?.toUpperCase();
                const mk = marks[r][c];
                if (!ch) continue;
                if (rank(mk) > rank(map[ch])) map[ch] = mk;
            }
        }
        return map;
    }, [board, marks, row]);

    // fiziksel klavye desteği
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (win) return;
            if (/^[a-zA-ZğüşöçıİĞÜŞÖÇ]$/.test(e.key)) onPress(e.key.toUpperCase());
            else if (e.key === "Enter") onPress("ENTER");
            else if (e.key === "Backspace") onPress("⌫");
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [row, col, board, win, puzzle]);

    const onPress = (k: string) => {
        setError(null);
        if (win || !puzzle) return;

        if (k === "ENTER") {
            if (col < COLS) return setError("Eksik harf");
            submit();
            return;
        }
        if (k === "⌫") {
            if (col === 0) return;
            const next = board.map(r => r.slice());
            next[row][col - 1] = "";
            setBoard(next);
            setCol(col - 1);
            return;
        }

        if (col >= COLS) return;
        const next = board.map(r => r.slice());
        next[row][col] = k;
        setBoard(next);
        setCol(col + 1);
    };

    const submit = async () => {
        if (!puzzle) return;
        const guess = board[row].join("");
        try {
            const res: GuessResponse = await postGuess({
                puzzleId: puzzle.puzzleId,
                guess,
            });
            const newMarks = marks.map(r => r.slice());
            newMarks[row] = res.marks as Mark[];
            setMarks(newMarks);

            const won = res.isWin;
            if (won) setWin(true);
            else if (row + 1 < ROWS) {
                setRow(row + 1);
                setCol(0);
            } else {
                setError("Bitti! Yarın yine gel 😊");
            }
        } catch (e: unknown) {
            setError("Sözlükte yok veya sunucu hatası");
        }
    };

    return (
        <div className="page">
            <div className="container">
                <div className="title">Wordle TR</div>
                {puzzle && (
                    <div style={{ textAlign: "center", opacity: .6, fontSize: 13 }}>
                        PuzzleId: {puzzle.puzzleId}
                    </div>
                )}

                {/* TAHTA */}
                <div className="board">
                    {board.map((r, ri) => (
                        <div className="row" key={ri}>
                            {r.map((ch, ci) => {
                                const state: Mark = marks[ri][ci];
                                const cls = `tile${state ? " " + state : ""}`;
                                return (
                                    <div className={cls} key={ci}>
                                        {ch}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>

                {/* HATA / BİLGİ */}
                {error && (
                    <div style={{ color: "#ff8b8b", textAlign: "center", marginBottom: 8 }}>
                        {error}
                    </div>
                )}
                {win && (
                    <div style={{ color: "#7dd97d", textAlign: "center", marginBottom: 8 }}>
                        Tebrikler! 🎉
                    </div>
                )}

                {/* KLAVYE */}
                <Keyboard onKey={onPress} states={keyStates} />
            </div>
        </div>
    );
}
