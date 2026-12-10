import { Cormorant_Garamond, JetBrains_Mono, Onest } from "next/font/google";

/** Text face: Latin + Cyrillic for UZ/RU/EN. */
const onest = Onest({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-onest",
  display: "swap",
});

/** Italic accent face for display words and numerals. */
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

/** Labels, code and figures. */
const jetbrains = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const fontVariables = [onest.variable, cormorant.variable, jetbrains.variable].join(" ");
