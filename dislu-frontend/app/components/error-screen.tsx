

export function ErrorScreen({ caught }: { caught: unknown }) {
    if ((caught as any)?.response_data) {
        return (
            <div className="text-center mt-10">
                <h1 className="text-2xl font-bold text-red-500">
                    {(caught as any).response_data?.error}
                </h1>
            </div>)
    }

    return (
        <div className="text-center mt-10">
            <h1 className="text-2xl font-bold text-red-500">Unexpected Error</h1>
            <p>{(caught as Error)?.message}</p>
        </div>
    );
}
