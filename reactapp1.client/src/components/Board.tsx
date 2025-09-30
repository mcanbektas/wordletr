import React from "react";
import { useGame } from "../store/game";

const Box: React.FC<{ ch?: string; mark?: string }> = ({ ch = "", mark }) => {
    const base = "w-12 h-12 sm:w-14 sm:h-14 grid place-items-center rounded border text-lg font-semibold";
    const m =
        mark === "correct" ? "bg-green-600 text-white border-green-600" :
            mark === "present" ? "bg-yellow-500 text-white border-yellow-500" :
                mark === "absent" ? "bg-gray-600 text-white border-gray-600" :
                    "border-gray-500 text-white";
    return <div className={`${base} ${m}`}>{ch.toUpperCase()}</div>;
};

export default function Board() {
    const { rows, marks, attempt, current, length } = useGame();
    return (
        <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, r) => {
                const row = rows[r] ?? "";
                const display = r === attempt ? (row ? row : current) : row;
                const rowMarks = r === attempt ? [] : (marks[r] ?? []);
                return (
                    <div key={r} className="flex gap-2 justify-center">
                        {Array.from({ length }).map((__, c) => (
                            <Box
                                key={c}
                                ch={display[c] ?? ""}
                                mark={rowMarks[c]}
                            />
                        ))}
                    </div>
                );
            })}
        </div>
    );
}
