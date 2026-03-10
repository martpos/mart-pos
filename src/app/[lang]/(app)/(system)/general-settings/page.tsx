import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createServer } from "@/lib/supabase/server";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CardTitle as TypoCardTitle,
  PageTitle,
  Text,
} from "@/components/typography";
import { LogoutSessionButton } from "./_components/logout-session-button";
import { ThemeModeSelector } from "./_components/theme-mode-selector";

function formatDateTime(value?: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function maskEmail(email?: string | null) {
  const value = String(email || "").trim();
  if (!value || !value.includes("@")) return "Not available";
  const [name, domain] = value.split("@");
  if (!domain) return "Not available";
  if (name.length <= 2) return `${name[0] || "*"}***@${domain}`;
  return `${name.slice(0, 2)}***@${domain}`;
}

export default async function Page() {
  const supabase = await createServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;

  const email = maskEmail(user?.email);
  const lastSignIn = formatDateTime(user?.last_sign_in_at);
  const createdAt = formatDateTime(user?.created_at);
  const provider =
    user?.app_metadata?.provider ||
    user?.app_metadata?.providers?.[0] ||
    "email";
  const isVerified =
    !!user?.confirmed_at || !!user?.user_metadata?.email_verified;

  return (
    <div className="mx-auto w-full p-4 sm:p-6">
      <div className="mb-6">
        <PageTitle>General Settings</PageTitle>
        <Text variant="muted">
          Manage your account, language, appearance and session options.
        </Text>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <TypoCardTitle>Auth Account</TypoCardTitle>
            <Text variant="muted">Manage your basic account information</Text>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Text variant="caption">Email address</Text>
              <Text weight="medium">{email}</Text>
            </div>

            <div>
              <Text variant="caption">Last sign-in</Text>
              <Text weight="medium">{lastSignIn}</Text>
            </div>

            <div>
              <Text variant="caption">Provider</Text>
              <Text weight="medium" className="capitalize">
                {String(provider)}
              </Text>
            </div>

            <div>
              <Text variant="caption">Account created</Text>
              <Text weight="medium">{createdAt}</Text>
            </div>

            <div>
              <Text variant="caption">Verification status</Text>
              <Badge className="mt-1" variant="secondary">
                {isVerified ? "Verified" : "Unverified"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <TypoCardTitle>Language</TypoCardTitle>
            <Text variant="muted">Select your preferred app language</Text>
          </CardHeader>
          <CardContent>
            <Select defaultValue="en">
              <SelectTrigger className="w-fit">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <TypoCardTitle>Appearance</TypoCardTitle>
            <Text variant="muted">Customize the app colors and theme</Text>
          </CardHeader>
          <CardContent>
            <ThemeModeSelector />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <TypoCardTitle>Session</TypoCardTitle>
            <Text variant="muted">
              Sign out from your current session safely
            </Text>
          </CardHeader>
          <CardContent>
            <LogoutSessionButton />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
