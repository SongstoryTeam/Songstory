"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {Bookmark, BookmarkCheck, ListMusic} from "lucide-react";
import {StarRating} from "@/components/ui/StarRating";
import {Button} from "@/components/ui/Button/Button";
import {booksService} from "@/lib/api/services/books.service";
import {useAuthStore} from "@/store/auth.store";
import styles from "./BookDetailClient.module.css";

const ACTION_ICON_SIZE = 14;
const STAR_RATING_SIZE = 20;

interface BookDetailClientProps {
    book: { id: number; slug: string; averageRating: number };
    locale: string;
}

export function BookDetailClient({book, locale}: BookDetailClientProps) {
    const {isAuthenticated} = useAuthStore();
    const router = useRouter();
    const [saved, setSaved] = useState(false);
    const [userRating, setUserRating] = useState(0);
    const [savingLoading, setSavingLoading] = useState(false);

    async function handleSave() {
        if (!isAuthenticated) {
            router.push(`/${locale}/login`);
            return;
        }

        setSavingLoading(true);
        try {
            const {saved: newState} = await booksService.save(book.id);
            setSaved(newState);
        } finally {
            setSavingLoading(false);
        }
    }

    async function handleRate(score: number) {
        if (!isAuthenticated) return;
        setUserRating(score);
        await booksService.rate(book.id, score);
    }

    function handleCreatePlaylist() {
        router.push(`/${locale}/book/${book.slug}/playlist/create`);
    }

    const ratingLabel = userRating > 0
        ? `Ваша оцінка: ${userRating}/5`
        : book.averageRating > 0
            ? `Середня: ${book.averageRating}`
            : "Оцінити книгу";

    return (
        <div className={styles.wrapper}>
            <div className={styles.actions}>
                <Button
                    variant="accent"
                    size="sm"
                    icon={saved ? <BookmarkCheck size={ACTION_ICON_SIZE}/> : <Bookmark size={ACTION_ICON_SIZE}/>}
                    onClick={handleSave}
                    loading={savingLoading}
                >
                    {saved ? "Збережено" : "Зберегти"}
                </Button>

                <Button
                    variant="ghost"
                    size="sm"
                    icon={<ListMusic size={ACTION_ICON_SIZE}/>}
                    onClick={handleCreatePlaylist}
                >
                    Плейліст
                </Button>
            </div>

            {isAuthenticated && (
                <div className={styles.ratingRow}>
                    <StarRating value={userRating} onChange={handleRate} size={STAR_RATING_SIZE}/>
                    <span className={styles.ratingLabel}>{ratingLabel}</span>
                </div>
            )}
        </div>
    );
}
