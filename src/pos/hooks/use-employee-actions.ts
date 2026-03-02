"use client";

import { toggleEmployeeStatusAction } from "@/pos/actions/toggle-employee-status";
import { updateEmployeeDataAction } from "@/pos/actions/update-employee-data";
import { updateEmployeeRoleAction } from "@/pos/actions/update-employee-role";
import { deletePendingInvitationEmployeeAction } from "@/pos/actions/delete-pending-invitation-employee";
import { changeEmployeePinAction } from "@/pos/actions/change-employee-pin";

export function useEmployeeActions() {
  const toggleStatus = async (
    employeeId: string,
    active: boolean,
    actorEmployeeId: string,
  ) => {
    return await toggleEmployeeStatusAction(employeeId, active, actorEmployeeId);
  };

  const updateData = async (params: {
    employeeId: string;
    fullName: string;
    phone: string;
    secondPhone: string;
    requiresPin: boolean;
    actorEmployeeId: string;
  }) => {
    return await updateEmployeeDataAction(params);
  };

  const updateRole = async (
    employeeId: string,
    role: string,
    actorEmployeeId: string,
  ) => {
    return await updateEmployeeRoleAction(employeeId, role, actorEmployeeId);
  };

  const deletePendingInvitation = async (
    employeeId: string,
    actorEmployeeId: string,
  ) => {
    return await deletePendingInvitationEmployeeAction(
      employeeId,
      actorEmployeeId,
    );
  };

  const changeEmployeePin = async (
    employeeId: string,
    newPin: string,
    actorEmployeeId: string,
  ) => {
    return await changeEmployeePinAction(employeeId, newPin, actorEmployeeId);
  };

  return {
    toggleStatus,
    updateData,
    updateRole,
    deletePendingInvitation,
    changeEmployeePin,
  };
}
