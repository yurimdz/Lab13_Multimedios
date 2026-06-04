import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { styleText } from "node:util";
import { exit } from "node:process";
import { basename } from "node:path";

const showUsage = () => {
  const script = basename(process.argv[1]);
  console.log(`
${styleText("bold", "Uso:")}
  node ${script} --file <ruta> [--output <ruta>]
  node ${script} -f <ruta> [-o <ruta>]

${styleText("bold", "Opciones:")}
  ${styleText("cyan", "-f, --file   <ruta>")}   Ruta del archivo de texto a analizar (obligatorio)
  ${styleText("cyan", "-o, --output <ruta>")}   Ruta del archivo donde guardar el resumen (opcional)
  ${styleText("cyan", "-h, --help")}             Muestra este mensaje y finaliza

${styleText("bold", "Ejemplos:")}
  node ${script} --file texto.txt
  node ${script} -f texto.txt -o resumen.txt
`);
};

let values;
try {
  ({ values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      file:   { type: "string",  short: "f" },
      output: { type: "string",  short: "o" },
      help:   { type: "boolean", short: "h" },
    },
    strict: true,
  }));
} catch (err) {
  console.error(styleText("red", `Error de parámetros: ${err.message}`));
  showUsage();
  exit(0);
}

if (values.help || !values.file) {
  showUsage();
  exit(0);
}

let content;
try {
  content = readFileSync(values.file, "utf8");
} catch (err) {
  console.error(styleText("red", `No se pudo leer "${values.file}": ${err.message}`));
  exit(1);
}

const lines   = content.split("\n").length;
const words   = content.trim() === "" ? 0 : content.trim().split(/\s+/).length;
const chars   = content.length;

console.log();
console.log(styleText("bold", `Análisis de: ${styleText(["bold", "cyan"], values.file)}`));
console.log(styleText("dim",  "─".repeat(40)));
console.log(`  ${styleText("yellow", "Líneas:    ")} ${styleText("white", String(lines).padStart(8))}`);
console.log(`  ${styleText("yellow", "Palabras:  ")} ${styleText("white", String(words).padStart(8))}`);
console.log(`  ${styleText("yellow", "Caracteres:")} ${styleText("white", String(chars).padStart(8))}`);
console.log(styleText("dim",  "─".repeat(40)));
console.log();

if (values.output) {
  const now     = new Date().toLocaleString("es-CR");
  const summary =
    `Análisis de archivo: ${values.file}\n` +
    `Fecha: ${now}\n` +
    `${"─".repeat(40)}\n` +
    `Líneas:     ${lines}\n` +
    `Palabras:   ${words}\n` +
    `Caracteres: ${chars}\n`;

  try {
    writeFileSync(values.output, summary, "utf8");
    console.log(styleText("green", `✔ Resumen guardado en "${values.output}"`));
    console.log();
  } catch (err) {
    console.error(styleText("red", `No se pudo escribir "${values.output}": ${err.message}`));
    exit(1);
  }
}