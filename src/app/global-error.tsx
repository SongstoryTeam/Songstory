"use client";

import styles from "./global-error.module.css";

interface GlobalErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function GlobalError({reset}: GlobalErrorProps) {
    return (
        <html lang="uk">
        <body suppressHydrationWarning className={styles.body}>
        <p className={styles.code}>500</p>
        <h1 className={styles.title}>Щось пішло не так</h1>
        <p className={styles.description}>
            На нашому боці сталася непередбачена помилка. Спробуйте оновити сторінку або повернутись пізніше.
        </p>
        <button onClick={reset} className={styles.action}>
            Спробувати ще раз
        </button>
        </body>
        </html>
    );
}
