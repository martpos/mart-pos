"use client";

import FlickeringGrid from "@/components/magicui/flickering-grid";
import Ripple from "@/components/magicui/ripple";
import Section from "@/components/section";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import Image from "next/image";

const features = [
  {
    title: "Easy Setup, No Tech Skills Needed",
    description:
      "Start using Mart POS in minutes. No complicated installations or on-site setup everything runs in the cloud so you can access your system from anywhere, anytime",
    className: "hover:bg-red-500/10 transition-all duration-500 ease-out",
    content: (
      <Image
        src="/undraw_setup.svg"
        alt="Easy setup illustration"
        width={400}
        height={400}
        className="-mb-32 mt-4 w-full max-h-72 px-4 select-none drop-shadow-[0_0_28px_rgba(0,0,0,.1)] group-hover:-translate-y-2.5 transition-all duration-300"
      />
    ),
  },
  {
    title: "Real-Time Cloud Sync Across All Devices",
    description:
      "Add or edit products from one device, and see it instantly on all others. Say goodbye to duplicate work and hello to smooth, connected operations.",
    className:
      "order-3 xl:order-none hover:bg-blue-500/10 transition-all duration-500 ease-out",
    content: (
      <Image
        src="/undraw_real-time-sync.svg"
        alt="Real-time cloud sync illustration"
        width={400}
        height={256}
        className="-mb-32 mt-4 w-full max-h-72 px-4 select-none drop-shadow-[0_0_28px_rgba(0,0,0,.1)] group-hover:-translate-y-2.5 transition-all duration-300"
      />
    ),
  },
  {
    title: "Flexible Product Schemas That Fit Your Business",
    description:
      "Mart POS supports multiple product schemas for different business types and soon, you’ll be able to build your own. Whether you sell by unit, weight, or bundle, we’ve got you covered.",
    className:
      "md:row-span-2 hover:bg-neutral-500/10 transition-all duration-500 ease-out",
    content: (
      <>
        <FlickeringGrid
          className="z-0 absolute inset-0 [mask:radial-gradient(circle_at_center,#fff_400px,transparent_0)]"
          squareSize={4}
          gridGap={6}
          color="#000"
          maxOpacity={0.1}
          flickerChance={0.1}
          height={800}
          width={800}
        />
        <Image
          src="/undraw_result.svg"
          alt="Flexible product schemas illustration"
          width={400}
          height={400}
          className="-mb-48 ml-12 mt-16 h-full px-4 select-none drop-shadow-[0_0_28px_rgba(0,0,0,.1)] group-hover:-translate-x-2.5 transition-all duration-300"
        />
      </>
    ),
  },
  {
    title: "Built for All Kinds of Stores",
    description:
      "Whether you run a clothing shop, bakery, pharmacy, hardware store, or a small neighborhood market Mart POS adapts to you. One system, infinite possibilities.",
    className:
      "flex-row order-4 md:col-span-2 md:flex-row xl:order-none hover:bg-green-500/10 transition-all duration-500 ease-out",
    content: (
      <>
        <Ripple className="absolute -bottom-full" />
        <Image
          src="/undraw_global-team.svg"
          alt="Global team illustration"
          width={400}
          height={256}
          className="-mb-32 mt-4 w-full max-h-72 px-4 select-none drop-shadow-[0_0_28px_rgba(0,0,0,.1)] group-hover:-translate-y-2.5 transition-all duration-300"
        />
      </>
    ),
  },
];

export default function Component() {
  return (
    <Section
      title="Solution"
      subtitle="What Makes Mart POS Different"
      description="We’re redefining how businesses run their stores with a system that’s easy to set up, built for flexibility, and ready to scale with you."
      className="bg-neutral-100 dark:bg-neutral-900"
    >
      <div className="mx-auto mt-16 grid max-w-sm grid-cols-1 gap-6 text-neutral-500 md:max-w-3xl md:grid-cols-2 xl:grid-rows-2 md:grid-rows-3 xl:max-w-6xl xl:auto-rows-fr xl:grid-cols-3">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            className={cn(
              "group relative items-start overflow-hidden bg-neutral-50 dark:bg-neutral-800 p-6 rounded-2xl",
              feature.className
            )}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              type: "spring",
              stiffness: 100,
              damping: 30,
              delay: index * 0.1,
            }}
            viewport={{ once: true }}
          >
            <div>
              <h3 className="font-semibold mb-2 text-primary">
                {feature.title}
              </h3>
              <p className="text-foreground">{feature.description}</p>
            </div>
            {feature.content}
            <div className="absolute bottom-0 left-0 h-32 w-full bg-gradient-to-t from-neutral-50 dark:from-neutral-900 pointer-events-none"></div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
