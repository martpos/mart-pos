# Mart POS - Inventario Completo de Funcionalidades

> Documento generado desde el código fuente actual del proyecto (`src/app`, `src/actions`, `src/hooks`, `src/lib`).

## 1) Autenticación y Acceso

### Registro y login

- Registro de usuario con email/password (`signup`) y redirección a onboarding.
- Inicio de sesión con email/password (`login`).
- Recuperación de contraseña por email (`passwordReset`).
- Actualización de contraseña (`updatePassword`).
- Confirmación de email vía OTP (`/auth/confirm`).
- Callback de autenticación y establecimiento de sesión (`/auth/callback`).

### Invitaciones de empleados

- Aceptar invitación de empleado (`acceptEmployeeInvitationAction`).
- Reenviar invitación (`resendEmployeeInvitationAction`).
- Flujo alterno con magic link si el usuario ya existe.

## 2) Onboarding / Creación de Negocio

### Setup inicial

- Formulario multi-step para crear negocio y tienda (`setup-onboarding`).
- Selección de país, ciudad, tipo de negocio, tamaño de equipo, uso previo de POS.
- Creación de cuenta de negocio + caja principal + empleado inicial (`createBusinessAction`).

### Automatizaciones del alta

- Generación de PIN inicial (hash SHA-256).
- Envío de emails de bienvenida y seguridad (PIN).
- Alta de cliente en Stripe.
- Creación de suscripción de prueba (trial) en Stripe.

## 3) Contexto POS, sesión y seguridad

### Sesión de tienda y empleado

- Selección/lectura de tienda activa en cookie JWT:
  - `setActiveStoreSessionAction`
  - `getActiveStoreSessionAction`
  - `clearActiveStoreSessionAction`
- Sesión de empleado POS en almacenamiento local/indexedDB.
- Bloqueo/desbloqueo POS por PIN (`POSLockOverlay`, `usePOSSession`).
- Auto-lock por inactividad y validaciones de empleado activo.

### Permisos por rol

- Roles: `owner`, `admin`, `cashier`.
- Control granular por segmento:
  - tienda
  - productos
  - empleados
  - cajas
  - ventas
  - clientes
- Restricción de rutas por rol (`getRoleRouteAccess`, `getRolePanelRoute`).
- Enmascarado de PII (email/teléfono/documento) según permisos.

## 4) Módulo Vender (`/sell`)

### Búsqueda y escaneo de productos

- Modo búsqueda manual y modo escaneo (`useProductSearch`, `searchProductsPOSAction`).
- Búsqueda local + remota.
- Resultados con control de stock y estado.

### Carrito y checkout

- Carrito por tienda+caja (`use-cart-checkout`) con:
  - agregar producto
  - quitar producto
  - editar cantidad
  - editar precio
  - deshacer última acción
  - limpiar carrito
- Cálculo de subtotal, impuestos, total.
- Validación de sobreventa (allow/restrict overstock).
- Selección de método de pago: efectivo/tarjeta/transferencia (UI).
- Manejo de dinero recibido y cambio.

### Cliente en la venta

- Buscar cliente activo desde checkout.
- Seleccionar cliente para asociar la venta.
- Crear cliente rápido desde checkout (`CustomerFormSheet`).

### Cierre de venta

- Crear venta POS (`createSalePOSAction`).
- Persistencia local de venta para tolerancia offline (`usePOSSales`).
- Sincronización de ventas pendientes.
- Historial inmediato local+remoto por caja/sesión (`usePOSSalesHistory`).

### Comprobantes de venta

- Tipo de comprobante configurable: ticket / PDF.
- Generación y descarga de PDF de venta local (`downloadSalePdf`).
- Envío de factura/resumen por email desde checkout (`sendInvoiceByEmailAction`).

### Gestión post-venta desde panel derecho

- Ver historial de ventas de caja.
- Reintentar sincronización de ventas pendientes.
- Ver detalle de venta.
- Marcar venta como cancelada o devuelta (`updateSaleStatusSecureAction`, PIN protegido).

### Caja en flujo de venta

- Abrir sesión de caja (`openCashSessionAction`).
- Cerrar sesión de caja (`closeCashSessionPOSAction`).
- Validar estado abierto/cerrado de sesión (`getPOSContextAction`).

## 5) Módulo Tienda (`/store`)

### 5.1 Dashboard (`/store/dashboard`)

