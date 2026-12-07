import Link from "next/link";
import { AgendaiLogo } from "@/components/brand/agendai-logo";
import { getAppointmentByConfirmationToken } from "@/modules/agenda/service";
import { AppointmentConfirmationCard } from "@/components/booking/appointment-confirmation-card";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ConfirmAppointmentPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const appointment = await getAppointmentByConfirmationToken(token);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-4 py-10">
      <Link href="/" className="mb-8">
        <AgendaiLogo size="lg" />
      </Link>

      {!appointment ? (
        <Card className="w-full max-w-md shadow-md">
          <CardContent className="p-6 text-center space-y-2">
            <h1 className="text-lg font-extrabold text-[#142B4F]">
              Link de confirmação não encontrado
            </h1>
            <p className="text-xs text-[#64748B]">
              Este link pode ter expirado ou o agendamento foi removido. Entre em contato diretamente com o estabelecimento.
            </p>
          </CardContent>
        </Card>
      ) : (
        <AppointmentConfirmationCard token={token} appointment={appointment} />
      )}
    </div>
  );
}

