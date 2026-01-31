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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconCashRegister } from "@tabler/icons-react";
import {
  KeyRound,
  MoreHorizontal,
  Pencil,
  Power,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

export interface CashRegister {
  id: string;
  name: string;
  status: "active" | "inactive" | "blocked";
  hasPin: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface CashRegisterCardProps {
  register: CashRegister;
  onChangeName?: (id: string, name: string) => void;
  onChangePin?: (id: string, pin: string) => void;
  onToggleStatus?: (id: string) => void;
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "hace un momento";
  if (diffInSeconds < 3600) return `hace ${Math.floor(diffInSeconds / 60)} min`;
  if (diffInSeconds < 86400)
    return `hace ${Math.floor(diffInSeconds / 3600)} h`;
  if (diffInSeconds < 2592000)
    return `hace ${Math.floor(diffInSeconds / 86400)} d`;
  return date.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function CashRegisterCard({
  register,
  onChangeName,
  onChangePin,
  onToggleStatus,
}: CashRegisterCardProps) {
  const [nameDialogOpen, setNameDialogOpen] = useState(false);
  const [pinDialogOpen, setPinDialogOpen] = useState(false);
  const [newName, setNewName] = useState(register.name);
  const [newPin, setNewPin] = useState("");

  const statusConfig = {
    active: {
      label: "Activa",
      className: "bg-emerald-500/15 text-emerald-700 border-emerald-500/20",
    },
    inactive: {
      label: "Inactiva",
      className: "bg-muted text-muted-foreground border-border",
    },
    blocked: {
      label: "Bloqueada",
      className: "bg-destructive/15 text-destructive border-destructive/20",
    },
  };

  const handleSaveName = () => {
    onChangeName?.(register.id, newName);
    setNameDialogOpen(false);
  };

  const handleSavePin = () => {
    onChangePin?.(register.id, newPin);
    setPinDialogOpen(false);
    setNewPin("");
  };

  const showSecurityWarning = !register.hasPin;

  return (
    <TooltipProvider>
      <Card
        className={`flex md:h-16 w-full items-center justify-center p-2 ${showSecurityWarning ? "border-amber-500/5! bg-amber-500/5!" : ""}`}
      >
        <div className="flex w-full items-center justify-between">
          <div className="flex items-start gap-3 min-w-0">
            {/* Name + Status */}
            <span className="h-12 w-12 flex items-center justify-center rounded-md bg-primary/10 text-primary/80">
              <IconCashRegister className="size-5! text-muted-foreground/30 stroke-1!" />
            </span>
            <div className="min-w-0">
              <span className="font-medium text-sm truncate block">
                {register.name}
              </span>
              <Badge
                variant="outline"
                className={`mt-0.5 text-[10px] px-1.5 py-0 ${statusConfig[register.status].className}`}
              >
                {statusConfig[register.status].label}
              </Badge>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => !register.hasPin && setPinDialogOpen(true)}
                  className={`shrink-0 p-[2.5px] cursor-pointer rounded-md transition-colors ${
                    register.hasPin
                      ? "text-emerald-600 bg-emerald-500/10"
                      : "text-amber-600 bg-amber-500/15 hover:bg-amber-500/25 cursor-pointer"
                  }`}
                >
                  {register.hasPin ? (
                    <ShieldCheck className="size-3!" />
                  ) : (
                    <ShieldAlert className="size-3!" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">
                {register.hasPin
                  ? "Caja protegida con PIN"
                  : "Sin PIN - Caja desprotegida. Haz clic para agregar"}
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Right side: Dates + Actions */}
          <div className="flex items-center gap-4 shrink-0">
            {/* Dates */}
            <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground">
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wide opacity-60">
                  Creada
                </div>
                <div>{formatDate(register.createdAt)}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wide opacity-60">
                  Actualizada
                </div>
                <div>{formatRelativeTime(register.updatedAt)}</div>
              </div>
            </div>

            {/* Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8">
                  <MoreHorizontal className="size-4" />
                  <span className="sr-only">Acciones</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setNameDialogOpen(true)}>
                  <Pencil className="size-4" />
                  Cambiar nombre
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPinDialogOpen(true)}>
                  <KeyRound className="size-4" />
                  {register.hasPin ? "Cambiar PIN" : "Establecer PIN"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onToggleStatus?.(register.id)}>
                  <Power className="size-4" />
                  {register.status === "active" ? "Desactivar" : "Activar"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {/* Left side: Name + Status + Security indicator */}
      </Card>

      {/* Change Name Dialog */}
      <Dialog open={nameDialogOpen} onOpenChange={setNameDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cambiar nombre</DialogTitle>
            <DialogDescription>
              Ingresa el nuevo nombre para la caja registradora.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej: Caja Principal"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNameDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveName}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change PIN Dialog */}
      <Dialog open={pinDialogOpen} onOpenChange={setPinDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {register.hasPin ? "Cambiar PIN" : "Establecer PIN"}
            </DialogTitle>
            <DialogDescription>
              {register.hasPin
                ? "Ingresa el nuevo PIN de seguridad."
                : "Establece un PIN para proteger esta caja."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="pin">PIN</Label>
            <Input
              id="pin"
              type="password"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="****"
              maxLength={6}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPinDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSavePin}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}
