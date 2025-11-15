import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";

interface ConfirmDialogProps {
    message: string;
    onConfirm: () => void;
    trigger: (open: () => void) => React.ReactNode;
}

export function ConfirmDialog({ message, onConfirm, trigger }: ConfirmDialogProps) {
    const [open, setOpen] = useState(false);

    const handleConfirm = () => {
        onConfirm();
        setOpen(false);
    };

    return (
        <>
            {trigger(() => setOpen(true))}

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirmar acción</DialogTitle>
                    </DialogHeader>

                    <p className="text-md mt-2">{message}</p>

                    <DialogFooter className="mt-6 flex justify-end gap-3">
                        <Button variant="ghost" onClick={() => setOpen(false)}>
                            Cancelar
                        </Button>
                        <Button variant="destructive" onClick={handleConfirm}>
                            Confirmar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
