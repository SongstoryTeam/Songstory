import type {ReactNode} from "react";
import {Breadcrumbs, type Crumb} from "@/components/ui/Breadcrumbs";
import styles from "./FormCard.module.css";

interface FormCardProps {
    crumbs: Crumb[];
    title: string;
    subtitle: string;
    error: string;
    onSubmit: (event: React.FormEvent) => void;
    actions: ReactNode;
    children: ReactNode;
}

export function FormCard({crumbs, title, subtitle, error, onSubmit, actions, children}: FormCardProps) {
    return (
        <div className={styles.page}>
            <Breadcrumbs crumbs={crumbs}/>

            <div className={styles.card}>
                <h1 className={styles.title}>{title}</h1>
                <p className={styles.subtitle}>{subtitle}</p>

                {error && <div className={styles.errorBanner}>{error}</div>}

                <form onSubmit={onSubmit} className={styles.form}>
                    {children}
                    <div className={styles.actions}>{actions}</div>
                </form>
            </div>
        </div>
    );
}
