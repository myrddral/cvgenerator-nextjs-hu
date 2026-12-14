"use client"
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password"
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useRouter } from "@/i18n/navigation"
import { api } from "@/convex/_generated/api"

export function SignInForm() {
  const { signIn, pending: signInPending } = useSignInWithUsernamePassword(api.auth)
  const { signUp, pending: signUpPending } = useSignUpWithUsernamePassword(api.auth)
  const router = useRouter()
  const t = useTranslations("Auth")
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn")
  const [formError, setFormError] = useState<string | null>(null)

  const schema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .min(1, { message: t("validation.emailRequired") })
          .email({ message: t("validation.emailInvalid") }),
        password: z.string().min(DEFAULT_MIN_PASSWORD_LENGTH, {
          message: t("validation.passwordTooShort", { min: DEFAULT_MIN_PASSWORD_LENGTH }),
        }),
      }),
    [t]
  )

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  })

  async function onSubmit({ email, password }: z.infer<typeof schema>) {
    setFormError(null)
    const credentials = { username: email, password }
    const result = flow === "signIn" ? await signIn(credentials) : await signUp(credentials)
    if (result.status === "complete") {
      router.push("/")
      return
    }
    switch (result.userError.error) {
      case "USER_NOT_FOUND":
      case "INVALID_CREDENTIALS":
        return setFormError(t("invalidCredentials"))
      case "USERNAME_TAKEN":
        return setFormError(t("emailTaken"))
      case "PASSWORD_TOO_COMMON":
        return setFormError(t("passwordTooCommon"))
      case "PASSWORD_TOO_SHORT":
        return setFormError(t("validation.passwordTooShort", { min: result.userError.minimumLength }))
      case "RATE_LIMITED":
        return setFormError(t("rateLimited", { seconds: Math.ceil(result.userError.retryAfterMs / 1000) }))
      case "OTHER_ERROR":
        console.error("Authentication failed:", result.userError.cause)
        return setFormError(t("genericError"))
      default:
        return setFormError(t("genericError"))
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col space-y-8 md:max-w-[420px]">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="relative w-full">
              <FormLabel className="text-foreground">{t("emailLabel")}</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="username" placeholder={t("emailPlaceholder")} {...field} />
              </FormControl>
              <FormMessage className="absolute -bottom-5 animate-in fade-in-0" />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem className="relative w-full">
              <FormLabel className="text-foreground">{t("passwordLabel")}</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  autoComplete={flow === "signIn" ? "current-password" : "new-password"}
                  placeholder={t("passwordPlaceholder", { min: DEFAULT_MIN_PASSWORD_LENGTH })}
                  {...field}
                />
              </FormControl>
              <FormMessage className="absolute -bottom-5 animate-in fade-in-0" />
            </FormItem>
          )}
        />
        {formError ? <p className="text-[0.8rem] font-medium text-destructive">{formError}</p> : null}
        <Button type="submit" disabled={signInPending || signUpPending}>
          {flow === "signIn" ? t("signInSubmit") : t("signUpSubmit")}
        </Button>
        <Button
          type="button"
          variant="link"
          className="self-start px-0"
          onClick={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}
        >
          {flow === "signIn" ? t("toggleToSignUp") : t("toggleToSignIn")}
        </Button>
      </form>
    </Form>
  )
}
