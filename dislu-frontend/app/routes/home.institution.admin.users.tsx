import { LoaderFunctionArgs, ActionFunctionArgs, json } from "@remix-run/node"
import { fetchInstitutionUsers } from "~/utils/institution.server"
import { useLoaderData, useRouteError, useFetcher } from "@remix-run/react"
import { ErrorScreen } from "~/components/error-screen"
import { useState, useMemo, useEffect } from "react"
import { banInstitutionUser, unBanInstitutionUser } from "~/utils/user.server"
import { Button } from "~/components/ui/button"
import { Input } from "~/components/ui/input"
import { ArrowUpDown, UserX, User as UserIcon, UserPlus } from "lucide-react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "~/components/ui/table"

import { Portal } from "@radix-ui/react-portal"
import { motion, AnimatePresence } from "framer-motion"
import { BadgeCheck, BadgeX } from "lucide-react"

export type User = {
    id: string
    name: string
    surname: string
    email: string
    profile_picture: string
    banned: boolean
}

type SortKey = keyof User;
type SortDirection = 'asc' | 'desc';

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await fetchInstitutionUsers(request);
    if (!res.ok) throw { res, status: res.status };
    const institution_users: User[] = await res.json();
    return { institution_users };
}

export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const userId = formData.get("userId") as string;
    const action = formData.get("action") as string;

    if (action === "ban" && userId) {
        const res = await banInstitutionUser(request, userId);
        const result = await res.json();
        return json(result);
    }
    if (action === "unban" && userId) {
        const res = await unBanInstitutionUser(request, userId);
        const result = await res.json();
        return json(result);
    }

    return json({ error: "Invalid action" }, { status: 400 });
}

