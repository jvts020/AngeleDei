import { iconeApp } from "@/lib/icone-app";

// Ícone do app instalável (manifest.ts).
export function GET() {
  return iconeApp(512, true);
}
