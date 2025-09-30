import React from "react";

export type KeyState = "correct" | "present" | "absent" | undefined;

const ROW1 = ["E", "R", "T", "Y", "U", "I", "O", "P", "Ğ", "Ü"];
const ROW2 = ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ş", "İ"];
const ROW3 = ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "Ö", "Ç", "⌫"];

export type KeyboardProps = {
    onKey: (key: string) => void;
    states: Record<string, KeyState>; // harf -> durum
};

export default function Keyboard({ onKey, states }: KeyboardProps) {
    const renderKey = (k: string) => {
        const state = states[k]; // "correct" | ...
        const cls = "key" + (k === "ENTER" || k === "⌫" ? " large" : "") + (state ? ` ${state}` : "");
        return (
            <button key={k} className={cls} onClick={() => onKey(k)} aria-label={k}>
                {k}
            </button>
        );
    };

    return (
        <div className="keyboard">
            <div className="krow">{ROW1.map(renderKey)}</div>
            <div className="krow">{ROW2.map(renderKey)}</div>
            <div className="krow">{ROW3.map(renderKey)}</div>
        </div>
    );
}
