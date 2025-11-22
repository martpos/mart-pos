import { HeroMP } from "./_components/hero-mp";

export default async function MpCorePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  return (
    <div className="w-full pb-20">
      {/* HERO */}
      <HeroMP lang={lang} />

      {/* DOCUMENTACIÓN */}
      <section className="w-full px-4 max-w-3xl mx-auto prose prose-neutral dark:prose-invert pt-20 pb-20">
        <h2>¿Qué es MPOS-Core?</h2>
        <p>
          MPOS-Core es una aplicación ligera que se instala localmente en tu
          computadora (Windows o macOS) y actúa como el puente directo entre
          Mart POS que funciona completamente en la web y tus impresoras
          conectadas por USB. Gracias a MPOS-Core, puedes imprimir tickets y
          facturas de manera automática, rápida y segura.
        </p>

        <h2>¿Para qué sirve MPOS-Core?</h2>

        <h3>1. Detección de dispositivos USB</h3>
        <p>
          MPOS-Core identifica todos los dispositivos conectados a tu equipo,
          incluyendo impresoras térmicas, impresoras estándar y otros
          dispositivos USB. Para cada dispositivo muestra su nombre, tipo,
          vendor ID y product ID, ayudando a identificar la impresora correcta.
        </p>

        <h3>2. Selección de impresora predeterminada</h3>
        <p>
          Puedes elegir qué impresora deseas usar para tickets y facturas,
          permitiendo que Mart POS imprima automáticamente en el dispositivo
          configurado como predeterminado.
        </p>

        <h3>3. Conexión automática con Mart POS</h3>
        <p>
          Mart POS detecta MPOS-Core de forma automática cuando la aplicación
          está abierta. Si MPOS-Core está apagado, Mart POS continúa funcionando
          normalmente, pero no será posible imprimir localmente.
        </p>

        <h3>4. Control desde Mart POS</h3>
        <ul>
          <li>Ver si MPOS-Core está disponible.</li>
          <li>Seleccionar una impresora predeterminada.</li>
          <li>Actualizar la lista de dispositivos USB.</li>
          <li>Encender o apagar MPOS-Core desde la web.</li>
        </ul>

        <h3>5. Impresión de prueba</h3>
        <p>
          MPOS-Core permite imprimir un ticket de prueba para confirmar que la
          conexión y la impresora funcionan correctamente.
        </p>

        <h2>¿Cómo saber si Mart POS detectó MPOS-Core?</h2>
        <p>
          Ingresa a{" "}
          <a href="https://martpos.app/settings" target="_blank">
            https://martpos.app/settings
          </a>{" "}
          para ver el estado de MPOS-Core. Allí podrás confirmar si está
          disponible, revisar tus dispositivos USB y configurar tu impresora
          predeterminada.
        </p>

        <h2>Requisitos</h2>
        <ul>
          <li>Instalar MPOS-Core (.exe o .dmg).</li>
          <li>Mantener la aplicación abierta mientras imprimes.</li>
          <li>Conectar una impresora USB compatible.</li>
        </ul>

        <h2>Instalación</h2>
        <p>
          • Windows: archivo <strong>.exe</strong>
          <br />• macOS: archivo <strong>.dmg</strong>
          <br />
          La instalación es guiada, rápida y similar a cualquier aplicación
          tradicional.
        </p>

        <h2>Resumen final</h2>
        <p>
          MPOS-Core es la herramienta esencial que permite conectar Mart POS con
          tus impresoras USB para imprimir tickets y facturas en segundos. Su
          funcionamiento es simple, automático y no requiere conocimientos
          técnicos.
        </p>
      </section>
    </div>
  );
}
