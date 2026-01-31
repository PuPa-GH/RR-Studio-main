import type { Config } from 'tailwindcss'

const config: Config = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Dark premium palette based on screenshot (Dark blue/slate)
                'dark-bg': '#020617',      // Slate 950 (Was 900)
                'dark-surface': '#0f172a', // Slate 900 (Was 800)
                'dark-panel': '#1e293b',   // Slate 800 (New - for Editors)
                'dark-border': '#334155',  // Slate 700
                'brand-primary': '#3b82f6', // Blue 500
                'brand-secondary': '#64748b', // Slate 500
                'text-primary': '#f8fafc', // Slate 50
                'text-secondary': '#94a3b8', // Slate 400
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'gradient-conic':
                    'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
            },
        },
    },
    plugins: [],
}
export default config
