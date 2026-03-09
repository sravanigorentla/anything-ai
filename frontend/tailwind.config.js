/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#020617',
                foreground: '#f8fafc',
                primary: {
                    DEFAULT: '#3b82f6',
                    hover: '#2563eb',
                },
                secondary: '#1e293b',
                accent: '#0f172a',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
