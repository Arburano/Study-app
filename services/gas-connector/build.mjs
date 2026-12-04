// Збирає src/gas.ts в один файл для Apps Script: IIFE + верхньорівневі функції,
// бо GAS шукає doPost/doGet/тригери серед глобальних function-декларацій.

import { copyFileSync, mkdirSync } from "node:fs";
import { build } from "esbuild";

mkdirSync("dist", { recursive: true });
await build({
  entryPoints: ["src/gas.ts"],
  bundle: true,
  format: "iife",
  globalName: "StudySync",
  target: "es2020",
  outfile: "dist/Code.js",
  footer: {
    js: [
      "function doPost(e) { return StudySync.doPost(e); }",
      "function doGet(e) { return StudySync.doGet(e); }",
      "function onSheetEdit(e) { return StudySync.onSheetEdit(e); }",
    ].join("\n"),
  },
});
copyFileSync("appsscript.json", "dist/appsscript.json");
console.log("dist/Code.js ready");
