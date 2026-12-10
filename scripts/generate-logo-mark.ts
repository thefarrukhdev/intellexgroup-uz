/**
 * Writes the static SVG of the brand globe (favicon, social cards, print) from
 * the same geometry the animated canvas uses.
 *
 *   bun run logo:generate
 */
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { GLOBE, globeDots } from "../src/components/brand/globe-geometry";

const SIZE = 64;
const OUTPUT = fileURLToPath(new URL("../public/images/logo-mark.svg", import.meta.url));

const fixed = (value: number) => Number(value.toFixed(2));

const ellipses = globeDots(SIZE, GLOBE.restRotationY).map((dot) => {
  const degrees = fixed((dot.angle * 180) / Math.PI);
  return (
    `<ellipse cx="${fixed(dot.cx)}" cy="${fixed(dot.cy)}" rx="${fixed(dot.rx)}" ry="${fixed(dot.ry)}" ` +
    `transform="rotate(${degrees} ${fixed(dot.cx)} ${fixed(dot.cy)})" ` +
    `fill="rgb(${dot.r} ${dot.g} ${dot.b})" fill-opacity="${fixed(dot.alpha)}"/>`
  );
});

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="INTELLEX">` +
  `${ellipses.join("")}</svg>\n`;

await writeFile(OUTPUT, svg);
console.log(`Wrote ${OUTPUT} (${ellipses.length} dots, ${svg.length} bytes)`);
