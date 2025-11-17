import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

export default function SearchableSelect({
    id,
    selectedVal,
    handleChange,
    options,
}: {
    id: string;
    selectedVal: string;
    handleChange: (id: string) => void;
    options: { id: string; name: string; surname: string }[];
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const inputRef = useRef<HTMLDivElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 });

    const selectedUser = options.find((o) => o.id === selectedVal);
    const selectedLabel = selectedUser ? `${selectedUser.name} ${selectedUser.surname}` : "";
    const displayValue = query !== "" ? query : selectedLabel;

    // Position dropdown menu
    useEffect(() => {
        if (isOpen && inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            setMenuPos({
                top: rect.bottom + window.scrollY,
                left: rect.left + window.scrollX,
                width: rect.width,
            });
        }
    }, [isOpen]);

    // Close when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            const target = event.target as Node;

            if (
                inputRef.current &&
                !inputRef.current.contains(target) &&
                menuRef.current &&
                !menuRef.current.contains(target)
            ) {
                setIsOpen(false);
                setQuery("");
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filter = (opts: any[]) =>
        opts.filter((o) =>
            `${o.name} ${o.surname}`.toLowerCase().includes(query.toLowerCase())
        );

    const selectOption = (opt: any) => {
        handleChange(opt.id);
        setIsOpen(false);
        setQuery("");
    };

    return (
        <>
            {/* INPUT */}
            <div
                ref={inputRef}
                className="relative w-full cursor-pointer"
                onClick={() => setIsOpen(true)}
            >
                <input
                    className="
                        w-full border p-2 rounded
                        bg-white text-black 
                        dark:bg-[hsl(var(--background))] dark:text-[hsl(var(--foreground))]
                        border-gray-300 dark:border-gray-700
                        placeholder-gray-400 dark:placeholder-gray-500
                    "
                    placeholder="Buscar usuario a agregar..."
                    value={displayValue}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                />
            </div>

            {/* DROPDOWN */}
            {isOpen &&
                createPortal(
                    <div
                        ref={menuRef}
                        className="
                            absolute z-[9999] max-h-64 overflow-auto rounded-lg shadow-xl border
                            bg-white border-gray-300
                            dark:bg-[hsl(var(--popover))] dark:border-gray-700
                        "
                        style={{
                            top: menuPos.top,
                            left: menuPos.left,
                            width: menuPos.width,
                        }}
                    >
                        {/* HEADER */}
                        <div
                            className="
                                grid grid-cols-2 px-3 py-2 font-semibold border-b
                                bg-gray-100 border-gray-300
                                dark:bg-gray-800 dark:border-gray-700
                                text-black dark:text-gray-200
                            "
                        >
                            <div>Nombre</div>
                            <div>Apellido</div>
                        </div>

                        {/* ROWS */}
                        {filter(options).map((option) => (
                            <div
                                key={option.id}
                                className={`
                                    grid grid-cols-2 px-3 py-2 border-b cursor-pointer
                                    border-gray-200 dark:border-gray-700
                                    ${option.id === selectedVal
                                        ? "bg-gray-200 dark:bg-gray-700"
                                        : "hover:bg-gray-100 dark:hover:bg-gray-800"
                                    }
                                `}
                                onClick={() => selectOption(option)}
                            >
                                <div className="text-black dark:text-gray-200">{option.name}</div>
                                <div className="text-black dark:text-gray-200">{option.surname}</div>
                            </div>
                        ))}
                    </div>,
                    document.body
                )}
        </>
    );
}

