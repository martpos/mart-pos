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
  entrepreneur_co: {
    stripe_product_id: "prod_Ta15ljSKc22NFO",
    stripe_price_id: "price_1Scr3pRr4w2Na2gnUJBcaCfO", // mensual 40.000 COP
    stripe_yearly_price_id: "price_1Scr3bRr4w2Na2gnR6jC4jWV", // anual 385.000 COP
  },
  pro_co: {
    stripe_product_id: "prod_Ta16VOM5f3EYvx",
    stripe_price_id: "price_1Scr4vRr4w2Na2gngbPWRcho", // mensual 77.000 COP
    stripe_yearly_price_id: "price_1Scr4gRr4w2Na2gnbWK2J1YK", // anual 760.000 COP
  },
  premium_co: {
    stripe_product_id: "prod_Ta17OPP7lP9zdy",
    stripe_price_id: "price_1Scr5NRr4w2Na2gnHn5jhHRp", // mensual 200.000 COP
    stripe_yearly_price_id: "price_1ScqmhRr4w2Na2gnP0sU2ePX", // no existe precio anual en TEST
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
  entrepreneur_co: {
    stripe_product_id: "prod_Ta0mjpukk0Hyni",
    stripe_price_id: "price_1Scql4Rr4w2Na2gnsurC0Oj7", // mensual 40.000 COP
    stripe_yearly_price_id: "price_1ScqkbRr4w2Na2gnZZrFEYnA", // anual 385.000 COP
  },
  pro_co: {
    stripe_product_id: "prod_Ta0nwduBGk9GMu",
    stripe_price_id: "price_1Scqm7Rr4w2Na2gnzFggWy0A", // mensual 77.000 COP
    stripe_yearly_price_id: "price_1ScqlnRr4w2Na2gnlt8cHCV9", // anual 760.000 COP
  },
  premium_co: {
    stripe_product_id: "prod_Ta0onMxBcXIjie",
    stripe_price_id: "price_1ScqmhRr4w2Na2gnP0sU2ePX", // mensual 200.000 COP
    stripe_yearly_price_id: "price_1ScqmhRr4w2Na2gnP0sU2ePX",
  },
};

// Selecciona según entorno
export const STRIPE_IDS =
  process.env.NEXT_PUBLIC_STRIPE_ENV === "test" ? TEST_IDS : PROD_IDS;
