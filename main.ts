// Night shift duty: deliver the penguin keeper's portrait.
// The artwork ships beside this file as entry.png; running the program
// places a copy at <OUTPUT_DIR>/entry.png, defaulting to /output.
import { copyFile, mkdir, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

async function firstExisting(paths: string[]): Promise<string | null> {
  for (const candidate of paths) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return candidate;
    } catch {
      // Not there; try the next location the keeper might have left it.
    }
  }
  return null;
}

async function main(): Promise<void> {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const lookedIn = [join(scriptDir, "entry.png"), join(process.cwd(), "entry.png")];
  const artwork = await firstExisting(lookedIn);
  if (artwork === null) {
    throw new Error(`entry.png missing; looked in: ${lookedIn.join(", ")}`);
  }

  const destinationDir = process.env.OUTPUT_DIR ?? "/output";
  await mkdir(destinationDir, { recursive: true });

  const destination = join(destinationDir, "entry.png");
  await copyFile(artwork, destination);

  const { size } = await stat(destination);
  console.log(`Lamp lit: ${destination} (${size} bytes)`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
