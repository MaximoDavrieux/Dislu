import * as React from "react";
import { Dialog, DialogPortal, DialogOverlay, DialogContent } from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { Button } from "~/components/ui/button";

interface ConfirmDialogProps {
    message: string;
    onConfirm: () => void;
    onCancel?: () => void;
    trigger: (openFn: () => void) => React.ReactNode;
}

export function ConfirmDialog({
                                  message,
                                  onConfirm,
                                  onCancel,
                                  trigger,
                              }: ConfirmDialogProps) {
    const [open, setOpen] = React.useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {trigger(() => setOpen(true))}

            <DialogPortal>
                <DialogOverlay asChild>
                    <motion.div
                        className="fixed inset-0 bg-black/50 z-[5000]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    />
                </DialogOverlay>

                <DialogContent asChild>
                    {/* Wrapper centrado en pantalla */}
                    <div className="fixed inset-0 z-[6000] flex items-center justify-center">
                        <motion.div
                            className="
                                w-[90%] max-w-md
                                bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]
                                border border-[hsl(var(--border))]
                                rounded-2xl shadow-xl p-6
                            "
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                        >
                            <p className="text-lg font-medium mb-6">{message}</p>

                            <div className="flex justify-end gap-3">
                                <Button
                                    variant="secondary"
                                    onClick={() => {
                                        setOpen(false);
                                        onCancel?.();
                                    }}
                                    className="rounded"
                                >
                                    Cancelar
                                </Button>

                                <Button
                                    variant="destructive"
                                    onClick={() => {
                                        setOpen(false);
                                        onConfirm();
                                    }}
                                    className="rounded"
                                >
                                    Confirmar
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                </DialogContent>
            </DialogPortal>
        </Dialog>
    );
}
