/** Satu sumber token desain untuk semua halaman Statify. */
module.exports = {
  content: ["./*_desktop/index.html", "./partials/*.html", "./assets/js/*.js"],
  theme: {
    extend: {
      colors: {
        // Warna dan font mengikuti statify-design-tokens.css (tema putih).
        // Biru utama #2E6EE2 lolos kontras 4.7:1 di atas putih. Di atas latar biru muda
        // (primary-soft) pakai primary-deep #2459C9 untuk teks kecil.
        primary: "#2E6EE2",
        "primary-bright": "#5A95F2",
        "primary-deep": "#2459C9",
        "primary-night": "#13396E",
        "primary-soft": "#EEF4FF",
        "primary-line": "#A3C8F2",
        "primary-on-dark": "#B0D7FF",
        "on-primary": "#FFFFFF",

        // Abu gelap merek (kartu statistik, CTA gelap)
        ink: "#1A2540",
        "on-ink-muted": "#A8B8CC",

        // Kuning merek
        secondary: "#FCB040",
        "on-secondary": "#1A2540",
        "on-secondary-muted": "#6B4700",
        "secondary-container": "#FFF3C4",
        "on-secondary-container": "#8A6200",
        "secondary-wash": "#FFFBEA",

        // Oranye aksen: tertiary untuk dekorasi, tertiary-ink untuk teks
        tertiary: "#FFB650",
        "tertiary-ink": "#9A5B00",
        star: "#A86400",

        background: "#FBFCFF",
        "on-background": "#1A2540",
        surface: "#FBFCFF",
        "on-surface": "#1A2540",
        "on-surface-variant": "#3A4663",
        "surface-container-lowest": "#FFFFFF",
        "surface-container-low": "#F4F7FB",
        "surface-container": "#EDF1F7",
        "surface-container-high": "#E3E9F2",
        outline: "#8A9AB5",
        "outline-variant": "#D3DCEB",
      },
      fontFamily: {
        display: ["'Bebas Neue'", "'IBM Plex Sans'", "sans-serif"],
        sans: ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        "body-md": ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        "body-lg": ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        "label-md": ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        "headline-md": ["'Bebas Neue'", "'IBM Plex Sans'", "sans-serif"],
        "headline-lg": ["'Bebas Neue'", "'IBM Plex Sans'", "sans-serif"],
      },
      fontSize: {
        "body-sm": ["14px", { lineHeight: "20px" }],
        "label-sm": ["12px", { lineHeight: "14px", letterSpacing: "0.05em", fontWeight: "500" }],
      },
      maxWidth: { prose: "68ch" },
    },
  },
  plugins: [],
};
