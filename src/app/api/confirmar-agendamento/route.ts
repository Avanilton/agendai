import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { respondToAppointmentConfirmation } from "@/modules/agenda/service";

const confirmSchema = z.object({
  token: z.string().trim().min(10, "Token inválido."),
  decision: z.enum(["confirmed", "declined"]),
  reason: z.string().trim().max(300).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = confirmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const res = await respondToAppointmentConfirmation(parsed.data);
    return NextResponse.json({ success: true, data: res });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível registrar sua resposta.",
      },
      { status: 400 }
    );
  }
}

