import Link from "next/link";
import type {ReactNode} from "react";
import {Button} from "@/components/ui/Button/Button";
import styles from "./AuthCard.module.css";

interface AuthCardProps {
    title: string;
    subtitle: string;
    error: string;
    onSubmit: (event: React.FormEvent) => void;
    submitLabel: string;
    submitLoading: boolean;
    footerText: string;
    footerLinkHref: string;
    footerLinkLabel: string;
    children: ReactNode;
}

export function AuthCard({
    title,
    subtitle,
    error,
    onSubmit,
    submitLabel,
    submitLoading,
    footerText,
    footerLinkHref,
    footerLinkLabel,
    children,
}: AuthCardProps) {
    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <h1 className={styles.title}>{title}</h1>
                <p className={styles.subtitle}>{subtitle}</p>

                {error && <div className={styles.errorBanner}>{error}</div>}

                <form onSubmit={onSubmit} className={styles.form}>
                    {children}

                    <div className={styles.submitRow}>
                        <Button
                            type="submit"
                            variant="accent"
                            loading={submitLoading}
                            className={styles.submitButton}
                        >
                            {submitLabel}
                        </Button>
                    </div>
                </form>

                <p className={styles.footer}>
                    {footerText}{" "}
                    <Link href={footerLinkHref} className={styles.footerLink}>
                        {footerLinkLabel}
                    </Link>
                </p>
            </div>
        </div>
    );
}
