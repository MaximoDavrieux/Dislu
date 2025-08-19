import {cn} from "~/lib/utils"
import {Button} from "~/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "~/components/ui/card"
import {Input} from "~/components/ui/input"
import {Label} from "~/components/ui/label"
import {useNavigation} from "@remix-run/react"

export function LoginForm({
                              className,
                              ...props
                          }: React.ComponentPropsWithoutRef<"div">) {

    const navigation = useNavigation();

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card>
                <CardHeader>
                    <div><CardTitle className="text-2xl">Dislu Login

                    </CardTitle>
                    <img
                        src="/logo-dark.png"
                        alt="Dislu Logo Dark"
                        className="h-8 w-8 object-contain hidden dark:block"
                    />
                        </div>
                    <CardDescription>
                        Ingresa tu mail para ingresar a tu cuenta
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form>
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="m@example.com"
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                    <a
                                        href="/forgot-password"
                                        className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                                    >
                                        Olvidaste tu contraseña?
                                    </a>
                                </div>
                                <Input id="password" type="password" required/>
                            </div>
                            <Button type="submit" disabled={navigation.state === "submitting"} className="w-full">
                                Login
                            </Button>
                            <Button variant="outline" className="w-full">
                                Ingresar con Google
                            </Button>
                        </div>
                        <div className="mt-4 text-center text-sm">
                            No tenes una cuenta?{" "}
                            <a
                               href="/signup"
                               className="underline underline-offset-4">
                                Registrarse
                            </a>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
