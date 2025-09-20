import {Button} from "~/components/ui/button";
import {Input} from "~/components/ui/input";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "~/components/ui/card";
import {Label} from "~/components/ui/label";


interface SignupProps {
    heading?: string;
    logo: {
        url: string;
        src: string;
        alt: string;
        title?: string;
    };
    buttonText?: string;
    googleText?: string;
    signupText?: string;
    signupUrl?: string;
}

const SignupForm = ({
                        buttonText = "Crear cuenta",
                    }: SignupProps) => {
    return (
        <div className={"flex flex-col gap-6"}>
            <Card>
                <CardHeader>
                    <div><CardTitle className="text-2xl">Registrate

                    </CardTitle>
                        <img
                            src="/logo-dark.png"
                            alt="Dislu Logo Dark"
                            className="h-8 w-8 object-contain hidden dark:block"
                        />
                    </div>
                    <CardDescription>
                        Ingresa tus datos
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form>
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    type="email"
                                    placeholder="Email"
                                    className="text-sm"
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    type="password"
                                    placeholder="Password"
                                    className="text-sm"
                                    required
                                />
                            </div>
                            <Input
                                type="password"
                                placeholder="Confirm Password"
                                className="text-sm"
                                required
                            />
                            <Button type="submit" className="w-full">
                                {buttonText}
                            </Button>
                        </div>
                        <div className="mt-4 text-center text-sm">
                            Ya estas registrado?{" "}
                            <a
                                href="/login_dummy"
                                className="text-primary font-medium hover:underline">
                                Login
                            </a>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};

export {
    SignupForm
};
