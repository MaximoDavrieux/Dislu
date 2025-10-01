import { Link } from "@remix-run/react"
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
    return (
        <div className="@xl/main:grid-cols-2 @5xl/main:grid-cols-4 grid grid-cols-1 gap-4 px-4 lg:px-6">
            {cards.map((card, index) => {
                const cardContent = (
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
                            <div className="line-clamp-1 flex gap-2 font-medium">
                                {card.footerTitle}
                            </div>
                            <div className="text-muted-foreground">{card.footerSubtitle}</div>
                        </CardFooter>
                    </div>
                )
                const card_link = (card.link ? (
                    <Link
                        key={index}
                        to={card.link}
                        className="block rounded-xl overflow-hidden transition-colors hover:!bg-muted/50 w-5/6"
                    >
                        {cardContent}
                    </Link>

                ) :
                    (
                        cardContent
                    ))

                return (
                    <Card
                        key={index}
                        className="@container/card cursor-pointer !bg-transparent transition-colors relative"
                    >
                        {/* 🔹 Acciones siempre visibles a la derecha */}
                        {card.actions?.length ? (
                            <div className="absolute right-4 top-4 flex flex-col gap-2">
                                {card.actions.map((action, i) => {
                                    // Si la acción es un Link (ej. Subir material)
                                    if ((action as any)?.type?.displayName === "Link") {
                                        return (
                                            <Button
                                                asChild
                                                key={i}
                                                variant="default"
                                                className="w-28 rounded-lg bg-secondary hover:bg-secondary-dark text-white"
                                            >
                                                {action}
                                            </Button>
                                        )
                                    }
                                    // Si la acción es un Form con Button (ej. Generar)
                                    return (
                                        <div key={i} className="w-28">
                                            {action}
                                        </div>
                                    )
                                })}
                            </div>
                        ) : null}
                        {card_link}

                    </Card>
                )
            })}
        </div>
    )
    {/*
                  <Badge variant="outline" className="flex gap-1 rounded-lg text-xs">
                    {action}
                  </Badge>
                ))
                : null}
            </div>

            <div className=" left-1 top-1">
              {card.value}
            </div>
          </CardHeader>

          <CardFooter className="flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              {card.footerTitle}
            </div>
            <div className="text-muted-foreground">
              {card.footerSubtitle}
            </div>
          </CardFooter>
        </Card>
      ))}
    </div>
    //NOTE: En el badge le podemos poner que te abre una vista con otros detalles
  )*/}
}
