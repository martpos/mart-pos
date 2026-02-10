"use client";

import { toggleEmployeeStatusAction } from "@/pos/actions/toggle-employee-status";
import { updateEmployeeDataAction } from "@/pos/actions/update-employee-data";
import { updateEmployeeRoleAction } from "@/pos/actions/update-employee-role";

export function useEmployeeActions() {
  const toggleStatus = async (employeeId: string) => {
    return await toggleEmployeeStatusAction(employeeId);
  };

  const updateData = async (params: {
    employeeId: string;
    fullName: string;
    phone: string;
    secondPhone: string;
    requiresPin: boolean;
  }) => {
    return await updateEmployeeDataAction(params);
  };

  const updateRole = async (employeeId: string, role: string) => {
    return await updateEmployeeRoleAction(employeeId, role);
  };

  return { toggleStatus, updateData, updateRole };
}
