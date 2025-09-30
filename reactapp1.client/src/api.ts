import axios from "axios";

const api = axios.create({
    baseURL: "https://localhost:7162", // backend burada çalýþýyor
});

export type TodayResponse = { puzzleId: string; length: number };
export type GuessRequest = { puzzleId: string; guess: string };
export type GuessResponse = { marks: string[]; isWin: boolean; length: number };

export const getToday = async () =>
    (await api.get<TodayResponse>("/api/game/today")).data;

export const postGuess = async (body: GuessRequest) =>
    (await api.post<GuessResponse>("/api/game/guess", body)).data;

export default api;
