"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { AlertTriangle, Calendar, Crown, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { cancelSubscription } from "../actions";

interface Subscription {
  plan_name: string;
  status: string;
  trial_start: string | null;
  trial_end: string | null;
  current_period_end: string | null;
  canceled_at: string | null;
  last_status?: string | null;
  last_plan_name?: string | null;
  last_canceled_at?: string | null;
  monthly_price?: number | null;
}

export function SubscriptionStatusCard({
  subscription,
}: {
  subscription: Subscription;
}) {
  const now = new Date();
  const trialEnd = subscription.trial_end
    ? new Date(subscription.trial_end)
    : null;

  const isTrial =
    subscription.plan_name === "pro" &&
    ["trialing"].includes(subscription.status) &&
    trialEnd &&
    trialEnd > now;

  const isFree =
    subscription.status === "free" &&
    (!subscription.trial_end || new Date(subscription.trial_end) < now);

  const isActive =
    subscription.status === "active" &&
    !isTrial &&
    (!subscription.canceled_at || new Date(subscription.canceled_at) > now);

  const isPastDue = ["past_due", "unpaid"].includes(subscription.status);

  const isCanceled =
    subscription.status === "free" &&
    ["active", "trialing"].includes(subscription.last_status || "") &&
    subscription.last_plan_name !== null;

  const isScheduledCancel =
    subscription.status === "active" &&
    subscription.canceled_at &&
    new Date(subscription.canceled_at) > now;

  if (isFree) return <FreeCard subscription={subscription} />;
  if (isCanceled) return <CanceledCard subscription={subscription} />;
  if (isScheduledCancel)
    return <ScheduledCancelCard subscription={subscription} />;
  if (isPastDue) return <PastDueCard subscription={subscription} />;

  if (isTrial) return <TrialCard subscription={subscription} />;
  if (isActive) return <ActiveCard subscription={subscription} />;

  return <FreeCard subscription={subscription} />;
}

