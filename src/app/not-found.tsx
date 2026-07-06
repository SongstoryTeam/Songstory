import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
    return (
        <html lang="uk">
        <body suppressHydrationWarning className={styles.body}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>Сторінку не знайдено</h1>
        <p className={styles.description}>
            Схоже, ця сторінка зникла. Можливо, вона ніколи не існувала або була переміщена.
        </p>
        <Link href="/" className={styles.action}>
            До каталогу
        </Link>
        </body>
        </html>
    );
}
