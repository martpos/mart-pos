type StripeIds = {
  [planName: string]: {
    stripe_product_id: string | null;
    stripe_price_id: string | null;
    stripe_yearly_price_id: string | null;
  };
};

const TEST_IDS: StripeIds = {
  pro: {
    stripe_product_id: "prod_TDvnV0t02voVXc",
    stripe_price_id: "price_1SHTvaRr4w2Na2gnzaV2RWyP",
    stripe_yearly_price_id: "price_1SMCyIRr4w2Na2gnvIpska5w",
  },
  enterprise: {
    stripe_product_id: "prod_TDvnCuVM7vP3i3",
    stripe_price_id: "price_1SHTvqRr4w2Na2gn3K0bKtgi",
    stripe_yearly_price_id: "price_1SMCVFRr4w2Na2gnmw2i5hGe",
  },
  entrepreneur: {
    stripe_product_id: "prod_TDvnNgM5ZJ3kRv",
    stripe_price_id: "price_1SHTvjRr4w2Na2gnngvwzult",
    stripe_yearly_price_id: "price_1SMCW8Rr4w2Na2gnaKxwQ0uU",
  },
  free: {
    stripe_product_id: null,
    stripe_price_id: null,
    stripe_yearly_price_id: null,
  },
};

const PROD_IDS: StripeIds = {
  pro: {
    stripe_product_id: "prod_TDjzHHG49oRdRZ",
    stripe_price_id: "price_1SHIVyRr4w2Na2gnqtmH8nyF", // mensual $19.99
    stripe_yearly_price_id: "price_1SNI6wRr4w2Na2gnbrKCrCFX", // anual $190.99
  },
  enterprise: {
    stripe_product_id: "prod_TDk0uEwsxsBSAH",
    stripe_price_id: "price_1SHIWIRr4w2Na2gnH7YB3WB4",
    stripe_yearly_price_id: "price_1SNI5aRr4w2Na2gnFbsjzgxK",
  },
  entrepreneur: {
    stripe_product_id: "prod_TDjzRoirUJ6OsK",
    stripe_price_id: "price_1SHIVdRr4w2Na2gnYvSUwmr5",
    stripe_yearly_price_id: "price_1SNI6eRr4w2Na2gnQMpVRNi1",
  },
  free: {
    stripe_product_id: null,
    stripe_price_id: null,
    stripe_yearly_price_id: null,
  },
};

// Selecciona según entorno
export const STRIPE_IDS =
  process.env.NEXT_PUBLIC_STRIPE_ENV === "test" ? TEST_IDS : PROD_IDS;