/* ------------------------------------------------------------
🟢 Free Plan
------------------------------------------------------------ */
function FreeCard({ subscription }: { subscription: Subscription }) {
  const hadPreviousPlan =
    !!subscription.last_plan_name && subscription.last_plan_name !== "free";

  return (
    <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-yellow-500" />
          <h3 className="text-lg font-semibold">Plan gratuito</h3>
        </div>
        <Badge variant="secondary">Free</Badge>
      </div>

      <p className="text-sm text-muted-foreground">
        Actualmente estás en el plan <b className="text-foreground">Free</b>.{" "}
        {!hadPreviousPlan &&
          "Actualiza a Pro para desbloquear todas las herramientas premium."}
      </p>

      {hadPreviousPlan ? (
        <div className="flex flex-col gap-1">
          <p className="text-xs text-muted-foreground">
            Tu último plan fue{" "}
            <b className="text-foreground">{subscription.last_plan_name}</b>
            {subscription.last_canceled_at && (
              <>
                {" "}
                — cancelado el{" "}
                <span className="font-medium text-foreground">
                  {format(
                    new Date(subscription.last_canceled_at),
                    "d MMM yyyy",
                    {
                      locale: es,
                    }
                  )}
                </span>
              </>
            )}
            .
          </p>
          <Button
            asChild
            size="sm"
            className="bg-green-600 hover:bg-green-700 text-white w-fit"
          >
            <Link href="/billing">
              Reactivar plan {subscription.last_plan_name}
            </Link>
          </Button>
        </div>
      ) : (
        <Button asChild size="sm">
          <Link href="/billing?plan=pro">Upgrade to Pro</Link>
        </Button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------
🟡 Trial Activo
------------------------------------------------------------ */
function TrialCard({ subscription }: { subscription: Subscription }) {
  const trialEnd = subscription.trial_end
    ? new Date(subscription.trial_end)
    : null;
  const trialEndsIn = trialEnd
    ? formatDistanceToNow(trialEnd, { locale: es, addSuffix: false })
    : null;

  return (
    <div className="relative overflow-hidden bg-card rounded-xl p-6 flex flex-col gap-5 border border-border/80">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold ">Periodo de prueba activo</h3>
        </div>
        <Badge variant="outline">Trial</Badge>
      </div>

      {/* Body */}
      {trialEnd && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Tu plan actual es{" "}
          <b className="text-foreground capitalize">{subscription.plan_name}</b>
          . La prueba finaliza el{" "}
          <b className="text-foreground">
            {format(trialEnd, "d MMM yyyy", { locale: es })}
          </b>{" "}
          ({trialEndsIn} restantes).
        </p>
      )}

      <div>
        <RainbowButton asChild>
          <Link href="/billing?plan=pro">Upgrade to Pro</Link>
        </RainbowButton>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
💳 Plan Activo
------------------------------------------------------------ */
function ActiveCard({ subscription }: { subscription: Subscription }) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const periodEnd = subscription.current_period_end
    ? new Date(subscription.current_period_end)
    : null;

  async function handleCancel() {
    toast.promise(cancelSubscription(), {
      loading: "Cancelando suscripción...",
      success: "Tu plan será cancelado al final del período actual.",
      error: "No se pudo cancelar la suscripción. Inténtalo nuevamente.",
    });
    router.refresh();
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-yellow-500" />
          <h3 className="text-lg font-semibold">Plan activo</h3>
        </div>
        <Badge>Activo</Badge>
      </div>

      <p className="text-sm text-muted-foreground">
        Estás disfrutando del plan{" "}
        <b className="text-foreground capitalize">{subscription.plan_name}</b>.
      </p>

      {periodEnd && (
        <div className="text-sm text-muted-foreground flex items-center gap-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <span>
            Próxima renovación el{" "}
            <b className="text-foreground">
              {format(periodEnd, "d MMM yyyy", { locale: es })}
            </b>
          </span>
        </div>
      )}

      <div>
        <Button
          variant="destructive"
          size="sm"
          className="w-fit"
          onClick={() => setIsOpen(true)}
        >
          Cancelar plan
        </Button>
      </div>

      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              ¿Estás seguro de cancelar tu plan?
            </AlertDialogTitle>
            <p className="space-y-2 text-sm leading-relaxed">
              <span>
                Si bajas o cancelas tu suscripción, podrías perder acceso a
                funciones premium como:
              </span>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Catálogos de más de{" "}
                  {subscription.plan_name === "pro" ? "700" : "25 000"}{" "}
                  productos
                </li>
                <li>Empleados adicionales</li>
                <li>Fotografías, credenciales QR y analíticas avanzadas</li>
              </ul>
              <span className="text-muted-foreground/80">
                Tus datos no se eliminarán, pero solo podrás usar los permitidos
                por el plan gratuito o inferior.
              </span>
            </p>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={handleCancel}
            >
              Sí, cancelar plan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ScheduledCancelCard({ subscription }: { subscription: Subscription }) {
  const cancelAt = subscription.canceled_at
    ? new Date(subscription.canceled_at)
    : null;

  return (
    <div className="bg-card border border-orange-300/40 rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <RefreshCcw className="w-5 h-5 text-orange-500" />
          <h3 className="text-lg font-semibold text-orange-600">
            Cancelación programada
          </h3>
        </div>
        <Badge variant="outline" className="border-orange-400 text-orange-500">
          Activo hasta
        </Badge>
      </div>

      {cancelAt && (
        <p className="text-sm text-muted-foreground">
          Tu plan{" "}
          <b className="text-foreground capitalize">{subscription.plan_name}</b>{" "}
          se mantendrá activo hasta el{" "}
          <b className="text-foreground">
            {format(cancelAt, "d MMM yyyy", { locale: es })}
          </b>
          . Después de esta fecha, volverás al plan Free.
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------
🔴 Plan Cancelado (ahora en Free)
------------------------------------------------------------ */
function CanceledCard({ subscription }: { subscription: Subscription }) {
  const lastCanceledAt = subscription.last_canceled_at
    ? new Date(subscription.last_canceled_at)
    : null;

  return (
    <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <RefreshCcw className="w-5 h-5 text-muted-foreground" />
          Plan cancelado
        </h3>
        <Badge variant="secondary">Cancelado</Badge>
      </div>

      <p className="text-sm text-muted-foreground">
        Actualmente estás usando el plan{" "}
        <b className="text-foreground capitalize">
          {subscription.plan_name || "Free"}
        </b>
        .
      </p>

      {subscription.last_plan_name && (
        <div className="text-sm text-muted-foreground space-y-1">
          <p>
            Tu último plan fue{" "}
            <b className="text-foreground">{subscription.last_plan_name}</b>
            {lastCanceledAt && (
              <>
                {" "}
                — cancelado el{" "}
                <span className="font-medium text-foreground">
                  {format(lastCanceledAt, "d MMM yyyy", { locale: es })}
                </span>
              </>
            )}
            .
          </p>
          <p className="text-xs opacity-80">
            Puedes reactivarlo en cualquier momento para recuperar todas las
            funciones premium.
          </p>
        </div>
      )}

      <Button
        asChild
        size="sm"
        className="bg-green-600 hover:bg-green-700 text-white w-fit"
      >
        <Link href={`/billing?plan=${subscription.last_plan_name}`}>
          Reactivar plan{" "}
          {subscription.last_plan_name ? subscription.last_plan_name : "Pro"}
        </Link>
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------
⚠️ Pago Pendiente (past_due / unpaid)
------------------------------------------------------------ */
function PastDueCard({ subscription }: { subscription: Subscription }) {
  const hadPreviousPlan = !!subscription.last_plan_name;

  return (
    <div className="bg-card border border-destructive/30 rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2 text-destructive">
          <AlertTriangle className="w-5 h-5" />
          Pago pendiente
        </h3>
        <Badge variant="destructive">Past due</Badge>
      </div>

      <p className="text-sm text-muted-foreground">
        Tu plan actual es
        <b className="text-foreground capitalize">{subscription.plan_name}</b>.
        El último intento de pago falló. Actualiza tu método de pago para
        mantener tu cuenta activa.
      </p>

      {hadPreviousPlan ? (
        <Button
          asChild
          size="sm"
          className="bg-green-600 hover:bg-green-700 text-white w-fit"
        >
          <Link href={`/billing?plan=${subscription.last_plan_name}`}>
            Reactivar plan {subscription.last_plan_name}
          </Link>
        </Button>
      ) : (
        <Button asChild size="sm" variant="destructive" className="w-fit">
          <Link href="/billing?plan=pro">Actualizar pago</Link>
        </Button>
      )}
    </div>
  );
}
