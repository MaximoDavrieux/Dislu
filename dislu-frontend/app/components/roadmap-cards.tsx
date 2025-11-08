import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "~/components/ui/card"
import {renderToString} from "react-dom/server";
import { Button } from "~/components/ui/button"

export type CardData = {
    title: string
    description: string
    value: string | React.ReactNode
    footerTitle: string | React.ReactNode
    footerSubtitle: string | React.ReactNode
    actions?: React.ReactNode[]
    link?: string
}

export type SectionCardsProps = {
    cards: CardData[]
}

export function RoadmapCards({ cards }: SectionCardsProps) {
    const getStatusBadge = (title: string | React.ReactNode) => {
        const titleString = typeof title === 'string' ? title : renderToString(title);
        const notGenerated = titleString.includes('No');
        return (
            <div
                className={`
                    inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap
                    ${notGenerated
                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' // Estilo para 'No generado'
                    : 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' // Estilo para 'Generado'
                }
                    shadow-sm
                `}
            >
                {title}
            </div>
        );
    };
    return (
        <div className="contents"> {/* 'contents' asegura que el contenedor no afecte el layout del padre */}
            {cards.map((card, index) => {
                const cardInner = (
                    <Card
                        key={index}
                        // CAMBIO CLAVE 2: Corregimos el hover para que sea visible (ej. color primario suave)
                        className="flex flex-row justify-between @container/card h-full transition-colors duration-200 bg-card hover:bg-[hsl(var(--primary))]/10 hover:shadow-lg rounded-xl"
                    >
                        <div>
                        <CardHeader className="relative">
                            <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
                                {card.title}
                            </CardTitle>
                            <CardDescription>{card.description}</CardDescription>


                        </CardHeader>
                        <div className=" left-1 top-1">
                            {card.value}
                        </div>
                        <CardFooter className="flex-col items-start gap-1 text-sm">
                            <div className="text-muted-foreground">{card.footerSubtitle}</div>
                        </CardFooter>
                        </div>
                        <div className={`flex flex-col justify-between py-4 pr-4`}>
                            {/* 🔹 Acciones internas de la tarjeta */}
                            {card.actions?.length ? (
                                <div className="flex flex-col gap-2">
                                    {card.actions.map((action, i) => {
                                        // Si la acción es un Link
                                        if ((action as any)?.type?.displayName === "Link") {
                                            return (
                                                <Button
                                                    asChild
                                                    key={i}
                                                    variant="default"
                                                    className="w-28 rounded-lg bg-secondary hover:bg-secondary-dark text-white"
                                                    onClick={(e) => e.stopPropagation()} // Evita navegar al link de la tarjeta
                                                >
                                                    {action}
                                                </Button>
                                            )
                                        }

                                        // Si es un Form con Button → usamos button nativo
                                        return (
                                            <button
                                                key={i}
                                                type="button"
                                                className="w-28"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {action}
                                            </button>
                                        )
                                    })}
                                </div>
                            ) : null}
                            <div className="line-clamp-1 flex justify-end font-medium">
                                {getStatusBadge(card.footerTitle)}
                            </div>
                        </div>
                    </Card>
                )

                // 🛑 CAMBIO CLAVE 3: Eliminamos la clase 'block' de los contenedores
                return card.link ? (
                    <a
                        key={index}
                        href={card.link}
                        className="group rounded-xl overflow-hidden transition-transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        {cardInner}
                    </a>
                ) : (
                    <div key={index} className="rounded-xl overflow-hidden">
                        {cardInner}
                    </div>
                )
            })}
        </div>
    )
}