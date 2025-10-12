import { createCheckoutSession } from "./actions";
import plans from "./plans-test.json";
import { createServer } from "@/lib/supabase/server";

async function getActivePlan() {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_active_plan");
  if (error) throw error;
  return data?.[0] ?? null;
}

export default async function Page() {
  const activePlan = await getActivePlan();

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <section className="bg-white rounded-2xl shadow p-6 flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Tu plan actual:{" "}
              <span className="text-indigo-600">
                {activePlan?.plan_name || "Sin plan activo"}
              </span>
            </h1>
            {activePlan ? (
              <p className="text-gray-600">
                ${activePlan.monthly_price}/mes — {activePlan.support_level}
              </p>
            ) : (
              <p className="text-gray-500">
                No tienes ninguna suscripción activa.
              </p>
            )}
          </div>

          <a
            href="#planes"
            className="mt-4 md:mt-0 px-5 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
          >
            Ver planes
          </a>
        </section>

        <section id="planes">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Planes disponibles
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative bg-white rounded-2xl shadow hover:shadow-lg transition p-6 border ${
                  plan.name === activePlan?.plan_name
                    ? "border-indigo-500 ring-2 ring-indigo-200"
                    : "border-gray-200"
                }`}
              >
                {plan.name === activePlan?.plan_name && (
                  <span className="absolute top-2 right-2 bg-indigo-600 text-white text-xs px-2 py-1 rounded-full">
                    Actual
                  </span>
                )}

                <h3 className="text-xl font-bold text-gray-800">{plan.name}</h3>
                <p className="text-gray-600 mt-1">{plan.description}</p>

                <div className="mt-4">
                  <p className="text-3xl font-bold text-indigo-600">
                    ${plan.monthly_price}
                    <span className="text-base text-gray-500 font-normal">
                      /mes
                    </span>
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {plan.support_level}
                  </p>
                </div>

                <form action={createCheckoutSession}>
                  <input
                    type="hidden"
                    name="priceId"
                    value={plan.stripe_price_id ?? ""}
                  />
                  <button
                    type="submit"
                    disabled={plan.name === activePlan?.plan_name}
                    className={`mt-6 w-full py-2 rounded-lg font-semibold ${
                      plan.name === activePlan?.plan_name
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-indigo-600 text-white hover:bg-indigo-700"
                    }`}
                  >
                    {plan.name === activePlan?.plan_name
                      ? "Plan actual"
                      : "Mejorar plan"}
                  </button>
                </form>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
