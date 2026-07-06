import styles from "./loading.module.css";

const SKELETON_CARD_COUNT = 10;

export default function Loading() {
    return (
        <div className={styles.page}>
            <div className={styles.titleSkeleton} />
            <div className={styles.grid}>
                {Array.from({length: SKELETON_CARD_COUNT}).map((_, index) => (
                    <div key={index} className={styles.card}>
                        <div className={styles.coverSkeleton} />
                        <div className={styles.lineSkeleton} />
                        <div className={styles.lineSkeletonShort} />
                    </div>
                ))}
            </div>
        </div>
    );
}
