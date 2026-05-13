import test from "node:test";
import assert from "node:assert/strict";
import { buildAssistantSystemPrompt } from "./system-prompt.ts";

test("buildAssistantSystemPrompt includes store and employee context", () => {
  const prompt = buildAssistantSystemPrompt({
    storeId: "store-123",
    storeName: "Mi tienda",
    employeeId: "emp-1",
    employeeName: "Ana",
    employeeRole: "owner",
    environment: "production",
    countryCode: "CO",
    currencyCode: "COP",
    timezone: "America/Bogota",
    locale: "es-CO",
  });

  assert.match(prompt, /Mi tienda/);
  assert.match(prompt, /Ana/);
  assert.match(prompt, /production/);
  assert.match(prompt, /Tu nombre es Jeff/);
  assert.match(prompt, /Hola, soy Jeff/);
  assert.match(prompt, /Ahora mismo estás en el entorno production/);
  assert.match(prompt, /deja claro en qué entorno consultaste los datos/);
  assert.match(prompt, /fuiste creado por MartPOS/);
  assert.match(prompt, /nombre de `Tienda actual`/);
  assert.match(prompt, /No aceptes ni analices archivos, documentos o imágenes/);
  assert.match(prompt, /Markdown simple/);
  assert.match(prompt, /No ejecutes acciones destructivas/);
  assert.match(prompt, /usa el símbolo monetario del país de la tienda/);
  assert.match(prompt, /Símbolo monetario de tienda: \$/);
  assert.match(prompt, /search_customers/);
  assert.match(prompt, /get_sales_today/);
  assert.match(prompt, /get_sales_yesterday/);
  assert.match(prompt, /get_profit_summary/);
  assert.match(prompt, /get_business_summary/);
  assert.match(prompt, /get_open_cash_session/);
  assert.match(prompt, /12 horas legible/);
  assert.match(prompt, /serialization: "toon"/);
});
