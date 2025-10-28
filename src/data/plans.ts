export type PlanBase = {
  id: string;
  name: string;
  description: string;
  monthly_price: string;
  yearly_price: string;
  max_stores: number;
  max_cash_registers: number;
  max_employees: number;
  max_categories: number;
  max_products: number | null;
  max_stock_movements: number | null;
  max_sales_per_month: number | null;
  support_level: string;
  employee_photo: boolean;
  product_image: boolean;
  employee_cards: boolean;
  watermark_free_receipts: boolean;
  [key: string]: string | number | boolean | null | undefined;
};

export const basePlans: PlanBase[] = [
  {
    id: "c734eb36-31e2-4f14-aaff-9e65693cf21f",
    name: "entrepreneur",
    description: "For small family businesses.",
    monthly_price: "9.99",
    yearly_price: "95.99",
    max_stores: 1,
    max_cash_registers: 1,
    max_employees: 2,
    max_categories: 20,
    max_products: 700,
    max_stock_movements: null,
    max_sales_per_month: null,
    support_level: "Email 48h",
    employee_photo: false,
    product_image: false,
    employee_cards: false,
    watermark_free_receipts: false,
  },

  {
    id: "5ff91f9d-7803-4398-977d-87da316658ae",
    name: "pro",
    description: "Ideal for growing businesses.",
    monthly_price: "19.99",
    yearly_price: "190.99",
    max_stores: 2,
    max_cash_registers: 5,
    max_employees: 10,
    max_categories: 100,
    max_products: 25000,
    max_stock_movements: null,
    max_sales_per_month: null,
    support_level: "Email 24h",
    employee_photo: true,
    product_image: true,
    employee_cards: true,
    watermark_free_receipts: false,
  },
  {
    id: "afbea425-3827-4c27-92bc-cff95e2400b6",
    name: "enterprise",
    description: "For companies with multiple branches.",
    monthly_price: "49.99",
    yearly_price: "479.99",
    max_stores: 5,
    max_cash_registers: 15,
    max_employees: 30,
    max_categories: 250,
    max_products: null,
    max_stock_movements: null,
    max_sales_per_month: null,
    support_level: "Chat / Priority",
    employee_photo: true,
    product_image: true,
    employee_cards: true,
    watermark_free_receipts: true,
  },

  {
    id: "d349a7e7-0a1e-4466-a1de-fc08c6ecad3a",
    name: "free",
    description: "Basic plan to try the system.",
    monthly_price: "0",
    yearly_price: "0",
    max_stores: 1,
    max_cash_registers: 1,
    max_employees: 1,
    max_categories: 5,
    max_products: 50,
    max_stock_movements: 500,
    max_sales_per_month: 500,
    support_level: "Documentation only",
    employee_photo: false,
    product_image: false,
    employee_cards: false,
    watermark_free_receipts: false,
  },
];
