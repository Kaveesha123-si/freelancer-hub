/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#ffffff',
                surface: '#f5f5f5',
                primary: '#1dbf73',
                primaryHover: '#19a463',
                secondary: '#000000',
                accent: '#ffb33e',
                danger: '#ef4444',
                textMain: '#404145',
                textDark: '#222325',
                textMuted: '#7a7d85',
                border: '#e4e5e7',
                fiverrDark: '#0a0a0f'
            },
            fontFamily: {
                sans: ['"Inter"', 'sans-serif'],
                display: ['"Inter"', 'sans-serif'],
                cursive: ['"Pacifico"', 'cursive'],
            },
            boxShadow: {
                'card': '0 0.14px 2.29266px rgba(0,0,0,.032), 0 0.37px 5.33px rgba(0,0,0,.048), 0 0.9px 10.1px rgba(0,0,0,.06), 0 3px 24px rgba(0,0,0,.08)',
            }
        },
    },
    plugins: [],
}
