import terser from "@rollup/plugin-terser";
import typescript from "@rollup/plugin-typescript";
import {dts} from "rollup-plugin-dts";
export default {
  external: ["break_eternity.js"],
  input: "src/index.ts",
  plugins: [typescript()],
  output: [
    {
      file: "dist/eternal_notations.js",
      format: "umd",
      name: "EternalNotations",
      globals: { "break_eternity.js": "Decimal" },
    },
    {
      file: "dist/eternal_notations.cjs.js",
      format: "cjs",
    },
    {
      file: "dist/eternal_notations.esm.js",
      format: "es",
    },
    {
      file: "dist/eternal_notations.min.js",
      format: "iife",
      name: "EternalNotations",
      globals: { "break_eternity.js": "Decimal" },
      plugins: [terser()],
    },
    {
      file: "dist/eternal_notations.d.ts",
      plugins: [dts()]
    }
  ],
};
