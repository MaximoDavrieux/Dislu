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
    const menuRef = useRef<HTMLDivElement | null>(null); // <= NEW REF
    const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 });

    const selectedUser = options.find((o) => o.id === selectedVal);
    const selectedLabel = selectedUser ? `${selectedUser.name} ${selectedUser.surname}` : "";
    const displayValue = query !== "" ? query : selectedLabel;

    // Position dropdown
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

    // CLOSE WHEN CLICKING OUTSIDE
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
                setQuery(""); // clear search but keep selected user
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
            <div
                ref={inputRef}
                className="relative w-full cursor-pointer"
                onClick={() => setIsOpen(true)}
            >
                <input
                    className="w-full border p-2 rounded"
                    placeholder="Buscar usuario..."
                    value={displayValue}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                />
            </div>

            {/* Portal dropdown */}
            {isOpen &&
                createPortal(
                    <div
                        ref={menuRef}
                        className="absolute z-[9999] bg-white shadow-xl border rounded-lg max-h-64 overflow-auto"
                        style={{
                            top: menuPos.top,
                            left: menuPos.left,
                            width: menuPos.width,
                        }}
                    >
                        {/* Header */}
                        <div className="grid grid-cols-2 bg-gray-100 font-semibold px-3 py-2 border-b">
                            <div>Nombre</div>
                            <div>Apellido</div>
                        </div>

                        {/* Rows */}
                        {filter(options).map((option) => (
                            <div
                                key={option.id}
                                className={`grid grid-cols-2 px-3 py-2 border-b hover:bg-gray-200 cursor-pointer ${option.id === selectedVal ? "bg-gray-100" : ""
                                    }`}
                                onClick={() => selectOption(option)}
                            >
                                <div>{option.name}</div>
                                <div>{option.surname}</div>
                            </div>
                        ))}
                    </div>,
                    document.body
                )}
        </>
    );
}

