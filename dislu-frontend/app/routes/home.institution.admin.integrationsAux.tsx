import { Button } from "~/components/ui/button";


export default function Integrations() {
    return (
        <div className="grid w-full">
            <h1 className="text-2xl font-bold">AdaptarIA</h1>
            <div className="grid items-start space-y-8 my-6">
                <div className="flex">
                    <h1 className="text-xl font-bold">
                        Estado:{" "}
                    </h1>
                    <h1 className="text-xl  text-red-400 font-bold">
                        Migracion no realizada
                    </h1>

                </div>

                <div className="flex">
                    <h1 className="text-xl  text-red-400 font-bold">
                        La sincronizacion con adaptarIA no se encuentra activa
                    </h1>
                </div>

            </div>

            <div className="mt-[50px] justify-center items-center w-full text-center px-8">
                <Button className="w-full max-w-2xl bg-purple-400 text-lg py-8 rounded-xl">
                    Iniciar Migracion
                </Button>
            </div>
        </div>
    );
}
