import { Link } from "@remix-run/react"
import { Badge } from "~/components/ui/badge"
import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "~/components/ui/card"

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
    return (
        <div className="*:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card lg:px-6">
            {cards.map((card, index) => {
                const cardContent = (
                    <Card
                        key={index}
                        className="@container/card cursor-pointer !bg-transparent transition-colors"
                    >
                        <CardHeader className="relative">
                            <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
                                {card.title}
                            </CardTitle>
                            <CardDescription>{card.description}</CardDescription>

                            {/* Mostramos actions solo si NO hay link */}
                            {!card.link && card.actions?.length ? (
                                <div className="absolute right-4 top-4">
                                    {card.actions.map((action, i) => (
                                        <Badge
                                            key={i}
                                            variant="outline"
                                            className="flex gap-1 rounded-lg text-xs"
                                        >
                                            {action}
                                        </Badge>
                                    ))}
                                </div>
                            ) : null}
                        </CardHeader>

                        <CardFooter className="flex-col items-start gap-1 text-sm">
                            <div className="line-clamp-1 flex gap-2 font-medium">
                                {card.footerTitle}
                            </div>
                            <div className="text-muted-foreground">{card.footerSubtitle}</div>
                        </CardFooter>
                    </Card>
                )

                return card.link ? (
                    <Link
                        key={index}
                        to={card.link}
                        className="block rounded-xl overflow-hidden transition-colors hover:!bg-muted/50"
                    >
                        {cardContent}
                    </Link>
                ) : (
                    cardContent
                )
            })}
        </div>
    )
}
