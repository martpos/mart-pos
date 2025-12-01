export const CODES = {
  ACCESS_DENIED: {
    status: 403,
    code: "ACCESS_DENIED",
    serenity: "error",
    es: {
      title: "Acceso denegado",
      detail: "No tienes permisos para realizar esta acción.",
    },
    en: {
      title: "Access denied",
      detail: "You do not have permission to perform this action.",
    },
  },

  ACCESS_DENIED_CROSS_BUSINESS: {
    status: 403,
    code: "ACCESS_DENIED_CROSS_BUSINESS",
    serenity: "error",
    es: {
      title: "Acceso restringido",
      detail: "No puedes acceder a recursos de otro negocio.",
    },
    en: {
      title: "Cross-business access denied",
      detail: "You cannot access resources from another business.",
    },
  },

  ACCESS_DENIED_INSUFFICIENT_ROLE: {
    status: 403,
    code: "ACCESS_DENIED_INSUFFICIENT_ROLE",
    serenity: "error",
    es: {
      title: "Rol insuficiente",
      detail: "Tu rol no permite realizar esta acción.",
    },
    en: {
      title: "Insufficient role",
      detail: "Your role does not allow you to perform this action.",
    },
  },

  ACCESS_DENIED_NOT_IN_STORE: {
    status: 403,
    code: "ACCESS_DENIED_NOT_IN_STORE",
    serenity: "error",
    es: {
      title: "Sin permiso en esta tienda",
      detail: "No perteneces a esta tienda o no puedes operar en ella.",
    },
    en: {
      title: "Store access denied",
      detail: "You do not belong to this store or cannot operate in it.",
    },
  },

  ACCESS_NOT_ALLOWED: {
    status: 403,
    code: "ACCESS_NOT_ALLOWED",
    serenity: "error",
    es: {
      title: "Acceso no permitido",
      detail: "No puedes acceder a este recurso.",
    },
    en: {
      title: "Access not allowed",
      detail: "You are not allowed to access this resource.",
    },
  },

  ACCESS_NOT_OWNER: {
    status: 403,
    code: "ACCESS_NOT_OWNER",
    serenity: "error",
    es: {
      title: "Acceso restringido al dueño",
      detail: "Solo el dueño del negocio puede realizar esta acción.",
    },
    en: {
      title: "Owner access required",
      detail: "Only the business owner can perform this action.",
    },
  },

  ACTION_CANNOT_EDIT_OWNER: {
    status: 403,
    code: "ACTION_CANNOT_EDIT_OWNER",
    serenity: "error",
    es: {
      title: "No permitido",
      detail: "No se puede editar al dueño de la tienda.",
    },
    en: {
      title: "Action not allowed",
      detail: "The store owner cannot be edited.",
    },
  },

  ACTION_OWNER_CANNOT_CHANGE_OWN_ROLE: {
    status: 403,
    code: "ACTION_OWNER_CANNOT_CHANGE_OWN_ROLE",
    serenity: "error",
    es: {
      title: "Acción no válida",
      detail: "El dueño no puede cambiar su propio rol.",
    },
    en: {
      title: "Invalid action",
      detail: "The owner cannot change their own role.",
    },
  },

  ADMIN_INACTIVE: {
    status: 403,
    code: "ADMIN_INACTIVE",
    serenity: "error",
    es: {
      title: "Administrador inactivo",
      detail: "Este administrador no está activo y no puede operar.",
    },
    en: {
      title: "Inactive admin",
      detail: "This admin is inactive and cannot operate.",
    },
  },

  AUTH_EMAIL_NOT_FOUND: {
    status: 404,
    code: "AUTH_EMAIL_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Correo no encontrado",
      detail: "No existe una cuenta asociada a este correo electrónico.",
    },
    en: {
      title: "Email not found",
      detail: "No account is associated with this email.",
    },
  },

  AUTH_NOT_AUTHENTICATED: {
    status: 401,
    code: "AUTH_NOT_AUTHENTICATED",
    serenity: "error",
    es: {
      title: "No autenticado",
      detail: "Debes iniciar sesión para continuar.",
    },
    en: {
      title: "Not authenticated",
      detail: "You must be logged in to continue.",
    },
  },

  BUSINESS_ALREADY_EXISTS: {
    status: 409,
    code: "BUSINESS_ALREADY_EXISTS",
    serenity: "error",
    es: {
      title: "Negocio existente",
      detail: "Ya tienes un negocio registrado.",
    },
    en: {
      title: "Business already exists",
      detail: "You already have a registered business.",
    },
  },

  BUSINESS_NOT_FOUND: {
    status: 404,
    code: "BUSINESS_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Negocio no encontrado",
      detail: "No se encontró el negocio solicitado.",
    },
    en: {
      title: "Business not found",
      detail: "The requested business was not found.",
    },
  },

  CASH_REGISTER_INACTIVE: {
    status: 403,
    code: "CASH_REGISTER_INACTIVE",
    serenity: "error",
    es: {
      title: "Caja inactiva",
      detail: "Esta caja registradora está desactivada.",
    },
    en: {
      title: "Inactive cash register",
      detail: "This cash register is inactive.",
    },
  },

  CASH_REGISTER_NO_PIN: {
    status: 400,
    code: "CASH_REGISTER_NO_PIN",
    serenity: "error",
    es: {
      title: "PIN no configurado",
      detail: "La caja registradora no tiene un PIN asignado.",
    },
    en: {
      title: "PIN not set",
      detail: "This cash register does not have a PIN configured.",
    },
  },

  CASH_REGISTER_NOT_FOUND: {
    status: 404,
    code: "CASH_REGISTER_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Caja no encontrada",
      detail: "No se encontró la caja registradora solicitada.",
    },
    en: {
      title: "Cash register not found",
      detail: "The requested cash register was not found.",
    },
  },

  CASH_SESSION_NOT_FOUND: {
    status: 404,
    code: "CASH_SESSION_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Sesión de caja no encontrada",
      detail: "No existe una sesión de caja activa o registrada.",
    },
    en: {
      title: "Cash session not found",
      detail: "No active or registered cash session found.",
    },
  },

  CASH_SESSION_WRONG_STORE: {
    status: 403,
    code: "CASH_SESSION_WRONG_STORE",
    serenity: "error",
    es: {
      title: "Sesión incorrecta",
      detail: "La sesión pertenece a otra tienda.",
    },
    en: {
      title: "Wrong store session",
      detail: "The session belongs to another store.",
    },
  },

  EMPLOYEE_ALREADY_EXISTS: {
    status: 409,
    code: "EMPLOYEE_ALREADY_EXISTS",
    serenity: "error",
    es: {
      title: "Empleado existente",
      detail: "Este empleado ya está registrado en la tienda.",
    },
    en: {
      title: "Employee already exists",
      detail: "This employee is already registered in the store.",
    },
  },

  EMPLOYEE_CANNOT_DEACTIVATE_OWNER: {
    status: 403,
    code: "EMPLOYEE_CANNOT_DEACTIVATE_OWNER",
    serenity: "error",
    es: {
      title: "Acción no permitida",
      detail: "No puedes desactivar al dueño del negocio.",
    },
    en: {
      title: "Action not allowed",
      detail: "You cannot deactivate the business owner.",
    },
  },

  EMPLOYEE_EXISTS: {
    status: 409,
    code: "EMPLOYEE_EXISTS",
    serenity: "error",
    es: {
      title: "Empleado existente",
      detail: "Ya existe un empleado con estos datos.",
    },
    en: {
      title: "Employee already exists",
      detail: "An employee with these details already exists.",
    },
  },

  EMPLOYEE_INACTIVE: {
    status: 403,
    code: "EMPLOYEE_INACTIVE",
    serenity: "error",
    es: {
      title: "Empleado inactivo",
      detail: "Tu cuenta de empleado está inactiva.",
    },
    en: {
      title: "Inactive employee",
      detail: "Your employee account is inactive.",
    },
  },

  EMPLOYEE_NOT_FOUND: {
    status: 404,
    code: "EMPLOYEE_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Empleado no encontrado",
      detail: "No se encontró el empleado solicitado.",
    },
    en: {
      title: "Employee not found",
      detail: "The requested employee was not found.",
    },
  },

  NO_CHANGES_APPLIED: {
    status: 200,
    code: "NO_CHANGES_APPLIED",
    serenity: "info",
    es: {
      title: "Sin cambios",
      detail: "No se realizaron modificaciones.",
    },
    en: {
      title: "No changes applied",
      detail: "No modifications were made.",
    },
  },

  NOT_AUTHENTICATED: {
    status: 401,
    code: "NOT_AUTHENTICATED",
    serenity: "error",
    es: {
      title: "No autenticado",
      detail: "Debes iniciar sesión.",
    },
    en: {
      title: "Not authenticated",
      detail: "You must log in.",
    },
  },

  PIN_INVALID: {
    status: 400,
    code: "PIN_INVALID",
    serenity: "error",
    es: {
      title: "PIN incorrecto",
      detail: "El PIN ingresado no es válido.",
    },
    en: {
      title: "Invalid PIN",
      detail: "The entered PIN is incorrect.",
    },
  },

  PIN_REQUIRED: {
    status: 400,
    code: "PIN_REQUIRED",
    serenity: "error",
    es: {
      title: "PIN requerido",
      detail: "Debes ingresar un PIN para continuar.",
    },
    en: {
      title: "PIN required",
      detail: "You must enter a PIN to continue.",
    },
  },

  PLAN_FREE_NOT_FOUND: {
    status: 404,
    code: "PLAN_FREE_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Plan gratuito no disponible",
      detail: "El plan gratuito no se encuentra disponible.",
    },
    en: {
      title: "Free plan not found",
      detail: "The free plan is not available.",
    },
  },

  PLAN_INVALID: {
    status: 400,
    code: "PLAN_INVALID",
    serenity: "error",
    es: {
      title: "Plan inválido",
      detail: "El plan seleccionado no es válido.",
    },
    en: {
      title: "Invalid plan",
      detail: "The selected plan is not valid.",
    },
  },

  PLAN_INVALID_EMPLOYEE_LIMIT: {
    status: 403,
    code: "PLAN_INVALID_EMPLOYEE_LIMIT",
    serenity: "error",
    es: {
      title: "Límite de empleados alcanzado",
      detail: "Tu plan no permite agregar más empleados.",
    },
    en: {
      title: "Employee limit reached",
      detail: "Your plan does not allow adding more employees.",
    },
  },

  PLAN_LIMIT_REACHED: {
    status: 403,
    code: "PLAN_LIMIT_REACHED",
    serenity: "error",
    es: {
      title: "Límite del plan alcanzado",
      detail: "Has alcanzado el límite permitido por tu plan.",
    },
    en: {
      title: "Plan limit reached",
      detail: "You have reached the limit allowed by your plan.",
    },
  },

  PLAN_NOT_FOUND: {
    status: 404,
    code: "PLAN_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Plan no encontrado",
      detail: "No se encontró el plan solicitado.",
    },
    en: {
      title: "Plan not found",
      detail: "The requested plan was not found.",
    },
  },

  PRODUCT_NOT_FOUND: {
    status: 404,
    code: "PRODUCT_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Producto no encontrado",
      detail: "No se encontró el producto solicitado.",
    },
    en: {
      title: "Product not found",
      detail: "The requested product was not found.",
    },
  },

  REGISTER_NOT_FOUND: {
    status: 404,
    code: "REGISTER_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Registro no encontrado",
      detail: "No se encontró el registro solicitado.",
    },
    en: {
      title: "Register not found",
      detail: "The requested register was not found.",
    },
  },

  ROLE_INVALID: {
    status: 400,
    code: "ROLE_INVALID",
    serenity: "error",
    es: {
      title: "Rol inválido",
      detail: "El rol especificado no es válido.",
    },
    en: {
      title: "Invalid role",
      detail: "The specified role is invalid.",
    },
  },

  SALE_NOT_FOUND: {
    status: 404,
    code: "SALE_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Venta no encontrada",
      detail: "No se encontró la venta.",
    },
    en: {
      title: "Sale not found",
      detail: "The sale was not found.",
    },
  },

  SALE_STATUS_ALREADY_SET: {
    status: 400,
    code: "SALE_STATUS_ALREADY_SET",
    serenity: "error",
    es: {
      title: "Estado ya establecido",
      detail: "La venta ya tiene este estado asignado.",
    },
    en: {
      title: "Sale status already set",
      detail: "The sale already has this status.",
    },
  },

  SESSION_ALREADY_CLOSED: {
    status: 400,
    code: "SESSION_ALREADY_CLOSED",
    serenity: "error",
    es: {
      title: "Sesión cerrada",
      detail: "La sesión ya está cerrada.",
    },
    en: {
      title: "Session already closed",
      detail: "The session is already closed.",
    },
  },

  SESSION_ALREADY_OPEN: {
    status: 400,
    code: "SESSION_ALREADY_OPEN",
    serenity: "error",
    es: {
      title: "Sesión ya abierta",
      detail: "Esta caja ya tiene una sesión abierta.",
    },
    en: {
      title: "Session already open",
      detail: "This register already has an open session.",
    },
  },

  SESSION_NOT_FOUND: {
    status: 404,
    code: "SESSION_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Sesión no encontrada",
      detail: "No se encontró la sesión solicitada.",
    },
    en: {
      title: "Session not found",
      detail: "The requested session was not found.",
    },
  },

  STORE_ALREADY_ACTIVE: {
    status: 400,
    code: "STORE_ALREADY_ACTIVE",
    serenity: "error",
    es: {
      title: "La tienda ya está activa",
      detail: "La tienda ya se encuentra activada.",
    },
    en: {
      title: "Store already active",
      detail: "The store is already active.",
    },
  },

  STORE_ALREADY_INACTIVE: {
    status: 400,
    code: "STORE_ALREADY_INACTIVE",
    serenity: "error",
    es: {
      title: "La tienda ya está inactiva",
      detail: "La tienda ya se encuentra desactivada.",
    },
    en: {
      title: "Store already inactive",
      detail: "The store is already inactive.",
    },
  },

  STORE_DEACTIVATED: {
    status: 403,
    code: "STORE_DEACTIVATED",
    serenity: "error",
    es: {
      title: "Tienda desactivada",
      detail: "Esta tienda está desactivada y no puede operar.",
    },
    en: {
      title: "Store deactivated",
      detail: "This store is deactivated and cannot operate.",
    },
  },

  STORE_INACTIVE: {
    status: 403,
    code: "STORE_INACTIVE",
    serenity: "error",
    es: {
      title: "Tienda inactiva",
      detail: "La tienda está inactiva y no puede usarse.",
    },
    en: {
      title: "Inactive store",
      detail: "The store is inactive and cannot be used.",
    },
  },

  STORE_INACTIVE_EMPLOYEE: {
    status: 403,
    code: "STORE_INACTIVE_EMPLOYEE",
    serenity: "error",
    es: {
      title: "Empleado inactivo en tienda",
      detail: "Tu estado como empleado en esta tienda es inactivo.",
    },
    en: {
      title: "Inactive employee in store",
      detail: "Your employee status in this store is inactive.",
    },
  },

  STORE_INACTIVE_OWNER: {
    status: 403,
    code: "STORE_INACTIVE_OWNER",
    serenity: "error",
    es: {
      title: "Dueño inactivo",
      detail: "El dueño del negocio está inactivo.",
    },
    en: {
      title: "Inactive owner",
      detail: "The business owner is inactive.",
    },
  },

  STORE_LIMIT_REACHED: {
    status: 403,
    code: "STORE_LIMIT_REACHED",
    serenity: "error",
    es: {
      title: "Límite de tiendas",
      detail: "Has alcanzado el número máximo de tiendas permitidas.",
    },
    en: {
      title: "Store limit reached",
      detail: "You have reached the maximum number of stores allowed.",
    },
  },

  STORE_NOT_FOUND: {
    status: 404,
    code: "STORE_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Tienda no encontrada",
      detail: "No se encontró la tienda solicitada.",
    },
    en: {
      title: "Store not found",
      detail: "The requested store was not found.",
    },
  },

  SUBSCRIPTION_NOT_FOUND: {
    status: 404,
    code: "SUBSCRIPTION_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Suscripción no encontrada",
      detail: "No se encontró la suscripción asociada.",
    },
    en: {
      title: "Subscription not found",
      detail: "The associated subscription was not found.",
    },
  },
};

export type ErrorCode = keyof typeof CODES;
