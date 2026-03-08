export interface PosEmployeeSessionPayload {
  employee_id: string;
  store_id: string;
  role: string;
  full_name: string;
  internal_id: string | null;
  pin_hash: string | null;
  requieres_pin_cash_register: boolean;
}