- KPIs de ventas:
  - ingresos totales
  - productos vendidos
  - producto más vendido
  - utilidad total
- Tendencias de ventas por rango:
  - 3 meses
  - 30 días
  - 7 días
  - 1 día
  - 1 hora
- Gráfica interactiva con filtros de rango.

Acciones backend:

- `getDashboardSummary` (RPC `get_monthly_sales_comparison`).
- `getDashboardMetris` (RPC `get_sales_trend`).

### 5.2 Productos (`/store/products`)

Funciones de catálogo:

- Crear producto (`createProductAction` + `useCreateProduct`).
- Editar producto (`updateProductAction` + `useUpdateProduct`).
- Activar/desactivar producto (`toggleProductStatus`).
- Buscar productos por texto.
- Filtrar por estado (`all/active/inactive`).
- Paginación y caché local por página.

Funciones de imagen:

- Subir imagen de producto (Supabase Storage `product-images`).
- Actualizar imagen existente.
- Eliminar imagen (`removeImageProductAction`).

Funciones de stock:

- Ingresar stock (`addStockAction`) con/sin vencimiento.
- Retirar stock (`removeStockProductAction`) con motivo.
- Retiro por lote específico o genérico.
- Consultar lotes con stock (`getBatchesWithStockProduct`).

Acciones backend:

- `getProductsAction`
- `createProductAction`
- `updateProductAction`
- `toggleProductStatus`
- `addStockAction`
- `removeStockProductAction`
- `getBatchesWithStockProduct`

### 5.3 Movimientos de inventario (`/store/stock-movements`)

- Listado de movimientos de stock.
- Filtro por tipo (`all/in/out/adjust`).
- Búsqueda/filtro local.
- Paginación de movimientos.
- Vista de detalle (motivo, referencia, fecha, usuario).

Acción backend:

- `getStockMovementsAction`.

### 5.4 Historial de ventas (`/store/sales-history`)

- Listado de ventas con filtros:
  - estado
  - búsqueda
  - paginación
- Ver detalle completo de venta.
- Copiar datos (sale id, CUFE).
- Descargar resumen PDF de venta.
- Descargar representación PDF completa de venta.
- Descargar factura electrónica PDF/XML desde Factus.
- Enviar factura por email.
- Abrir enlace DIAN por CUFE.
- Cancelar/devolver venta con validación por PIN.

Acciones backend:

- `getSalesHistoryAction`
- `getSaleByIdOrNumberAction`
- `updateSaleStatusSecureAction`
- `downloadElectronicInvoiceFromFactusAction`
- `getElectronicInvoiceFactusDetailAction`
- `sendInvoiceByEmailAction`

### 5.5 Cajas registradoras (`/store/cash-registers`)

- Listar cajas por tienda.
- Crear caja (`createCashRegisterAction`).
- Editar nombre de caja (`editCashRegisterAction`).
- Cambiar PIN de caja (`changeCashRegisterPinAction`).
- Activar/desactivar caja (`toggleCashRegisterStatusAction`).
- Seleccionar caja activa en sesión POS.
- Sincronizar estado de sesión de caja (abierta/cerrada).

Acciones backend:

- `getCashRegistersAction`
- `createCashRegisterAction`
- `editCashRegisterAction`
- `changeCashRegisterPinAction`
- `toggleCashRegisterStatusAction`
- `getPOSContextAction`

### 5.6 Facturación electrónica (`/store/electronic-invoicing`)

- Listado de facturas electrónicas con filtros por:
  - estado
  - búsqueda
  - rango de fechas
  - ambiente (`sandbox/production`)
- Reintentar envío/validación de factura (`retryElectronicInvoiceAction`).
- Eliminar factura no validada en Factus (`deleteElectronicInvoiceInFactusAction`).
- Descargar documento PDF/XML desde Factus (`downloadElectronicInvoiceFromFactusAction`).
- Obtener detalle en Factus (`getElectronicInvoiceFactusDetailAction`).
- Enviar factura por email al cliente (`sendInvoiceByEmailAction`).
- Copiar CUFE, enlace DIAN, sale id, etc.
- Generar PDF de resumen desde la vista.

Acciones backend:

- `getElectronicInvoicesAction`
- `retryElectronicInvoiceAction`
- `deleteElectronicInvoiceInFactusAction`
- `downloadElectronicInvoiceFromFactusAction`
- `getElectronicInvoiceFactusDetailAction`
- `processFiscalInvoiceForSaleAction` / safe / retry / credit note

