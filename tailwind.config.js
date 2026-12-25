/** Satu sumber token desain untuk semua halaman Statify. */
module.exports = {
  content: ["./*_desktop/index.html", "./partials/*.html", "./assets/js/*.js"],
  theme: {
    extend: {
      colors: {
        // Biru utama. #2C68B8 lolos kontras 5.6:1 untuk teks dan tombol;
        // #3E83DB (biru lama) hanya untuk elemen dekoratif besar.
        primary: "#2C68B8",
        "primary-bright": "#3E83DB",
        "primary-deep": "#1A4F96",
        "primary-night": "#13396E",
        "primary-soft": "#EBF3FF",
        "primary-line": "#A3C8F2",
        "primary-on-dark": "#B0D7FF",
        "on-primary": "#FFFFFF",

        // Abu gelap merek (kartu statistik, CTA gelap)
        ink: "#2D2E31",
        "on-ink-muted": "#A8B8CC",

        // Kuning merek
        secondary: "#FFD54F",
        "on-secondary": "#2D2E31",
        "on-secondary-muted": "#6B4700",
        "secondary-container": "#FFF3C4",
        "on-secondary-container": "#8A6200",
        "secondary-wash": "#FFFBEA",

        // Oranye aksen: tertiary untuk dekorasi, tertiary-ink untuk teks
        tertiary: "#FFB650",
        "tertiary-ink": "#9A5B00",
        star: "#A86400",

        background: "#FDFDFD",
        "on-background": "#1A1A1A",
        surface: "#FDFDFD",
        "on-surface": "#1A1A1A",
        "on-surface-variant": "#4A4F5A",
        "surface-container-lowest": "#FFFFFF",
        "surface-container-low": "#F4F7FB",
        "surface-container": "#EDF1F7",
        "surface-container-high": "#E3E9F2",
        outline: "#8A9AB5",
        "outline-variant": "#CDD5E0",
      },
      fontFamily: {
        manrope: ["Manrope", "system-ui", "sans-serif"],
        sans: ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        "body-md": ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        "body-lg": ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        "label-md": ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        "headline-md": ["Manrope", "system-ui", "sans-serif"],
        "headline-lg": ["Manrope", "system-ui", "sans-serif"],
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
