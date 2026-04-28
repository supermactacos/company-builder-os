import { signInWithMagicLink } from "@/app/login/actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const p = await searchParams;

  return (
    <div className="flex min-h-full flex-1 items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Company Builder OS</CardTitle>
          <CardDescription>
            Private workspace for ideas, PRDs, decisions, and launch. Sign in
            with a magic link.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <LoginForm action={signInWithMagicLink} />
          {p.error ? (
            <p className="text-destructive text-center text-sm" role="alert">
              {p.error}
            </p>
          ) : null}
          <p className="text-muted-foreground text-center text-xs">
            By continuing you agree this instance is for your own use.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
