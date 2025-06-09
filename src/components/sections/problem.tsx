import BlurFade from "@/components/magicui/blur-fade";
import Section from "@/components/section";
import { Card, CardContent } from "@/components/ui/card";
import { Settings, CloudOff, LayoutTemplate } from "lucide-react";

const problems = [
  {
    title: "Setup Complexity",
    description:
      "Most POS systems require device-specific installation, technical configuration, and even in-person setup. This slows down onboarding and increases frustration for business owners.",
    icon: Settings,
  },
  {
    title: "No Cloud Sync",
    description:
      "Without cloud sync, updates made on one terminal don’t reflect on others. This causes duplicate work, inventory mismatches, and operational chaos across multiple devices.",
    icon: CloudOff,
  },
  {
    title: "Rigid Product Structure",
    description:
      "Most POS systems force a fixed product schema. Whether you sell by weight, offer bundles, or use special units — your system should adapt to you, not the other way around.",
    icon: LayoutTemplate,
  },
];

export default function Component() {
  return (
    <Section
      title="Problem"
      subtitle="What’s Broken With Today’s POS Solutions"
      description="Old systems create more problems than they solve. Here’s what’s holding most businesses back."
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
        {problems.map((problem, index) => (
          <BlurFade key={index} delay={0.2 + index * 0.2} inView>
            <Card className="bg-background border-none shadow-none">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <problem.icon className="w-6 h-6 text-primary/90 stroke-1" />
                </div>
                <h3 className="text-xl font-semibold">{problem.title}</h3>
                <p className="text-muted-foreground">{problem.description}</p>
              </CardContent>
            </Card>
          </BlurFade>
        ))}
      </div>
    </Section>
  );
}
