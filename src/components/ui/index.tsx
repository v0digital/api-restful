// src/components/ui/index.tsx
'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * BUTTON
 */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    asChild?: boolean;
    variant?: 'primary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';

}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, asChild = false, variant = 'primary', ...props }, ref) => {
        const Comp = asChild ? Slot : 'button';

        // Definição das variantes conforme suas diretrizes de cores
        const variants = {
            primary: 'text-white dark:text-gray-900 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 border-transparent',
            outline: 'bg-transparent border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-50 hover:bg-gray-50 dark:hover:bg-gray-900',
            ghost: 'bg-transparent border-transparent text-gray-500 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-900',
        };

        const sizes = {
            sm: 'h-10 px-3',
            md: 'h-10 px-4',
            lg: 'h-10 px-6',
        };

        return (
            <Comp
                ref={ref}
                className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none py-2 px-4 border ${variants[variant]} ${className}`}
                {...props}
            />
        );
    }
);
Button.displayName = 'Button';

/**
 * INPUT & TEXTAREA
 */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { }
const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => (
    <input
        ref={ref}
        className={`flex h-10 w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-gray-800 dark:text-gray-50 focus:border-gray-400 dark:focus:border-gray-600 placeholder:text-gray-400 dark:placeholder:text-gray-200 disabled:opacity-50 ${className}`}
        {...props}
    />
));
Input.displayName = 'Input';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
    <textarea
        ref={ref}
        className={`flex min-h-20 w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-gray-800 dark:text-gray-50 focus:border-gray-400 dark:focus:border-gray-600 placeholder:text-gray-400 dark:placeholder:text-gray-200 disabled:opacity-50 ${className}`}
        {...props}
    />
));
Textarea.displayName = 'Textarea';

/**
 * LABEL
 */
const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(({ className, ...props }, ref) => (
    <label ref={ref} className={`text-sm font-medium leading-none text-gray-800 dark:text-gray-50 peer-disabled:opacity-70 ${className}`} {...props} />
));
Label.displayName = 'Label';

/**
 * BADGE
 */
export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'outline' | 'success' | 'danger';
}

const Badge = ({ className, variant = 'default', ...props }: BadgeProps) => {
    const variants = {
        default: 'bg-gray-100 dark:bg-gray-900 border-transparent text-gray-800 dark:text-gray-50',
        outline: 'bg-transparent border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-100',
        success: 'bg-green-100 dark:bg-green-900/30 border-transparent text-green-600 dark:text-green-400',
        danger: 'bg-red-100 dark:bg-red-900/30 border-transparent text-red-600 dark:text-red-400',
    };

    return (
        <div
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${variants[variant]} ${className}`}
            {...props}
        />
    );
};

/**
 * SKELETON
 */
const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`animate-pulse rounded-md bg-gray-100 dark:bg-gray-800 ${className}`} {...props} />
);

/**
 * MODAL (Dialog Basic)
 */
interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
}

const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
            <div className="w-full max-w-lg border rounded-xl overflow-hidden shadow-lg border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                    <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-50">{title}</h2>
                    <button onClick={onClose} className="text-gray-400 dark:text-gray-200 hover:text-gray-800 dark:hover:text-gray-50">✕</button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};

/**
 * DROPDOWN (Basic)
 */
interface DropdownProps {
    label: React.ReactNode;
    children: React.ReactNode;
    align?: 'left' | 'right' | 'center' | 'end';
}

const Dropdown = ({ label, children, align = 'right' }: DropdownProps) => {
    const [open, setOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    return (
        <div className="relative inline-block" ref={containerRef}>
            <div onClick={() => setOpen(!open)} className="cursor-pointer">{label}</div>
            {open && (
                <motion.div
                    className={`absolute z-50 mt-2 min-w-32 overflow-hidden rounded-md border shadow-md animate-in slide-in-from-top-1 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 ${align === 'right' ? 'left-0' : 'right-0'}`}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <div className="py-1 text-gray-800 dark:text-gray-50" onClick={() => setOpen(false)}>
                        {children}
                    </div>
                </motion.div>
            )}
        </div>
    );
};

const DropdownItem = ({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`relative flex cursor-pointer select-none items-center px-4 py-2 text-sm outline-none transition-colors hover:bg-gray-100 dark:hover:bg-gray-900 ${className}`} {...props}>
        {children}
    </div>
);

export { Button, Input, Textarea, Label, Badge, Skeleton, Modal, Dropdown, DropdownItem };