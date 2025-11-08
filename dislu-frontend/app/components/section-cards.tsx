import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "~/components/ui/card"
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

export function SectionCards({ cards }: SectionCardsProps) {
    const getStatusBadge = (title: string | React.ReactNode) => {
        // Asumo que el footerTitle contiene 'Generado' o 'No generado' como texto
        const titleString = typeof title === 'string' ? title.toLowerCase() : '';
        const isGenerated = titleString.includes('generado');

        return (
            <div
                className={`
                    inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap
                    ${isGenerated
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' // Estilo para 'Generado'
                    : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' // Estilo para 'No generado'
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
                        className="@container/card h-full transition-colors duration-200 bg-card hover:bg-[hsl(var(--primary))]/10 hover:shadow-lg rounded-xl"
                    >
                        <CardHeader className="relative">
                            <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
                                {card.title}
                            </CardTitle>
                            <CardDescription>{card.description}</CardDescription>

                            {/* 🔹 Acciones internas de la tarjeta */}
                            {card.actions?.length ? (
                                <div className="absolute right-4 top-4 flex flex-col gap-2">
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
                        </CardHeader>
                        <div className=" left-1 top-1">
                            {card.value}
                        </div>
                        <CardFooter className="flex-col items-start gap-1 text-sm">
                            <div className="line-clamp-1 flex gap-2 font-medium">
                                {getStatusBadge(card.footerTitle)}
                            </div>
                            <div className="text-muted-foreground">{card.footerSubtitle}</div>
                        </CardFooter>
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