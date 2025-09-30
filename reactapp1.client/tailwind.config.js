/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    theme: {
        extend: {
            colors: {
                brand: {
                    bg: "#121213",
                    tile: "#3a3a3c",
                    text: "#d7dadc",
                    absent: "#3a3a3c",
                    present: "#c9b458",
                    correct: "#6aaa64",
                    key: "#818384",
                    keyText: "#ffffff",
                },
            },
            boxShadow: {
                tile: "inset 0 -1px 0 0 rgba(255,255,255,0.1)",
            },
            keyframes: {
                pop: { "0%": { transform: "scale(1)" }, "50%": { transform: "scale(1.08)" }, "100%": { transform: "scale(1)" } },
                flipIn: { "0%": { transform: "rotateX(0)" }, "50%": { transform: "rotateX(90deg)" }, "100%": { transform: "rotateX(0)" } },
                shake: {
                    "10%, 90%": { transform: "translateX(-1px)" },
                    "20%, 80%": { transform: "translateX(2px)" },
                    "30%, 50%, 70%": { transform: "translateX(-4px)" },
                    "40%, 60%": { transform: "translateX(4px)" },
                },
            },
            animation: {
                pop: "pop .12s ease-in-out",
                shake: "shake .35s ease-in-out",
            },
        },
    },
    plugins: [],
}
