"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconUserSquare } from "@tabler/icons-react";
import { MoreHorizontal, Pencil, Power, Trash, UserCog } from "lucide-react";
import { useState } from "react";

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "Admin" | "Manager" | "Cashier";
  active: boolean;
  lastLogin: Date;
  createdAt: Date;
}

interface EmployeeCardProps {
  employee: Employee;
  onEditInfo?: (id: string) => void;
  onChangeRole?: (id: string, role: Employee["role"]) => void;
  onToggleActive?: (id: string) => void;
  onDelete?: (id: string) => void;
}

function formatRelativeTime(date: Date): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);

  if (diff < 60) return "hace un momento";
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
  if (diff < 2592000) return `hace ${Math.floor(diff / 86400)} d`;

  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
  });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function EmployeeCard({
  employee,
  onEditInfo,
  onChangeRole,
  onToggleActive,
  onDelete,
}: EmployeeCardProps) {
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [newRole, setNewRole] = useState(employee.role);

  const roleConfig = {
    Admin: "bg-primary/15 text-primary border-primary/20",
    Manager: "bg-indigo-500/15 text-indigo-600 border-indigo-500/20",
    Cashier: "bg-muted text-muted-foreground border-border",
  };

  return (
    <TooltipProvider>
      <Card className="flex md:h-20 w-full items-center justify-center p-2">
        <div className="flex w-full items-center justify-between">
          {/* Left */}
          <div className="flex items-start gap-3 min-w-0">
            <span className="h-16 w-16 flex items-center justify-center rounded-md bg-primary/10">
              <IconUserSquare className="size-6! text-muted-foreground/40 stroke-1!" />
            </span>

            <div className="min-w-0">
              <span className="font-medium text-sm truncate block">
                {employee.name}
              </span>
              <div className="text-xs text-muted-foreground truncate">
                {employee.email}
              </div>
              <Badge
                variant="outline"
                className={`mt-0.5 text-[10px] px-1.5 py-0 ${roleConfig[employee.role]}`}
              >
                {employee.role}
              </Badge>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-md ${
                    employee.active
                      ? "bg-emerald-500/15 text-emerald-700"
                      : "bg-destructive/15 text-destructive"
                  }`}
                >
                  {employee.active ? "Activo" : "Inactivo"}
                </span>
              </TooltipTrigger>
              <TooltipContent side="right">Estado del empleado</TooltipContent>
            </Tooltip>
          </div>

          {/* Right */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground">
              <div className="text-right">
                <div className="text-[10px] uppercase opacity-60">
                  Último login
                </div>
                <div>{formatRelativeTime(employee.lastLogin)}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase opacity-60">Creado</div>
                <div>{formatDate(employee.createdAt)}</div>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEditInfo?.(employee.id)}>
                  <Pencil className="size-4" />
                  Editar información
                </DropdownMenuItem>

                <DropdownMenuItem onClick={() => setRoleDialogOpen(true)}>
                  <UserCog className="size-4" />
                  Cambiar rol
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={() => onToggleActive?.(employee.id)}>
                  <Power className="size-4" />
                  {employee.active ? "Desactivar" : "Activar"}
                </DropdownMenuItem>

                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => onDelete?.(employee.id)}
                >
                  <Trash className="size-4" />
                  Eliminar empleado
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </Card>

      {/* Change Role Dialog */}
      <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cambiar rol</DialogTitle>
            <DialogDescription>
              Selecciona el nuevo rol del empleado.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label>Rol</Label>
            <select
              className="w-full border rounded-md p-2 text-sm"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as Employee["role"])}
            >
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Cashier">Cashier</option>
            </select>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                onChangeRole?.(employee.id, newRole);
                setRoleDialogOpen(false);
              }}
            >
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}