export default function UserDataTable() {
    const { institution_users } = useLoaderData<{ institution_users: User[] }>();
    const fetcher = useFetcher();

    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('surname');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

    // 🔥 Estados del diálogo (AGREGADO campo icon)
    const [showDialog, setShowDialog] = useState(false);
    const [dialogInfo, setDialogInfo] = useState<{
        title: string;
        message: string;
        variant: "success" | "error" | "confirm";
        icon?: "ban" | "unban";
        onConfirm?: () => void;
    } | null>(null);

    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };

    const filteredAndSortedUsers = useMemo(() => {
        const filtered = institution_users.filter(user => {
            const fullName = `${user.name} ${user.surname}`.toLowerCase();
            const email = user.email.toLowerCase();
            const term = searchTerm.toLowerCase();
            return fullName.includes(term) || email.includes(term);
        });

        return filtered.sort((a, b) => {
            const aValue = a[sortKey];
            const bValue = b[sortKey];

            let comparison = 0;
            if (typeof aValue === 'string' && typeof bValue === 'string') {
                comparison = aValue.localeCompare(bValue);
            }

            return sortDirection === 'asc' ? comparison : comparison * -1;
        });
    }, [institution_users, searchTerm, sortKey, sortDirection]);

    const SortableHeader = ({ title, sortKey: key }: { title: string, sortKey: SortKey }) => (
        <Button
            variant="ghost"
            onClick={() => handleSort(key)}
            className="p-2 h-auto text-sm font-semibold text-[hsl(var(--foreground))]
                       hover:text-[hsl(var(--foreground))] transition-colors duration-150"
        >
            <span className={`transition-all duration-150 ${sortKey === key ? 'font-extrabold' : 'font-semibold'} hover:font-extrabold`}>
                {title}
            </span>
            {sortKey === key ? (
                <ArrowUpDown className={`ml-1 h-4 w-4 text-[hsl(var(--primary))] transition-transform ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
            ) : (
                <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
            )}
        </Button>
    );

    // 🔥 Si llegó respuesta del servidor → modal de éxito/error
    useEffect(() => {
        if (fetcher.data) {
            const data = fetcher.data as { message?: string; error?: string };

            setDialogInfo({
                title: data.error ? "Error" : "Acción completada",
                message: data.error ?? data.message ?? "",
                variant: data.error ? "error" : "success",
            });

            setShowDialog(true);
        }
    }, [fetcher.data]);

    // 🔥 Modal de confirmación (BAN)
    const handleBanUser = (userId: string) => {
        setDialogInfo({
            title: "Confirmar expulsión",
            message: "¿Estás seguro de que querés expulsar a este usuario?",
            variant: "confirm",
            icon: "ban",
            onConfirm: () => {
                fetcher.submit(
                    { userId, action: "ban" },
                    { method: "post" }
                );
            }
        });
        setShowDialog(true);
    };

    // 🔥 Modal de confirmación (UNBAN) – ÍCONO USERPLUS
    const handleUnBanUser = (userId: string) => {
        setDialogInfo({
            title: "Confirmar desbloqueo",
            message: "¿Estás seguro de que querés desbloquear a este usuario?",
            variant: "confirm",
            icon: "unban",
            onConfirm: () => {
                fetcher.submit(
                    { userId, action: "unban" },
                    { method: "post" }
                );
            }
        });
        setShowDialog(true);
    };

    return (
        <div className="p-6 lg:p-8 flex-1 overflow-auto">
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between max-w-5xl mx-auto">
                <div>
                    <h2 className="text-3xl font-bold text-[hsl(var(--foreground))] tracking-tight">
                        Usuarios de la Institución
                    </h2>
                    <p className="text-xl font-normal text-[hsl(var(--muted-foreground))] mt-1">
                        Total de usuarios: {institution_users.length}
                    </p>
                </div>
            </div>

            <div className="rounded border shadow-md bg-[hsl(var(--card))] max-w-5xl mx-auto">
                <div className="p-4 flex items-center">
                    <div className="rounded relative w-full max-w-sm">
                        <Input
                            placeholder="Buscar por nombre o email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="rounded w-full pl-10"
                        />
                        <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                    </div>
                </div>

                <div className="relative w-full overflow-auto">
                    <Table className="min-w-full">
                        <TableHeader className="bg-[hsl(var(--muted))]">
                            <TableRow>
                                <TableHead className="px-0 py-2">
                                    <SortableHeader title="Nombre" sortKey="name" />
                                </TableHead>
                                <TableHead className="px-0 py-2">
                                    <SortableHeader title="Apellido" sortKey="surname" />
                                </TableHead>
                                <TableHead className="px-0 py-2">
                                    <SortableHeader title="Email" sortKey="email" />
                                </TableHead>
                                <TableHead className="text-right px-4">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredAndSortedUsers.length > 0 ? (
                                filteredAndSortedUsers.map((user) => (
                                    <TableRow key={user.id} className="hover:bg-[hsl(var(--muted))]/50">
                                        <TableCell>{user.name}</TableCell>
                                        <TableCell>{user.surname}</TableCell>
                                        <TableCell className="text-[hsl(var(--muted-foreground))]">
                                            {user.email}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {!user.banned ? (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleBanUser(user.id)}
                                                    className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                                                    title="Expulsar usuario"
                                                >
                                                    <UserX className="h-4 w-4" />
                                                </Button>
                                            ) : (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleUnBanUser(user.id)}
                                                    className="h-8 px-2 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
                                                    title="Desbloquear usuario"
                                                >
                                                    <UserPlus className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center text-[hsl(var(--muted-foreground))]">
                                        No se encontraron usuarios.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {institution_users.length === 0 && (
                <div className="mt-8 text-center py-10 border border-dashed border-[hsl(var(--border))] rounded-xl bg-[hsl(var(--muted))]/40 max-w-4xl mx-auto">
                    <h3 className="text-xl font-semibold text-[hsl(var(--muted-foreground))] mb-2">
                        No hay usuarios registrados.
                    </h3>
                    <p className="text-[hsl(var(--muted-foreground))]/70">
                        Los usuarios se añadirán automáticamente al registrarse.
                    </p>
                </div>
            )}

            {/* 🔥 MODAL PARA CONFIRMAR Y MOSTRAR MENSAJES */}
            <AnimatePresence>
                {showDialog && dialogInfo && (
                    <Portal>
                        <motion.div
                            key="dialog-overlay"
                            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            onClick={() => setShowDialog(false)}
                        >
                            <motion.div
                                key="dialog-content"
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                transition={{ duration: 0.25 }}
                                className="relative bg-[hsl(var(--card))] dark:bg-neutral-900 text-[hsl(var(--card-foreground))] rounded-2xl shadow-xl p-6 w-full max-w-sm text-center border border-[hsl(var(--border))]"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="flex justify-center mb-4">
                                    {dialogInfo.variant === "success" ? (
                                        <BadgeCheck color="#16a34a" size={80} />
                                    ) : dialogInfo.variant === "error" ? (
                                        <BadgeX color="#dc2626" size={80} />
                                    ) : dialogInfo.icon === "unban" ? (
                                        <UserPlus color="#16a34a" size={80} />
                                    ) : (
                                        <UserX color="#dc2626" size={80} />
                                    )}
                                </div>

                                <h2 className="text-xl font-semibold mb-2">
                                    {dialogInfo.title}
                                </h2>

                                <p className="text-base mb-6">
                                    {dialogInfo.message}
                                </p>

                                {dialogInfo.variant === "confirm" && (
                                    <div className="flex justify-center gap-3">
                                        <Button
                                            variant="outline"
                                            onClick={() => setShowDialog(false)}
                                            className={"rounded"}
                                        >
                                            Cancelar
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            className={`rounded ${dialogInfo.icon === "unban" ? "bg-green-600 hover:bg-green-900" : ""}`}
                                            onClick={() => {
                                                dialogInfo.onConfirm?.();
                                                setShowDialog(false);
                                            }}
                                        >
                                            Confirmar
                                        </Button>
                                    </div>
                                )}
                            </motion.div>
                        </motion.div>
                    </Portal>
                )}
            </AnimatePresence>
        </div>
    );
}

export function ErrorBoundary() {
    const caught = useRouteError();
    return (
        <ErrorScreen caught={caught} />
    );
}
