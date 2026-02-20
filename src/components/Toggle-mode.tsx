// src/components/Toggle-mode.tsx
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { HiSun, HiMoon } from "react-icons/hi";

export default function ToggleMode() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return <div className="h-8 w-14 rounded-full bg-white dark:bg-gray-900/50" />;

    const isDark = theme === "dark";

    return (
        <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="relative flex h-8 w-14 cursor-pointer items-center rounded-full bg-white dark:bg-gray-900/50 p-1 transition-colors border border-gray-300/50 dark:border-gray-900/50"
            aria-label="Alternar tema"
        >
            <motion.div
                animate={{ x: isDark ? 24 : 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 shadow-md dark:bg-gray-950"
            >
                {isDark ? (
                    <HiMoon className="text-gray-50" size={14} />
                ) : (
                    <HiSun className="text-gray-800" size={14} />
                )}
            </motion.div>
        </button>
    );
}