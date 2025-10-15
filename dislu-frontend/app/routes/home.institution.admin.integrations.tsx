import { Button } from "~/components/ui/button";


export default function Integrations() {
    return (
        <div className="grid w-full">
            <h1 className="text-2xl font-bold">AdaptarIA</h1>
            <div className="mt-[50px] justify-center items-center w-full text-center px-8">
                <h1 className="text-xl font-bold">
                    No tienes contratado este servicio
                </h1>
                <Button className="w-full max-w-2xl bg-purple-400 text-lg py-8 rounded-xl">
                    Contratar AdaptarIA
                </Button>
            </div>
        </div>
    );
}
