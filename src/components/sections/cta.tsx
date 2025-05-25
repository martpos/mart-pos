"use client";

import { leadsAction } from "@/actions/leads.action";
import Section from "@/components/section";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Input } from "../ui/input";
import { toast } from "sonner";
import { useState } from "react";

const formSchema = z.object({
  email: z.string().email("Plese enter a valid email address"),
});

export default function CtaSection() {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  return (
    <Section
      id="cta"
      title="Be the first to use Mart POS"
      subtitle="Get early access to Mart POS."
      className="bg-primary/10 rounded-xl py-16"
    >
      <div className="flex flex-col w-full sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
        <div className="*:not-first:mt-2">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(async (values) => {
                setIsLoading(true);

                const parsed = formSchema.safeParse(values);
                if (!parsed.success) {
                  toast.error(parsed.error.errors[0].message);
                  setIsLoading(false);
                  return;
                }

                const response = await leadsAction(
                  new FormData(document.querySelector("form")!)
                );

                if (response?.data) {
                  toast.success("You have successfully joined the waitlist!");
                  form.reset();
                  setIsLoading(false);
                  return;
                }

                if (response?.error?.code === "23505") {
                  toast.success("You have already joined the waitlist.");
                  setIsLoading(false);
                  return;
                }

                toast.error("An error occurred while joining the waitlist.");
                setIsLoading(false);
              })}
              className="flex gap-2"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        className="flex-1 border-1 border-neutral-400 bg-white dark:bg-white shadow-none"
                        placeholder="Your email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button disabled={isLoading} type="submit">
                {isLoading ? "Joining..." : "Join the Waitlist"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </Section>
  );
}
