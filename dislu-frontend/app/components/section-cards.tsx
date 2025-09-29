import { TrendingDownIcon, TrendingUpIcon } from "lucide-react"
import { ReactNode } from "react"

import { Badge } from "~/components/ui/badge"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
export type CardData = {
  title: string,
  description: string,
  value: string | React.ReactNode,
  footerTitle: string | React.ReactNode,
  footerSubtitle: string | React.ReactNode,
  actions?: React.ReactNode[]
}

export type SectionCardsProps = {
  cards: CardData[]
}
export function SectionCards({ cards }: SectionCardsProps) {

  return (
    <div className="*:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card lg:px-6">
      {cards.map((card, index) => (
        <Card className="@container/card">
          <CardHeader className="relative">
            <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
              {card.title}
            </CardTitle>
            <CardDescription className="w-3/5">Descripcion: <br />{card.description}</CardDescription>

            <div className="absolute right-4 top-4">

              {card.actions ?
                card.actions.map((action, _) =>
                (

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
  )
}
