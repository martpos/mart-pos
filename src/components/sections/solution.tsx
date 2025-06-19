"use client";

import FlickeringGrid from "@/components/magicui/flickering-grid";
import Ripple from "@/components/magicui/ripple";
import Section from "@/components/section";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import Image from "next/image";

const features = [
  {
    title: "Configuración fácil, sin conocimientos técnicos",
    description:
      "Comienza a usar Mart POS en minutos. Sin instalaciones complicadas ni configuración en sitio, todo funciona en la nube para que accedas desde cualquier lugar, en cualquier momento.",
    className: "hover:bg-red-500/10 transition-all duration-500 ease-out",
    content: (
      <Image
        src="/undraw_setup.svg"
        alt="Ilustración de configuración fácil"
        width={400}
        height={400}
        className="-mb-32 mt-4 w-full max-h-72 px-4 select-none drop-shadow-[0_0_28px_rgba(0,0,0,.1)] group-hover:-translate-y-2.5 transition-all duration-300"
      />
    ),
  },
  {
    title: "Sincronización en la nube en tiempo real",
    description:
      "Agrega o edita productos desde un dispositivo y míralo reflejado al instante en los demás. Di adiós al trabajo duplicado y hola a operaciones fluidas y conectadas.",
    className:
      "order-3 xl:order-none hover:bg-blue-500/10 transition-all duration-500 ease-out",
    content: (
      <Image
        src="/undraw_real-time-sync.svg"
        alt="Ilustración de sincronización en la nube en tiempo real"
        width={400}
        height={256}
        className="-mb-32 mt-4 w-full max-h-72 px-4 select-none drop-shadow-[0_0_28px_rgba(0,0,0,.1)] group-hover:-translate-y-2.5 transition-all duration-300"
      />
    ),
  },
  {
    title: "Esquemas de producto flexibles que se ajustan a tu negocio",
    description:
      "Mart POS admite múltiples esquemas de productos para distintos tipos de negocios, y pronto podrás crear los tuyos. Ya sea que vendas por unidad, peso o paquetes, estamos listos para ti.",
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
          alt="Ilustración de esquemas de productos flexibles"
          width={400}
          height={400}
          className="-mb-48 ml-12 mt-16 h-full px-4 select-none drop-shadow-[0_0_28px_rgba(0,0,0,.1)] group-hover:-translate-x-2.5 transition-all duration-300"
        />
      </>
    ),
  },
  {
    title: "Diseñado para todo tipo de tiendas",
    description:
      "Ya sea que tengas una tienda de ropa, panadería, farmacia, ferretería o un pequeño mercado local, Mart POS se adapta a ti. Un solo sistema, infinitas posibilidades.",
    className:
      "flex-row order-4 md:col-span-2 md:flex-row xl:order-none hover:bg-green-500/10 transition-all duration-500 ease-out",
    content: (
      <>
        <Ripple className="absolute -bottom-full" />
        <Image
          src="/undraw_global-team.svg"
          alt="Ilustración de equipo global"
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
      title="Solución"
      subtitle="Sin instalaciones complicadas, empieza a vender en minutos"
      description="Estamos redefiniendo cómo los negocios gestionan sus tiendas con un sistema fácil de configurar, diseñado para ser flexible y listo para crecer contigo."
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