### 5.7 Empleados (`/store/employees`)

- Listar empleados de tienda.
- Crear empleado por invitación con rol y PIN (`createInvitationEmployeeAction`).
- Reenviar invitación (`resendEmployeeInvitationAction`).
- Eliminar invitación pendiente (`deletePendingInvitationEmployeeAction`).
- Editar datos de empleado (`updateEmployeeDataAction`).
- Cambiar rol (`updateEmployeeRoleAction`).
- Cambiar PIN (`changeEmployeePinAction`).
- Activar/desactivar empleado (`toggleEmployeeStatusAction`).

### 5.8 Clientes (`/store/customers`)

- Listar clientes con búsqueda.
- Crear cliente (`createCustomerAction`).
- Editar cliente (`setCustomerDataAction`).
- Activar/desactivar cliente (`setCustomerStatusAction`).
- Consultar cliente por id (`getCustomerByIdAction`).
- Captura de datos fiscales para facturación electrónica:
  - razón social
  - NIT/documento
  - DV
  - municipio
  - tributo
  - responsabilidades fiscales
  - email/phone de facturación

### 5.9 Proveedores (`/store/suppliers`)

- Estado actual: módulo en `Coming Soon`.
- Incluye vista previa/listado demo (`SuppliersListPreview`).

### 5.10 Configuración de tienda (`/store/settings`)

Datos generales:

- Editar nombre, teléfono, dirección, moneda.
- Gestión de logo de tienda (subir/cambiar/eliminar).

Perfil fiscal/electrónico:

- Configurar ambiente fiscal (`sandbox` / `production`).
- Configurar perfil fiscal de tienda:
  - razón social
  - nombre comercial
  - NIT + DV
  - email/phone de facturación
  - dirección
  - municipio
  - tipo de organización
  - tributo
  - responsabilidades
- Validaciones de NIT y DV (`nit-utils`).
- Consultar estado de setup fiscal (`getFiscalSetupStatusAction`).
- Consultar rangos de numeración (`getStoreNumberingRangesAction`).
- Búsqueda de municipios DIAN/Factus (`getFeMunicipalitiesAction`).
- Consulta de tributos (`getFeTributesAction`).

Acciones backend:

- `editStoreAction`
- `updateStoreLogoAction`
- `getStoreFiscalProfileAction`
- `setStoreFiscalDataAction`
- `getFiscalSetupStatusAction`
- `getStoreNumberingRangesAction`
- `getFeMunicipalitiesAction`
- `getFeTributesAction`

## 6) Módulo Suscripciones (`/subscriptions`)

### Uso del plan

- Visualización de consumo por límites:
  - tiendas
  - cajas
  - empleados
  - clientes
  - categorías
  - productos
  - ventas por mes

### Facturas de suscripción

- Historial de facturas Stripe (`getStripeInvoicesAction`).
- Abrir PDF/URL de factura.

### Planes

- Listado de tiers por país (`getBillingTiersAction`).
- Ver plan actual (`getMySubscriptionAction`).
- Iniciar checkout para cambio de plan (`createPlanCheckoutSession`).
- Soporte de cupones/promotion codes.

### Datos de billing y límites

- Uso por empleado (`getPlanUsageByEmployeeAction`).
- Enforcement de límites en UI (ej. empleados/clientes/ventas).

## 7) Configuración General (`/general-settings`)

- Ver resumen de cuenta autenticada:
  - email enmascarado
  - último acceso
  - proveedor auth
  - fecha de creación
  - estado de verificación
- Cambiar idioma de la app.
- Cambiar tema claro/oscuro.
- Cerrar sesión completa:
  - limpia datos POS cliente
  - limpia sesión empleado POS
  - limpia tienda activa

## 8) Consulta Pública de Ventas (`/sale`)

### Flujo público

- Buscar venta por número o CUFE (`/sale` -> `/sale/[query]`).
- Ver resultado público de venta/factura (`get_public_sale_by_number_or_cufe`).

### Funciones públicas en resultado

- Ver resumen de venta e ítems.
- Ver datos de factura electrónica y estado DIAN.
- Abrir enlace DIAN.
- Copiar CUFE.
- Descargar PDF público de la venta.

