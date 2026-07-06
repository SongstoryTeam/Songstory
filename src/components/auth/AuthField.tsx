import styles from "./AuthField.module.css";

interface AuthFieldProps {
    label: string;
    type: string;
    value: string;
    onChange: (value: string) => void;
    autoComplete?: string;
    required?: boolean;
}

export function AuthField({label, type, value, onChange, autoComplete, required}: AuthFieldProps) {
    return (
        <div>
            <label className={styles.label}>{label}</label>
            <input
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                autoComplete={autoComplete}
                required={required}
                className={styles.input}
            />
        </div>
    );
}
