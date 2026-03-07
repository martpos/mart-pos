export const CODES = {
  UNKNOWN_ERROR: {
    status: 500,
    code: "UNKNOWN_ERROR",
    serenity: "error",
    es: {
      title: "Error desconocido",
      detail:
        "Ha ocurrido un error inesperado y no pudimos completar la operación. Intenta nuevamente o contacta soporte si el problema persiste.",
    },
    en: {
      title: "Unknown error",
      detail:
        "An unexpected error occurred, and the operation could not be completed. Try again or contact support if the issue persists.",
    },
  },

  ACCESS_DENIED: {
    status: 403,
    code: "ACCESS_DENIED",
    serenity: "error",
    es: {
      title: "Acceso denegado",
      detail:
        "No tienes permisos para realizar esta acción. Verifica tu rol o solicita autorización al administrador del negocio.",
    },
    en: {
      title: "Access denied",
      detail:
        "You do not have permission to perform this action. Check your role or request authorization from the business administrator.",
    },
  },

  ACCESS_DENIED_CROSS_BUSINESS: {
    status: 403,
    code: "ACCESS_DENIED_CROSS_BUSINESS",
    serenity: "error",
    es: {
      title: "Acceso restringido",
      detail:
        "Intentas acceder a recursos pertenecientes a otro negocio, lo cual no está permitido. Cambia al negocio correcto para continuar.",
    },
    en: {
      title: "Cross-business access denied",
      detail:
        "You are attempting to access resources from another business, which is not allowed. Switch to the correct business to continue.",
    },
  },

  ACCESS_DENIED_INSUFFICIENT_ROLE: {
    status: 403,
    code: "ACCESS_DENIED_INSUFFICIENT_ROLE",
    serenity: "error",
    es: {
      title: "Rol insuficiente",
      detail:
        "Tu rol actual no permite realizar esta acción. Solicita un cambio de permisos o contacta a un administrador.",
    },
    en: {
      title: "Insufficient role",
      detail:
        "Your current role does not allow you to perform this action. Request a permission upgrade or contact an administrator.",
    },
  },

  ACCESS_DENIED_NOT_IN_STORE: {
    status: 403,
    code: "ACCESS_DENIED_NOT_IN_STORE",
    serenity: "error",
    es: {
      title: "Sin permiso en esta tienda",
      detail:
        "Tu usuario no está vinculado a esta tienda o no tienes autorización para operar en ella. Accede a una tienda válida para continuar.",
    },
    en: {
      title: "Store access denied",
      detail:
        "Your user is not linked to this store or lacks authorization to operate in it. Access a valid store to continue.",
    },
  },

  ACCESS_NOT_ALLOWED: {
    status: 403,
    code: "ACCESS_NOT_ALLOWED",
    serenity: "error",
    es: {
      title: "Acceso no permitido",
      detail:
        "No puedes acceder a este recurso en este momento. Revisa tus permisos o la configuración actual del negocio.",
    },
    en: {
      title: "Access not allowed",
      detail:
        "You are not allowed to access this resource at this time. Review your permissions or the current business configuration.",
    },
  },

  ACCESS_NOT_OWNER: {
    status: 403,
    code: "ACCESS_NOT_OWNER",
    serenity: "error",
    es: {
      title: "Acceso restringido al dueño",
      detail:
        "Esta acción solo puede ser realizada por el dueño del negocio. Inicia sesión como dueño o solicita asistencia.",
    },
    en: {
      title: "Owner access required",
      detail:
        "Only the business owner can perform this action. Log in as the owner or request assistance.",
    },
  },

  ACTION_CANNOT_EDIT_OWNER: {
    status: 403,
    code: "ACTION_CANNOT_EDIT_OWNER",
    serenity: "warning",
    es: {
      title: "No permitido",
      detail:
        "No puedes editar o modificar al dueño del negocio. Selecciona otro usuario si necesitas realizar cambios.",
    },
    en: {
      title: "Action not allowed",
      detail:
        "You cannot edit or modify the business owner. Select another user if you need to make changes.",
    },
  },

  ACTION_OWNER_CANNOT_CHANGE_OWN_ROLE: {
    status: 403,
    code: "ACTION_OWNER_CANNOT_CHANGE_OWN_ROLE",
    serenity: "warning",
    es: {
      title: "Acción no válida",
      detail:
        "El dueño del negocio no puede modificar su propio rol por razones de seguridad. Solicita asistencia si necesitas ajustar permisos.",
    },
    en: {
      title: "Invalid action",
      detail:
        "The business owner cannot change their own role for security reasons. Request assistance if you need to adjust permissions.",
    },
  },

  ADMIN_INACTIVE: {
    status: 403,
    code: "ADMIN_INACTIVE",
    serenity: "error",
    es: {
      title: "Administrador inactivo",
      detail:
        "Este administrador no está activo y no puede operar en la plataforma. Contacta al dueño del negocio para reactivar la cuenta.",
    },
    en: {
      title: "Inactive admin",
      detail:
        "This admin is inactive and cannot operate in the platform. Contact the business owner to reactivate the account.",
    },
  },

  AUTH_EMAIL_NOT_FOUND: {
    status: 404,
    code: "AUTH_EMAIL_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Correo no encontrado",
      detail:
        "No encontramos una cuenta registrada con este correo electrónico. Verifica la información o crea una nueva cuenta.",
    },
    en: {
      title: "Email not found",
      detail:
        "No account is associated with this email. Verify the information or create a new account.",
    },
  },

  AUTH_NOT_AUTHENTICATED: {
    status: 401,
    code: "AUTH_NOT_AUTHENTICATED",
    serenity: "error",
    es: {
      title: "No autenticado",
      detail:
        "Debes iniciar sesión para continuar. Accede a tu cuenta o crea una nueva si aún no tienes una.",
    },
    en: {
      title: "Not authenticated",
      detail:
        "You must be logged in to continue. Sign in or create an account if you don't have one.",
    },
  },

  BUSINESS_ALREADY_EXISTS: {
    status: 409,
    code: "BUSINESS_ALREADY_EXISTS",
    serenity: "warning",
    es: {
      title: "Negocio existente",
      detail:
        "Ya tienes un negocio registrado en tu cuenta. No puedes crear otro hasta eliminar o transferir el actual.",
    },
    en: {
      title: "Business already exists",
      detail:
        "You already have a registered business linked to your account. You cannot create another one until you remove or transfer the existing business.",
    },
  },

  BUSINESS_NOT_FOUND: {
    status: 404,
    code: "BUSINESS_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Negocio no encontrado",
      detail:
        "El negocio solicitado no existe o no está disponible actualmente. Verifica el identificador o selecciona otro.",
    },
    en: {
      title: "Business not found",
      detail:
        "The requested business does not exist or is not currently available. Verify the identifier or select another one.",
    },
  },

  CASH_REGISTER_INACTIVE: {
    status: 403,
    code: "CASH_REGISTER_INACTIVE",
    serenity: "error",
    es: {
      title: "Caja inactiva",
      detail:
        "Esta caja registradora está desactivada y no puede usarse para operaciones. Actívala o selecciona otra caja disponible.",
    },
    en: {
      title: "Inactive cash register",
      detail:
        "This cash register is inactive and cannot be used for operations. Activate it or select another available register.",
    },
  },

  CASH_REGISTER_NO_PIN: {
    status: 400,
    code: "CASH_REGISTER_NO_PIN",
    serenity: "warning",
    es: {
      title: "PIN no configurado",
      detail:
        "La caja registradora no tiene un PIN asignado. Configura uno desde la administración para poder abrir una sesión.",
    },
    en: {
      title: "PIN not set",
      detail:
        "This cash register does not have a PIN configured. Set one from the admin panel to open a session.",
    },
  },

  CASH_REGISTER_NOT_FOUND: {
    status: 404,
    code: "CASH_REGISTER_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Caja no encontrada",
      detail:
        "No encontramos la caja registradora solicitada. Puede haber sido eliminada o no pertenece a esta tienda.",
    },
    en: {
      title: "Cash register not found",
      detail:
        "The requested cash register could not be found. It may have been deleted or may not belong to this store.",
    },
  },

  CASH_SESSION_NOT_FOUND: {
    status: 404,
    code: "CASH_SESSION_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Sesión de caja no encontrada",
      detail:
        "No se encontró una sesión de caja activa o registrada. Inicia una nueva sesión para continuar operando.",
    },
    en: {
      title: "Cash session not found",
      detail:
        "No active or registered cash session was found. Start a new session to continue operating.",
    },
  },

  CASH_SESSION_WRONG_STORE: {
    status: 403,
    code: "CASH_SESSION_WRONG_STORE",
    serenity: "error",
    es: {
      title: "Sesión incorrecta",
      detail:
        "La sesión de caja pertenece a otra tienda. Selecciona la tienda correcta para operar con esta sesión.",
    },
    en: {
      title: "Wrong store session",
      detail:
        "The cash session belongs to another store. Select the correct store to operate with this session.",
    },
  },

  EMPLOYEE_ALREADY_EXISTS: {
    status: 409,
    code: "EMPLOYEE_ALREADY_EXISTS",
    serenity: "warning",
    es: {
      title: "Empleado existente",
      detail:
        "Ya existe un empleado con estos datos en la tienda. Evita duplicados o verifica la información registrada.",
    },
    en: {
      title: "Employee already exists",
      detail:
        "An employee with these details already exists in the store. Avoid duplicates or verify the registered information.",
    },
  },

  EMPLOYEE_CANNOT_DEACTIVATE_OWNER: {
    status: 403,
    code: "EMPLOYEE_CANNOT_DEACTIVATE_OWNER",
    serenity: "warning",
    es: {
      title: "Acción no permitida",
      detail:
        "Los empleados no pueden desactivar al dueño del negocio. Contacta al dueño si necesitas realizar esta acción.",
    },
    en: {
      title: "Action not allowed",
      detail:
        "Employees cannot deactivate the business owner. Contact the owner if this action is required.",
    },
  },

  EMPLOYEE_EXISTS: {
    status: 409,
    code: "EMPLOYEE_EXISTS",
    serenity: "warning",
    es: {
      title: "Empleado existente",
      detail:
        "Ya existe un empleado registrado con estos datos. Revisa la información antes de agregar un nuevo usuario.",
    },
    en: {
      title: "Employee already exists",
      detail:
        "An employee with these details already exists. Verify the information before adding another user.",
    },
  },

  EMPLOYEE_INACTIVE: {
    status: 403,
    code: "EMPLOYEE_INACTIVE",
    serenity: "error",
    es: {
      title: "Empleado inactivo",
      detail:
        "Tu cuenta como empleado está inactiva y no puedes continuar. Contacta al administrador para reactivar tu acceso.",
    },
    en: {
      title: "Inactive employee",
      detail:
        "Your employee account is inactive and cannot proceed. Contact the administrator to restore your access.",
    },
  },

  EMPLOYEE_NOT_FOUND: {
    status: 404,
    code: "EMPLOYEE_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Empleado no encontrado",
      detail:
        "El empleado solicitado no existe o no pertenece a esta tienda. Verifica los datos ingresados.",
    },
    en: {
      title: "Employee not found",
      detail:
        "The requested employee does not exist or does not belong to this store. Verify the entered information.",
    },
  },

  NO_CHANGES_APPLIED: {
    status: 200,
    code: "NO_CHANGES_APPLIED",
    serenity: "info",
    es: {
      title: "Sin cambios",
      detail:
        "No se realizaron modificaciones debido a que los valores ingresados coinciden con los existentes. Revisa la información si deseas actualizar algo.",
    },
    en: {
      title: "No changes applied",
      detail:
        "No modifications were made because the entered values match the existing data. Review the information if you intended to update something.",
    },
  },

  NOT_AUTHENTICATED: {
    status: 401,
    code: "NOT_AUTHENTICATED",
    serenity: "error",
    es: {
      title: "No autenticado",
      detail:
        "Debes iniciar sesión para continuar. Accede con tus credenciales o regístrate si aún no tienes una cuenta.",
    },
    en: {
      title: "Not authenticated",
      detail:
        "You must log in to continue. Sign in with your credentials or register if you don't have an account.",
    },
  },

  PIN_INVALID: {
    status: 400,
    code: "PIN_INVALID",
    serenity: "error",
    es: {
      title: "PIN incorrecto",
      detail:
        "El PIN ingresado es incorrecto. Inténtalo nuevamente o solicita al administrador restablecerlo si lo olvidaste.",
    },
    en: {
      title: "Invalid PIN",
      detail:
        "The entered PIN is incorrect. Try again or request a reset from the administrator if you forgot it.",
    },
  },

  PIN_REQUIRED: {
    status: 400,
    code: "PIN_REQUIRED",
    serenity: "error",
    es: {
      title: "PIN requerido",
      detail:
        "Debes ingresar un PIN para continuar. Si no conoces el PIN asignado, consulta al administrador de la tienda.",
    },
    en: {
      title: "PIN required",
      detail:
        "You must enter a PIN to continue. If you don't know the assigned PIN, contact the store administrator.",
    },
  },

  PLAN_FREE_NOT_FOUND: {
    status: 404,
    code: "PLAN_FREE_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Plan gratuito no disponible",
      detail:
        "El plan gratuito no está disponible en este momento. Selecciona otro plan o consulta la configuración de tu cuenta.",
    },
    en: {
      title: "Free plan not found",
      detail:
        "The free plan is not available at this time. Select another plan or review your account settings.",
    },
  },

  PLAN_INVALID: {
    status: 400,
    code: "PLAN_INVALID",
    serenity: "error",
    es: {
      title: "Plan inválido",
      detail:
        "El plan seleccionado no es válido o no puede aplicarse. Revisa las opciones de planes disponibles.",
    },
    en: {
      title: "Invalid plan",
      detail:
        "The selected plan is not valid or cannot be applied. Review the available plan options.",
    },
  },

  PLAN_INVALID_EMPLOYEE_LIMIT: {
    status: 403,
    code: "PLAN_INVALID_EMPLOYEE_LIMIT",
    serenity: "warning",
    es: {
      title: "Límite de empleados alcanzado",
      detail:
        "El plan actual no permite agregar más empleados. Considera actualizar tu plan si necesitas ampliar tu equipo.",
    },
    en: {
      title: "Employee limit reached",
      detail:
        "Your current plan does not allow adding more employees. Consider upgrading your plan if you need to expand your team.",
    },
  },

  PLAN_LIMIT_REACHED: {
    status: 403,
    code: "PLAN_LIMIT_REACHED",
    serenity: "warning",
    es: {
      title: "Límite del plan alcanzado",
      detail:
        "Has alcanzado el máximo permitido por tu plan. Actualiza tu suscripción si necesitas más capacidad.",
    },
    en: {
      title: "Plan limit reached",
      detail:
        "You have reached the maximum allowed by your plan. Upgrade your subscription if you need more capacity.",
    },
  },

  PLAN_NOT_FOUND: {
    status: 404,
    code: "PLAN_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Plan no encontrado",
      detail:
        "No pudimos encontrar el plan solicitado. Verifica la información o elige un plan diferente.",
    },
    en: {
      title: "Plan not found",
      detail:
        "The requested plan could not be found. Verify the information or select a different plan.",
    },
  },

  PRODUCT_NOT_FOUND: {
    status: 404,
    code: "PRODUCT_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Producto no encontrado",
      detail:
        "No pudimos ubicar el producto solicitado. Puede haber sido eliminado o no pertenece a esta tienda.",
    },
    en: {
      title: "Product not found",
      detail:
        "The requested product could not be located. It may have been removed or may not belong to this store.",
    },
  },

  REGISTER_NOT_FOUND: {
    status: 404,
    code: "REGISTER_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Registro no encontrado",
      detail:
        "No se encontró el registro solicitado. Verifica el identificador o selecciona un registro válido.",
    },
    en: {
      title: "Register not found",
      detail:
        "The requested record was not found. Verify the identifier or select a valid register.",
    },
  },

  ROLE_INVALID: {
    status: 400,
    code: "ROLE_INVALID",
    serenity: "error",
    es: {
      title: "Rol inválido",
      detail:
        "El rol especificado no es válido o no existe en la plataforma. Selecciona un rol correcto para continuar.",
    },
    en: {
      title: "Invalid role",
      detail:
        "The specified role is invalid or does not exist in the platform. Select a correct role to continue.",
    },
  },

  SALE_NOT_FOUND: {
    status: 404,
    code: "SALE_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Venta no encontrada",
      detail:
        "No se encontró la venta solicitada. Verifica los datos o selecciona otra venta de la lista.",
    },
    en: {
      title: "Sale not found",
      detail:
        "The requested sale could not be found. Verify the data or select another sale from the list.",
    },
  },

  SALE_STATUS_ALREADY_SET: {
    status: 400,
    code: "SALE_STATUS_ALREADY_SET",
    serenity: "warning",
    es: {
      title: "Estado ya establecido",
      detail:
        "La venta ya tiene este estado asignado. No es necesario volver a aplicarlo.",
    },
    en: {
      title: "Sale status already set",
      detail:
        "The sale already has this status assigned. There is no need to apply it again.",
    },
  },

  SESSION_ALREADY_CLOSED: {
    status: 400,
    code: "SESSION_ALREADY_CLOSED",
    serenity: "warning",
    es: {
      title: "Sesión cerrada",
      detail:
        "La sesión ya se encuentra cerrada y no puede modificarse. Abre una nueva sesión para continuar.",
    },
    en: {
      title: "Session already closed",
      detail:
        "The session is already closed and cannot be modified. Start a new session to continue.",
    },
  },

  SESSION_ALREADY_OPEN: {
    status: 400,
    code: "SESSION_ALREADY_OPEN",
    serenity: "warning",
    es: {
      title: "Sesión ya abierta",
      detail:
        "Esta caja ya tiene una sesión activa. Cierra la sesión actual si deseas abrir una nueva.",
    },
    en: {
      title: "Session already open",
      detail:
        "This register already has an active session. Close the current session if you want to start a new one.",
    },
  },

  SESSION_NOT_FOUND: {
    status: 404,
    code: "SESSION_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Sesión no encontrada",
      detail:
        "No pudimos encontrar la sesión solicitada. Verifica la información e inténtalo nuevamente.",
    },
    en: {
      title: "Session not found",
      detail:
        "The requested session could not be located. Verify the information and try again.",
    },
  },

  STORE_ALREADY_ACTIVE: {
    status: 400,
    code: "STORE_ALREADY_ACTIVE",
    serenity: "warning",
    es: {
      title: "La tienda ya está activa",
      detail:
        "La tienda ya se encuentra activada. No es necesario realizar esta acción nuevamente.",
    },
    en: {
      title: "Store already active",
      detail:
        "The store is already active. There is no need to perform this action again.",
    },
  },

  STORE_ALREADY_INACTIVE: {
    status: 400,
    code: "STORE_ALREADY_INACTIVE",
    serenity: "warning",
    es: {
      title: "La tienda ya está inactiva",
      detail:
        "La tienda ya se encuentra desactivada. No hay más acciones necesarias.",
    },
    en: {
      title: "Store already inactive",
      detail: "The store is already inactive. No further action is required.",
    },
  },

  STORE_DEACTIVATED: {
    status: 403,
    code: "STORE_DEACTIVATED",
    serenity: "error",
    es: {
      title: "Tienda desactivada",
      detail:
        "La tienda está desactivada y no puede realizar operaciones. Actívala desde la configuración para continuar.",
    },
    en: {
      title: "Store deactivated",
      detail:
        "This store is deactivated and cannot operate. Activate it from the settings to continue.",
    },
  },

  STORE_INACTIVE: {
    status: 403,
    code: "STORE_INACTIVE",
    serenity: "error",
    es: {
      title: "Tienda inactiva",
      detail:
        "La tienda está actualmente inactiva y no puede usarse. Actívala o selecciona otra tienda disponible.",
    },
    en: {
      title: "Inactive store",
      detail:
        "The store is currently inactive and cannot be used. Activate it or select another available store.",
    },
  },

  STORE_INACTIVE_EMPLOYEE: {
    status: 403,
    code: "STORE_INACTIVE_EMPLOYEE",
    serenity: "error",
    es: {
      title: "Empleado inactivo en tienda",
      detail:
        "Tu estado como empleado en esta tienda está inactivo. Contacta al administrador para reactivar tu acceso.",
    },
    en: {
      title: "Inactive employee in store",
      detail:
        "Your employee status in this store is inactive. Contact the administrator to restore your access.",
    },
  },

  STORE_INACTIVE_OWNER: {
    status: 403,
    code: "STORE_INACTIVE_OWNER",
    serenity: "error",
    es: {
      title: "Dueño inactivo",
      detail:
        "El dueño del negocio está inactivo y no puede realizar acciones en la tienda. Activa su cuenta para continuar.",
    },
    en: {
      title: "Inactive owner",
      detail:
        "The business owner is inactive and cannot perform actions in the store. Activate their account to continue.",
    },
  },

  STORE_LIMIT_REACHED: {
    status: 403,
    code: "STORE_LIMIT_REACHED",
    serenity: "warning",
    es: {
      title: "Límite de tiendas",
      detail:
        "Has llegado al límite de tiendas permitido por tu plan. Actualiza tu suscripción si necesitas agregar más tiendas.",
    },
    en: {
      title: "Store limit reached",
      detail:
        "You have reached the maximum number of stores allowed by your plan. Upgrade your subscription if you need to add more stores.",
    },
  },

  STORE_NOT_FOUND: {
    status: 404,
    code: "STORE_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Tienda no encontrada",
      detail:
        "No pudimos encontrar la tienda solicitada. Puede haber sido eliminada o no pertenece a tu negocio.",
    },
    en: {
      title: "Store not found",
      detail:
        "The requested store could not be found. It may have been deleted or may not belong to your business.",
    },
  },

  SUBSCRIPTION_NOT_FOUND: {
    status: 404,
    code: "SUBSCRIPTION_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Suscripción no encontrada",
      detail:
        "No pudimos encontrar la suscripción asociada a tu cuenta. Revisa tu historial de pagos o configura un nuevo plan.",
    },
    en: {
      title: "Subscription not found",
      detail:
        "We could not find the subscription associated with your account. Review your billing history or set up a new plan.",
    },
  },
  AGENT_ON: {
    status: 200,
    code: "AGENT_ON",
    serenity: "success",
    es: {
      title: "Agente activo",
      detail: "El agente MPOS-Core se encuentra en funcionamiento.",
    },
    en: {
      title: "Agent active",
      detail: "The MPOS-Core agent is currently running.",
    },
  },

  AGENT_OFF: {
    status: 503,
    code: "AGENT_OFF",
    serenity: "error",
    es: {
      title: "Agente desactivado",
      detail:
        "El agente MPOS-Core está apagado y no puede procesar solicitudes.",
    },
    en: {
      title: "Agent disabled",
      detail: "The MPOS-Core agent is turned off and cannot process requests.",
    },
  },

  DEFAULT_PRINTER_GET: {
    status: 200,
    code: "DEFAULT_PRINTER_GET",
    serenity: "info",
    es: {
      title: "Impresora obtenida",
      detail: "Se recuperó la impresora predeterminada del sistema.",
    },
    en: {
      title: "Default printer retrieved",
      detail: "The system default printer was successfully retrieved.",
    },
  },

  DEFAULT_PRINTER_SET: {
    status: 200,
    code: "DEFAULT_PRINTER_SET",
    serenity: "success",
    es: {
      title: "Impresora configurada",
      detail: "La impresora predeterminada fue configurada correctamente.",
    },
    en: {
      title: "Default printer set",
      detail: "The default printer has been set successfully.",
    },
  },

  DEFAULT_PRINTER_INVALID: {
    status: 400,
    code: "DEFAULT_PRINTER_INVALID",
    serenity: "error",
    es: {
      title: "Parámetros inválidos",
      detail: "El identificador de la impresora predeterminada no es válido.",
    },
    en: {
      title: "Invalid parameters",
      detail: "The provided default printer identifiers are invalid.",
    },
  },

  PRINTER_LIST_EMPTY: {
    status: 200,
    code: "PRINTER_LIST_EMPTY",
    serenity: "warning",
    es: {
      title: "No se encontraron impresoras",
      detail:
        "No se detectó ninguna impresora conectada. Conecta una impresora térmica para continuar.",
    },
    en: {
      title: "No printers found",
      detail:
        "No printers were detected. Please connect a thermal printer to continue.",
    },
  },

  PRINTER_LIST_OK: {
    status: 200,
    code: "PRINTER_LIST_OK",
    serenity: "success",
    es: {
      title: "Impresoras detectadas",
      detail: "La lista de impresoras fue obtenida correctamente.",
    },
    en: {
      title: "Printers detected",
      detail: "The printer list was retrieved successfully.",
    },
  },

  USB_ACCESS_DENIED: {
    status: 500,
    code: "USB_ACCESS_DENIED",
    serenity: "error",
    es: {
      title: "Acceso denegado al USB",
      detail:
        "No fue posible acceder al dispositivo USB. Verifica permisos o controladores.",
    },
    en: {
      title: "USB access denied",
      detail:
        "The USB device could not be accessed. Check permissions or required drivers.",
    },
  },

  THERMAL_PRINTER_NOT_FOUND: {
    status: 404,
    code: "THERMAL_PRINTER_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Impresora térmica no encontrada",
      detail:
        "No se detectó ninguna impresora térmica compatible. Conéctala e inténtalo de nuevo.",
    },
    en: {
      title: "Thermal printer not found",
      detail:
        "No compatible thermal printer was detected. Connect one and try again.",
    },
  },

  USB_OUT_ENDPOINT_NOT_FOUND: {
    status: 500,
    code: "USB_OUT_ENDPOINT_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Puerto USB no disponible",
      detail:
        "La impresora no tiene un endpoint USB OUT disponible para enviar datos.",
    },
    en: {
      title: "USB OUT endpoint missing",
      detail:
        "The printer does not provide a valid USB OUT endpoint to send data.",
    },
  },

  PRINT_TEST_ERROR: {
    status: 500,
    code: "PRINT_TEST_ERROR",
    serenity: "error",
    es: {
      title: "Error en impresión de prueba",
      detail:
        "No se pudo imprimir el ticket de prueba. Revisa la conexión de la impresora.",
    },
    en: {
      title: "Test print failed",
      detail:
        "The test ticket could not be printed. Check the printer connection.",
    },
  },

  PRINT_TEST_OK: {
    status: 200,
    code: "PRINT_TEST_OK",
    serenity: "success",
    es: {
      title: "Impresión de prueba exitosa",
      detail: "El ticket de prueba se imprimió correctamente.",
    },
    en: {
      title: "Test print successful",
      detail: "The test ticket was printed successfully.",
    },
  },

  PRINT_SALE_ERROR: {
    status: 500,
    code: "PRINT_SALE_ERROR",
    serenity: "error",
    es: {
      title: "Error al imprimir venta",
      detail:
        "No se pudo imprimir el ticket de la venta. Revisa la impresora e inténtalo nuevamente.",
    },
    en: {
      title: "Sale print failed",
      detail:
        "The sale receipt could not be printed. Check the printer and try again.",
    },
  },

  PRINT_SALE_OK: {
    status: 200,
    code: "PRINT_SALE_OK",
    serenity: "success",
    es: {
      title: "Venta impresa",
      detail: "El ticket de la venta fue impreso correctamente.",
    },
    en: {
      title: "Sale printed",
      detail: "The sale receipt was printed successfully.",
    },
  },
  CUSTOMER_NOT_FOUND: {
    status: 404,
    code: "CUSTOMER_NOT_FOUND",
    serenity: "error",
    es: {
      title: "Cliente no encontrado",
      detail: "No se encontró el cliente solicitado en la tienda activa.",
    },
    en: {
      title: "Customer not found",
      detail: "The requested customer was not found in the active store.",
    },
  },
  CUSTOMER_INACTIVE: {
    status: 400,
    code: "CUSTOMER_INACTIVE",
    serenity: "warning",
    es: {
      title: "Cliente inactivo",
      detail: "El cliente está inactivo y no puede usarse para la venta.",
    },
    en: {
      title: "Inactive customer",
      detail: "The customer is inactive and cannot be used in this sale.",
    },
  },
  CUSTOMER_NAME_REQUIRED: {
    status: 400,
    code: "CUSTOMER_NAME_REQUIRED",
    serenity: "warning",
    es: {
      title: "Nombre requerido",
      detail: "Debes ingresar el nombre del cliente para continuar.",
    },
    en: {
      title: "Name required",
      detail: "You must enter the customer name to continue.",
    },
  },
  CUSTOMER_PHONE_REQUIRED: {
    status: 400,
    code: "CUSTOMER_PHONE_REQUIRED",
    serenity: "warning",
    es: {
      title: "Teléfono requerido",
      detail: "Debes ingresar un teléfono de cliente para continuar.",
    },
    en: {
      title: "Phone required",
      detail: "You must enter a customer phone number to continue.",
    },
  },
  CUSTOMER_ALREADY_EXISTS_PHONE: {
    status: 409,
    code: "CUSTOMER_ALREADY_EXISTS_PHONE",
    serenity: "warning",
    es: {
      title: "Teléfono duplicado",
      detail: "Ya existe un cliente con ese teléfono en esta tienda.",
    },
    en: {
      title: "Duplicate phone",
      detail: "A customer with this phone already exists in this store.",
    },
  },
  CUSTOMER_ALREADY_EXISTS_EMAIL: {
    status: 409,
    code: "CUSTOMER_ALREADY_EXISTS_EMAIL",
    serenity: "warning",
    es: {
      title: "Email duplicado",
      detail: "Ya existe un cliente con ese email en esta tienda.",
    },
    en: {
      title: "Duplicate email",
      detail: "A customer with this email already exists in this store.",
    },
  },
  FAILED_TO_FETCH: {
    status: 503,
    code: "FAILED_TO_FETCH",
    serenity: "error",
    es: {
      title: "No se pudo conectar con el agente",
      detail:
        "No fue posible establecer comunicación con el agente MPOS-Core. Esto suele ocurrir cuando el agente está cerrado, bloqueado por el firewall o no se encuentra ejecutándose.",
    },
    en: {
      title: "Failed to connect to agent",
      detail:
        "The system was unable to communicate with the MPOS-Core agent. This usually happens when the agent is closed, blocked by the firewall, or not running.",
    },
  },
};

export type ErrorCode = keyof typeof CODES;
