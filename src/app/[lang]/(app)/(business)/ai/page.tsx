import { ComingSoon } from "@/components/pos/coming-soon";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CardTitle, Text } from "@/components/typography";
import { IconBrain, IconRobot, IconSend } from "@tabler/icons-react";
import initTranslations from "@/i18n";

interface Props {
  params: Promise<{ lang: string }>;
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["app-ai"]);

  return (
    <ComingSoon
      title={t("comingSoon.title")}
      description={t("comingSoon.description")}
      features={[
        {
          title: t("comingSoon.features.predictive.title"),
          description: t("comingSoon.features.predictive.description"),
          icon: "IconTrendingUp",
        },
        {
          title: t("comingSoon.features.recommendations.title"),
          description: t("comingSoon.features.recommendations.description"),
          icon: "IconShoppingBag",
        },
        {
          title: t("comingSoon.features.chat.title"),
          description: t("comingSoon.features.chat.description"),
          icon: "IconMessageCircle",
        },
      ]}
    >
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{t("panel.title")}</CardTitle>
                <Text variant="caption">{t("panel.caption")}</Text>
              </div>
              <Badge variant="secondary" className="gap-1">
                <IconRobot className="size-3.5" />
                {t("panel.online")}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-md border p-3">
              <Text weight="medium">{t("panel.question")}</Text>
            </div>
            <div className="rounded-md border p-3">
              <Text variant="muted">
                {t("panel.answer")}
              </Text>
            </div>
            <Textarea
              placeholder={t("panel.inputPlaceholder")}
              className="min-h-24"
            />
            <div className="flex justify-end">
              <Badge className="gap-1">
                <IconSend className="size-3.5" />
                {t("panel.send")}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <IconBrain className="size-4" />
              <CardTitle>{t("signals.title")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="rounded-md border p-3">
              <Text variant="caption">{t("signals.stockRisk")}</Text>
              <Text weight="semibold">{t("signals.stockRiskValue")}</Text>
            </div>
            <div className="rounded-md border p-3">
              <Text variant="caption">{t("signals.avgMargin")}</Text>
              <Text weight="semibold">{t("signals.avgMarginValue")}</Text>
            </div>
            <div className="rounded-md border p-3">
              <Text variant="caption">{t("signals.suggestedActions")}</Text>
              <Text weight="semibold">{t("signals.suggestedActionsValue")}</Text>
            </div>
            <Input placeholder={t("signals.searchPlaceholder")} />
          </CardContent>
        </Card>
      </div>
    </ComingSoon>
  );
}
