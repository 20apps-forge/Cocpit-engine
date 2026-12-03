import { createEngine } from "@cocpit/core";
import config from "../../../cocpit.config";

const engine = createEngine({ config });

export async function GET(req: Request) {
  return engine.fetch(req);
}
export async function POST(req: Request) {
  return engine.fetch(req);
}
export async function PUT(req: Request) {
  return engine.fetch(req);
}
export async function PATCH(req: Request) {
  return engine.fetch(req);
}
export async function DELETE(req: Request) {
  return engine.fetch(req);
}
export async function HEAD(req: Request) {
  return engine.fetch(req);
}

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
