"use client";

import { TourAlertDialog, TourStep, useTour } from "@/components/tour";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export const TOUR_STEP_IDS = {
  STORES: "tour-stores",
};

export function StartTourStore({ store_id }: { store_id: string }) {
  const { setSteps } = useTour();
  const [openTour, setOpenTour] = useState(false);
  const { push } = useRouter();

  const steps: TourStep[] = [
    {
      content: (
        <div>
          Manage your stores
          <br />
          <span style={{ fontSize: 13, opacity: 0.8 }}>
            Aquí administras todas las sucursales y cambias entre tiendas.
          </span>
        </div>
      ),
      selectorId: TOUR_STEP_IDS.STORES,
      position: "right",
      onClickNext() {
        push(`/stores/${store_id}`);
      },
    },
  ];

  useEffect(() => {
    setSteps(steps);
    const timer = setTimeout(() => {
      setOpenTour(true);
    }, 100);

    return () => clearTimeout(timer);
  }, [setSteps]);

  return (
    <div>
      <TourAlertDialog isOpen={openTour} setIsOpen={setOpenTour} />
    </div>
  );
}
