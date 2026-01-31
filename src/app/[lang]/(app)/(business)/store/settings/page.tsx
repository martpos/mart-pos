import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

export default function Page() {
  return (
    <div>
      <div className="w-full flex justify-center flex-col px-48 h-40 max-w-5xl">
        <h1 className="text-2xl font-bold">Store Settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage your store settings and preferences.
        </p>
      </div>
      <Separator className="my-8" />
      <div className="flex items-center justify-center lg:px-48 p-4 pb-24">
        <div className="w-full max-w-5xl space-y-12">
          {/* STORE LOGO */}
          <form>
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
              <div>
                <h2 className="font-semibold text-foreground">Store logo</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Upload your store logo.
                </p>
              </div>

              <div className="md:col-span-2 space-y-4">
                <Field className="gap-2">
                  <FieldLabel htmlFor="logo">Logo</FieldLabel>
                  <Input id="logo" type="file" accept="image/*" />
                  <FieldDescription>
                    Recommended size: 512×512 PNG or JPG.
                  </FieldDescription>
                </Field>

                <div className="flex justify-end">
                  <Button type="submit">Save changes</Button>
                </div>
              </div>
            </div>
          </form>
          <Separator />

          {/* STORE INFORMATION */}
          <form>
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
              <div>
                <h2 className="font-semibold text-foreground">
                  Store information
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Update your store’s basic information.
                </p>
              </div>

              <div className="md:col-span-2 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                  {/* Store name */}
                  <div className="col-span-full sm:col-span-3">
                    <Field className="gap-2">
                      <FieldLabel htmlFor="store-name">Store name</FieldLabel>
                      <Input
                        id="store-name"
                        name="storeName"
                        placeholder="MartPOS"
                      />
                    </Field>
                  </div>

                  {/* Phone */}
                  <div className="col-span-full sm:col-span-3">
                    <Field className="gap-2">
                      <FieldLabel htmlFor="phone">Phone</FieldLabel>
                      <Input
                        id="phone"
                        name="phone"
                        placeholder="+1 555 123 4567"
                      />
                    </Field>
                  </div>

                  {/* Address */}
                  <div className="col-span-full">
                    <Field className="gap-2">
                      <FieldLabel htmlFor="address">Address</FieldLabel>
                      <Input
                        id="address"
                        name="address"
                        placeholder="123 Main Street"
                      />
                    </Field>
                  </div>

                  {/* City */}
                  <div className="col-span-full sm:col-span-3">
                    <Field className="gap-2">
                      <FieldLabel htmlFor="city">City</FieldLabel>
                      <Input id="city" name="city" placeholder="Los Angeles" />
                    </Field>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit">Save changes</Button>
                </div>
              </div>
            </div>
          </form>

          <Separator />

          {/* STORE STATUS */}
          <form>
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
              <div>
                <h2 className="font-semibold text-foreground">Store status</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Temporarily disable your store.
                </p>
              </div>

              <div className="md:col-span-2 space-y-4">
                <div className="flex justify-end">
                  <Button type="submit" variant="destructive">
                    Deactivate Store
                  </Button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
