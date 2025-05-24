import Section from "@/components/section";
import { Button } from "@/components/ui/button";
import { Input } from "../ui/input";

export default function CtaSection() {
  return (
    <Section
      id="cta"
      title="Be the first to use Mart POS"
      subtitle="Get early access to Mart POS."
      className="bg-primary/10 rounded-xl py-16"
    >
      <div className="flex flex-col w-full sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
        <div className="*:not-first:mt-2">
          <div className="flex gap-2">
            <Input
              className="flex-1 bg-white"
              placeholder="Email"
              type="email"
            />
            <Button>Join the Waitlist</Button>
          </div>
        </div>
      </div>
    </Section>
  );
}
