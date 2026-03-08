import { ComingSoon } from "@/pos/components/coming-soon";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CardTitle, Text } from "@/components/typography";
import { IconBrain, IconRobot, IconSend } from "@tabler/icons-react";

export default function Page() {
  return (
    <ComingSoon
      title="Mart POS AI"
      description="Tu asistente inteligente para ventas, inventario y decisiones operativas."
      features={[
        {
          title: "Análisis predictivo de ventas y agotados",
          description: "Modelos diarios para anticipar riesgo de quiebre.",
          icon: "IconTrendingUp",
        },
        {
          title: "Recomendaciones inteligentes de compra",
          description: "Sugerencias por rotación, margen y estacionalidad.",
          icon: "IconShoppingBag",
        },
        {
          title: "Chat interactivo con contexto del POS",
          description: "Consultas directas con datos operativos en tiempo real.",
          icon: "IconMessageCircle",
        },
      ]}
    >
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Copiloto MartPOS</CardTitle>
                <Text variant="caption">Asistente en tiempo real</Text>
              </div>
              <Badge variant="secondary" className="gap-1">
                <IconRobot className="size-3.5" />
                Online
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-md border p-3">
              <Text weight="medium">¿Qué debo reponer hoy?</Text>
            </div>
            <div className="rounded-md border p-3">
              <Text variant="muted">
                Prioriza bebidas, panadería y snacks de alta rotación.
              </Text>
            </div>
            <Textarea
              placeholder="Pregunta a MartPOS AI..."
              className="min-h-24"
            />
            <div className="flex justify-end">
              <Badge className="gap-1">
                <IconSend className="size-3.5" />
                Enviar
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <IconBrain className="size-4" />
              <CardTitle>Señales de hoy</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="rounded-md border p-3">
              <Text variant="caption">Riesgo de agotado</Text>
              <Text weight="semibold">5 productos</Text>
            </div>
            <div className="rounded-md border p-3">
              <Text variant="caption">Margen promedio</Text>
              <Text weight="semibold">28.7%</Text>
            </div>
            <div className="rounded-md border p-3">
              <Text variant="caption">Acciones sugeridas</Text>
              <Text weight="semibold">3 pendientes</Text>
            </div>
            <Input placeholder="Buscar insight..." />
          </CardContent>
        </Card>
      </div>
    </ComingSoon>
  );
}