## 9) Integraciones y Automatizaciones

### Stripe

- Webhook de suscripciones y facturas (`/api/stripe/webhook`):
  - alta/actualización de suscripción
  - cancelación
  - trial_will_end
  - payment_succeeded
  - payment_failed
- Registro de eventos de suscripción en BD.
- Envío de emails de recordatorio por fin de trial/plan.

### Factus / DIAN

- Emisión de factura electrónica desde venta.
- Reintentos de facturas fallidas/submitted.
- Descarga de XML/PDF desde Factus.
- Integración con consulta DIAN por CUFE.

### Cron fiscal

- Endpoint cron para reintento masivo de facturas (`/api/cron/fiscal-retry`).
- Control por secreto (`CRON_SECRET`).
- Filtros por tienda/ambiente/límite.

### Email (Resend)

- Invitaciones de empleados.
- Resumen/factura de venta a cliente.
- Emails de onboarding (bienvenida + PIN).
- Emails de trial/plan por vencer.

## 10) Navegación y productividad del usuario

- Sidebar por módulos con control por rol.
- Command palette (`Ctrl/Cmd + F`) con accesos rápidos.
- Persistencia local de estados POS (carrito, ventas locales, foco, filtros).

## 11) Funcionalidades “Coming Soon” / Parciales

- Proveedores (`/store/suppliers`) en modo preview.
- AI (`/ai`) en modo preview.
- En command menu existen rutas de configuración futuras (usuarios/impuestos/impresoras) pero no se observan páginas implementadas en esta base actual.

## 12) Resumen de acciones backend por dominio

### Business

- `checkUserBusinessStatusAction`
- `createBusinessAction`

### Store

- `getStoresAction`
- `getStoreByIdAction`
- `editStoreAction`
- `updateStoreLogoAction`
- `setActiveStoreSessionAction`
- `getActiveStoreSessionAction`
- `clearActiveStoreSessionAction`
- `getStoreFiscalProfileAction`
- `setStoreFiscalDataAction`

### Employees

- `getStoreEmployeesAction`
- `createInvitationEmployeeAction`
- `resendEmployeeInvitationAction`
- `deletePendingInvitationEmployeeAction`
- `acceptEmployeeInvitationAction`
- `updateEmployeeDataAction`
- `updateEmployeeRoleAction`
- `changeEmployeePinAction`
- `toggleEmployeeStatusAction`
- `clearPosEmployeeSessionAction`

### Customers

- `getCustomersAction`
- `getCustomerByIdAction`
- `createCustomerAction`
- `setCustomerDataAction`
- `setCustomerStatusAction`

### Cash Registers

- `getCashRegistersAction`
- `createCashRegisterAction`
- `editCashRegisterAction`
- `changeCashRegisterPinAction`
- `toggleCashRegisterStatusAction`
- `openCashSessionAction`
- `closeCashSessionPOSAction`
- `getSalesByRegisterAction`

### Products / Stock

- `getProductsAction`
- `searchProductsPOSAction`
- `createProductAction`
- `updateProductAction`
- `removeImageProductAction`
- `toggleProductStatus`
- `addStockAction`
- `removeStockProductAction`
- `getBatchesWithStockProduct`
- `getStockMovementsAction`

### Sales

- `createSalePOSAction`
- `getPOSContextAction`
- `getSalesHistoryAction`
- `getSaleByIdOrNumberAction`
- `updateSaleStatusSecureAction`

### Fiscal

- `processFiscalInvoiceForSaleAction`
- `processFiscalInvoiceForSaleSafeAction`
- `processFiscalCreditNoteAction`
- `processExistingFiscalInvoiceAction`
- `getElectronicInvoicesAction`
- `retryElectronicInvoiceAction`
- `downloadElectronicInvoiceFromFactusAction`
- `deleteElectronicInvoiceInFactusAction`
- `getElectronicInvoiceFactusDetailAction`
- `sendInvoiceByEmailAction`
- `getFeMunicipalitiesAction`
- `getStoreNumberingRangesAction`
- `getFiscalSetupStatusAction`
- `getFeTributesAction`

### Billing

- `getMySubscriptionAction`
- `getStripeInvoicesAction`
- `getPlanUsageByEmployeeAction`
- `getBillingTiersAction`
- `createPlanCheckoutSession`

### Dashboard

- `getDashboardSummary`
- `getDashboardMetris`
