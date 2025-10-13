
import { Button } from "@/components/ui/button";
import { createCheckoutSession, cancelSubscription, getInvoices } from "./actions";
import plans from "./plans-test.json";
import { createServer } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { AlertCircle,  } from "lucide-react";

async function getActivePlan() {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_active_plan");
  if (error) throw error;
  return data?.[0] ?? null;
}

export default async function Page() {
  const activePlan = await getActivePlan();
  const invoices = await getInvoices(); // 👈 nuevo

  

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* 🧾 Plan actual */}
        <section className="bg-white rounded-2xl shadow p-6 flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Tu plan actual:{" "}
              <span className="text-primary">{activePlan?.plan_name}</span>
            </h1>

            {activePlan && activePlan?.plan_name !== "Free" ? (
              <>
                <p className="text-gray-600 mt-1">
                  💰 ${activePlan.monthly_price}/mes —{" "}
                  {activePlan.support_level}
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  {activePlan.status === "active" &&
                    !activePlan.canceled_at && (
                      <>
                        Renovación automática:{" "}
                        {activePlan.current_period_end
                          ? format(
                              new Date(activePlan.current_period_end),
                              "PPP",
                              { locale: es }
                            )
                          : "—"}
                      </>
                    )}

                  {activePlan.status === "active" && activePlan.canceled_at && (
                    <>
                      Plan cancelado — termina el{" "}
                      {activePlan.current_period_end
                        ? format(
                            new Date(activePlan.current_period_end),
                            "PPP",
                            { locale: es }
                          )
                        : "—"}
                    </>
                  )}

                  {activePlan.status === "canceled" && (
                    <>
                      Plan finalizado el{" "}
                      {activePlan.canceled_at
                        ? format(new Date(activePlan.canceled_at), "PPP", {
                            locale: es,
                          })
                        : "—"}
                    </>
                  )}
                </p>
                <p className="text-gray-500 text-sm">
                  Estado:{" "}
                  <span
                    className={`font-medium ${
                      activePlan.status === "active"
                        ? "text-green-600"
                        : "text-yellow-600"
                    }`}
                  >
                    {activePlan.status}
                  </span>
                </p>
              </>
            ) : (
              <p className="text-gray-500">
                No tienes ninguna suscripción activa.
              </p>
            )}
          </div>

          {/* Botones de acción */}
          <div className="flex flex-col md:flex-row gap-2 mt-4 md:mt-0">
            <Button variant="outline">Ver uso</Button>

            {activePlan &&
              !activePlan?.canceled_at &&
              activePlan?.plan_name !== "Free" && (
                <form action={cancelSubscription}>
                  <Button
                    variant="destructive"
                    type="submit"
                    className="w-full md:w-auto"
                  >
                    Cancelar plan
                  </Button>
                </form>
              )}
          </div>
        </section>

        {invoices === null || invoices.length === 0 ? (
          <p className="text-gray-500">Aún no tienes facturas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-gray-600">Fecha</th>
                  <th className="px-4 py-2 text-left text-gray-600">Monto</th>
                  <th className="px-4 py-2 text-left text-gray-600">Estado</th>
                  <th className="px-4 py-2 text-left text-gray-600">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoices &&
                  invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="px-4 py-2">
                        {inv.created
                          ? format(new Date(inv.created), "PPP", { locale: es })
                          : "—"}
                      </td>
                      <td className="px-4 py-2">
                        ${inv.amount_paid.toFixed(2)} {inv.currency}
                      </td>
                      <td className="px-4 py-2 capitalize">
                        {inv.status === "paid" && (
                          <span className="text-green-600 font-medium">
                            Pagada
                          </span>
                        )}
                        {inv.status === "open" && (
                          <span className="text-yellow-600 font-medium">
                            Pendiente
                          </span>
                        )}
                        {inv.status === "uncollectible" && (
                          <span className="text-red-600 font-medium">
                            Fallida
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2 flex gap-2">
                        {inv.hosted_invoice_url && (
                          <a
                            href={inv.hosted_invoice_url}
                            target="_blank"
                            className="text-blue-600 hover:underline"
                          >
                            Ver factura
                          </a>
                        )}
                        {inv.invoice_pdf && (
                          <a
                            href={inv.invoice_pdf}
                            target="_blank"
                            className="text-gray-600 hover:underline"
                          >
                            Descargar PDF
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 💳 Planes disponibles */}
        <section id="planes">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Planes disponibles
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan) => {
              if (plan.name === "Free") return null;

              const isCurrentPlan =
                plan.name.toLowerCase() ===
                activePlan?.plan_name?.toLowerCase();

              const isUpgrade =
                activePlan &&
                plan.monthly_price > (activePlan.monthly_price ?? 0);

              const isDowngrade =
                activePlan &&
                plan.monthly_price < (activePlan.monthly_price ?? 0);

              return (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl border shadow-sm hover:shadow-lg transition-all p-6 ${
                    isCurrentPlan ? "border-green-500" : "border-gray-200"
                  }`}
                >
                  {isCurrentPlan && (
                    <Badge className="absolute top-4 right-4 bg-green-500 text-white">
                      Actual
                    </Badge>
                  )}

                  <h3 className="text-xl font-bold">{plan.name}</h3>
                  <p className="text-gray-600 mt-1">{plan.description}</p>

                  <div className="mt-4">
                    <p className="text-3xl font-bold">
                      ${plan.monthly_price}
                      <span className="text-base font-normal">/mes</span>
                    </p>
                    <p className="text-sm mt-1">{plan.support_level}</p>
                  </div>

                  <form action={createCheckoutSession}>
                    <input
                      type="hidden"
                      name="priceId"
                      value={plan.stripe_price_id ?? ""}
                    />

                    {!isCurrentPlan && (
                      <Button
                        type="submit"
                        disabled={isCurrentPlan}
                        className="mt-6 w-full py-2 rounded-lg"
                      >
                        {isCurrentPlan
                          ? "Plan actual"
                          : isUpgrade
                            ? "Mejorar plan"
                            : isDowngrade
                              ? "Cambiar a plan menor"
                              : "Seleccionar"}
                      </Button>
                    )}
                  </form>

                  {/* Mostrar aviso de prorrateo si hay upgrade */}
                  {isUpgrade && (
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Se aplicará prorrateo
                      automático.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
