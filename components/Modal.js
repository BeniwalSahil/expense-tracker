"use client";

import { useEffect } from "react";

export default function Modal({ open, onClose, children, wide = false }) {
    useEffect(() => {
        if (!open) return undefined;
        const closeOnEscape = (event) => event.key === "Escape" && onClose();
        document.addEventListener("keydown", closeOnEscape);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", closeOnEscape);
            document.body.style.overflow = "";
        };
    }, [open, onClose]);

    if (!open) return null;

    return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
        <div className={`modal-dialog ${wide ? "modal-wide" : ""}`} role="dialog" aria-modal="true">{children}</div>
    </div>;
}
