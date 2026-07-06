import type {ReactNode} from "react";
import {cx} from "@/lib/cx";
import styles from "./formField.module.css";

interface FieldProps {
    label: ReactNode;
    hint?: string;
    children: ReactNode;
}

export function Field({label, hint, children}: FieldProps) {
    return (
        <div>
            <label className={styles.label}>{label}</label>
            {children}
            {hint && <small className={styles.hint}>{hint}</small>}
        </div>
    );
}

interface TextInputProps {
    value: string;
    onChange?: (value: string) => void;
    type?: string;
    placeholder?: string;
    required?: boolean;
    readOnly?: boolean;
    min?: number;
    max?: number;
}

export function TextInput({value, onChange, type = "text", placeholder, required, readOnly, min, max}: TextInputProps) {
    return (
        <input
            type={type}
            value={value}
            onChange={onChange ? (event) => onChange(event.target.value) : undefined}
            placeholder={placeholder}
            required={required}
            readOnly={readOnly}
            min={min}
            max={max}
            className={cx(styles.input, readOnly && styles.inputReadOnly)}
        />
    );
}

interface TextAreaProps {
    value: string;
    onChange: (value: string) => void;
    rows?: number;
    placeholder?: string;
}

export function TextArea({value, onChange, rows = 4, placeholder}: TextAreaProps) {
    return (
        <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            rows={rows}
            placeholder={placeholder}
            className={styles.textarea}
        />
    );
}

interface FileInputProps {
    accept?: string;
    onChange: (file: File | null) => void;
}

export function FileInput({accept, onChange}: FileInputProps) {
    return (
        <input
            type="file"
            accept={accept}
            onChange={(event) => onChange(event.target.files?.[0] ?? null)}
            className={styles.fileInput}
        />
    );
}

export function FieldGrid2({children}: { children: ReactNode }) {
    return <div className={styles.grid2}>{children}</div>;
}

interface SelectOption {
    value: string;
    label: string;
}

interface SelectProps {
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    placeholder?: string;
}

export function Select({value, onChange, options, placeholder}: SelectProps) {
    return (
        <select value={value} onChange={(event) => onChange(event.target.value)} className={styles.select}>
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((option) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    );
}

interface CheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
}

export function Checkbox({checked, onChange, label}: CheckboxProps) {
    return (
        <label className={styles.checkboxLabel}>
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className={styles.checkbox}
            />
            <span className={styles.checkboxText}>{label}</span>
        </label>
    );
}
