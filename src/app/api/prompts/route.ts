import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const promptsDir = path.join(process.cwd(), "prompts");
    const sutradhar = fs.readFileSync(path.join(promptsDir, "sutradhar.md"), "utf-8");
    const karyakarta = fs.readFileSync(path.join(promptsDir, "karyakarta.md"), "utf-8");
    const nuksdaar = fs.readFileSync(path.join(promptsDir, "nuksdaar.md"), "utf-8");

    return NextResponse.json({ sutradhar, karyakarta, nuksdaar });
  } catch {
    return NextResponse.json(
      { error: "Failed to load prompts" },
      { status: 500 }
    );
  }
}
