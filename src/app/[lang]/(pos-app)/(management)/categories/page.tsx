"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { createCategory } from "./actions";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";

type Category = {
  id: string;
  name: string;
  is_active: boolean;
};

const formSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
});

export default function CategoriesPage() {
  const supabase = createClient();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // React Hook Form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    setLoading(true);
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, is_active")
      .order("created_at", { ascending: true });

    if (error) console.error(error);
    else setCategories(data || []);

    setLoading(false);
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const formData = new FormData();
      formData.append("name", values.name);

      await createCategory(formData);
      await fetchCategories();
      form.reset();
    } catch (err) {
      console.error("Error al crear categoría:", err);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Categorías</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de la categoría</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej. General" {...field} />
                    </FormControl>
                    <FormDescription>
                      Este nombre aparecerá en los productos y reportes.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={loading}>
                {loading ? "Guardando..." : "Agregar categoría"}
              </Button>
            </form>
          </Form>

          <div className="mt-6">
            {loading && categories.length === 0 ? (
              <p className="text-muted-foreground">Cargando...</p>
            ) : categories.length === 0 ? (
              <p className="text-muted-foreground">
                No tienes categorías todavía. Agrega la primera 👆
              </p>
            ) : (
              <ul className="divide-y">
                {categories.map((cat) => (
                  <li key={cat.id} className="py-2 flex justify-between">
                    <span>{cat.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {cat.is_active ? "Activo" : "Inactivo"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
