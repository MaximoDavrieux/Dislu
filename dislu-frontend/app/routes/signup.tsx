import {SignupForm} from "app/components/signup"

export default function _Signup() {
    return (
        <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm">
                <SignupForm logo={{
                    url: "",
                    src: "",
                    alt: "",
                    title: undefined
                }}/>
            </div>
        </div>
    )
}