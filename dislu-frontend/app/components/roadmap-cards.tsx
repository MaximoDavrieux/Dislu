import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "~/components/ui/card";
import { renderToString } from "react-dom/server";
import { Button } from "~/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "@remix-run/react";
import React from "react";

export type CardData = {
    id: string; // 🔹 Recomendado tener ID único
    title: string;
    description: string;
    value: string | React.ReactNode;
    footerTitle: string | React.ReactNode;
    footerSubtitle: string | React.ReactNode;
    actions?: React.ReactNode[];
    link?: string;
};

export type SectionCardsProps = {
    cards: CardData[];
};

export const RoadmapCards = React.memo(function RoadmapCards({ cards }: SectionCardsProps) {

    const isNotGenerated = (title: string | React.ReactNode) => {
        const titleString = typeof title === "string" ? title : renderToString(title);
        const notGenerated = titleString.includes("No");
        return notGenerated;
    };

    const getStatusBadge = (title: string | React.ReactNode) => {
        const titleString = typeof title === "string" ? title : renderToString(title);
        const notGenerated = titleString.includes("No");
        return (
            <div
                className={`
                    inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap
                    ${notGenerated
                    ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300"
                    : "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                }
                    shadow-sm
                `}
            >
                {title}
            </div>
        );
    };

    return (
        <AnimatePresence>
            {cards.map((card) => {
                const cardInner = (
                    <Card
                        key={card.id}
                        className="relative flex flex-row justify-between @container/card h-full transition-colors duration-200 bg-card hover:bg-[hsl(var(--primary))]/10 hover:shadow-lg rounded-xl"
                    >
                        <div>
                            <CardHeader className="relative">
                                <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
                                    {card.title}
                                </CardTitle>
                                <CardDescription>{card.description}</CardDescription>
                            </CardHeader>
                            <div className=" left-1 top-1">{card.value}</div>
                            <CardFooter className="flex-col items-start gap-1 text-sm">
                                <div className="text-muted-foreground">{card.footerSubtitle}</div>
                            </CardFooter>
                        </div>
                        <div className="flex flex-col justify-between py-4 pr-4">
                            {card.actions?.length ? (
                                <div className="flex flex-col gap-2">
                                    {card.actions.map((action, i) => {
                                        if ((action as any)?.type?.displayName === "Link") {
                                            return (
                                                <Button
                                                    asChild
                                                    key={i}
                                                    variant="default"
                                                    className="w-28 rounded-lg bg-secondary hover:bg-secondary-dark text-white"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    {action}
                                                </Button>
                                            );
                                        }

                                        return (
                                            <button
                                                key={i}
                                                type="button"
                                                className="w-28"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {action}
                                            </button>
                                        );
                                    })}
                                </div>
                            ) : null}
                            <div className="line-clamp-1 flex justify-end font-medium">
                                {getStatusBadge(card.footerTitle)}
                            </div>
                        </div>
                    </Card>
                );

                return (
                    <motion.div
                        key={card.id}
                        layout
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="rounded-xl overflow-hidden mb-4"
                    >
                        {isNotGenerated(card.footerTitle) ? (
                            <Link
                                to={`${card.link}/upload_material`}
                                prefetch="intent"
                                className="group rounded-xl overflow-hidden transition-transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                {cardInner}
                            </Link>
                        ) : (card.link ? (
                            <Link
                                to={card.link}
                                prefetch="intent"
                                className="group rounded-xl overflow-hidden transition-transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                {cardInner}
                            </Link>
                        ) : (
                            cardInner
                        ))}
                    </motion.div>
                );
            })}
        </AnimatePresence>
    );
});
