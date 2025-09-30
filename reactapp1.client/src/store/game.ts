import { create } from "zustand";
import { getToday, postGuess, type GuessResponse } from "../api";

/** Axios vari hata yapýsý – any YOK */
type AxiosLike = {
    isAxiosError?: boolean;
    response?: { data?: unknown };
    message?: string;
};

function getErrorMessage(err: unknown): string {
    if (typeof err === "string") return err;

    if (err && typeof err === "object") {
        const e = err as AxiosLike;

        // Axios benzeri hata
        if (e.isAxiosError) {
            const data = e.response?.data;
            if (typeof data === "string") return data;
            if (typeof e.message === "string") return e.message;
            return "Bilinmeyen hata";
        }

        // Genel Error { message }
        if ("message" in e && typeof e.message === "string") {
            return e.message;
        }
    }

    if (err instanceof Error) return err.message;
    return String(err);
}

type Status = "idle" | "playing" | "win" | "lose";

type GameState = {
    puzzleId: string;
    length: number;
    attempt: number;
    rows: string[];
    marks: string[][];
    current: string;
    status: Status;
    loading: boolean;
    error?: string;

    init: () => Promise<void>;
    type: (ch: string) => void;
    backspace: () => void;
    submit: () => Promise<void>;
    reset: () => void;
};

export const useGame = create<GameState>((set, get) => ({
    puzzleId: "",
    length: 5,
    attempt: 0,
    rows: Array(6).fill(""),
    marks: Array(6).fill([]),
    current: "",
    status: "idle",
    loading: false,

    init: async () => {
        set({ loading: true, error: undefined });
        try {
            const t = await getToday();
            set({
                puzzleId: t.puzzleId,
                length: t.length,
                status: "playing",
                attempt: 0,
                rows: Array(6).fill(""),
                marks: Array(6).fill([]),
                current: "",
            });
        } catch (e: unknown) {
            set({ error: getErrorMessage(e) });
        } finally {
            set({ loading: false });
        }
    },

    type: (ch: string) => {
        const { status, current, length } = get();
        if (status !== "playing") return;
        if (current.length >= length) return;
        set({ current: current + ch.toLowerCase() });
    },

    backspace: () => {
        const { status, current } = get();
        if (status !== "playing") return;
        set({ current: current.slice(0, -1) });
    },

    submit: async () => {
        const s = get();
        if (s.status !== "playing") return;
        if (s.current.length !== s.length) return;

        set({ loading: true, error: undefined });
        try {
            const resp: GuessResponse = await postGuess({
                puzzleId: s.puzzleId,
                guess: s.current,
            });

            const rows = [...s.rows];
            const marks = [...s.marks];
            rows[s.attempt] = s.current;
            marks[s.attempt] = resp.marks;

            const isWin = resp.isWin;
            const attempt = s.attempt + 1;
            const status: Status = isWin ? "win" : attempt >= 6 ? "lose" : "playing";

            set({ rows, marks, attempt, current: "", status });
        } catch (e: unknown) {
            set({ error: getErrorMessage(e) });
        } finally {
            set({ loading: false });
        }
    },

    reset: () =>
        set({
            attempt: 0,
            rows: Array(6).fill(""),
            marks: Array(6).fill([]),
            current: "",
            status: "playing",
            error: undefined,
        }),
}));
