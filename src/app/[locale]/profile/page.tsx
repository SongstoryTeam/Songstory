"use client";

import {useState} from "react";
import {useParams} from "next/navigation";
import {motion, AnimatePresence} from "framer-motion";
import Link from "next/link";
import {Bookmark, Music, ListMusic, Heart, LogOut} from "lucide-react";
import {Avatar} from "@/components/ui/Avatar/Avatar";
import {EmptyState} from "@/components/ui/EmptyState";
import {Field, TextInput} from "@/components/form/FormField";
import {cx} from "@/lib/cx";
import {useAuthStore} from "@/store/auth.store";
import styles from "./page.module.css";

type ProfileTab = "saved" | "playlists" | "recommendations";

const AVATAR_SIZE = 60;
const LOGOUT_ICON_SIZE = 14;
const EMPTY_STATE_ICON_SIZE = 22;
const LIKE_ICON_SIZE = 12;
const TAB_TRANSITION_SECONDS = 0.15;
const TAB_SLIDE_OFFSET = 6;

interface SavedBook {
    id: number;
    title: string;
    author: string;
    coverUrl: string | null;
}

interface UserPlaylist {
    id: number;
    slug: string;
    title: string;
    bookTitle: string;
    likesCount: number;
}

interface UserRecommendation {
    id: number;
    trackTitle: string;
    artist: string;
    bookTitle: string;
    chapterNum: number;
    likesCount: number;
}

// The dedicated `/user/me/saved-books`, `/user/me/playlists`, and
// `/user/me/recommendations` endpoints are not yet implemented on the
// backend; these panels render their empty states until that work lands.
const SAVED_BOOKS: SavedBook[] = [];
const USER_PLAYLISTS: UserPlaylist[] = [];
const USER_RECOMMENDATIONS: UserRecommendation[] = [];

export default function ProfilePage() {
    const {locale} = useParams<{ locale: string }>();
    const {user, logout} = useAuthStore();
    const [activeTab, setActiveTab] = useState<ProfileTab>("saved");
    const [firstName, setFirstName] = useState(user?.firstName ?? "");
    const [lastName, setLastName] = useState(user?.lastName ?? "");

    if (!user) {
        return (
            <div className={styles.page}>
                <p className={styles.username}>Спочатку увійдіть до акаунту.</p>
            </div>
        );
    }

    const displayName = `${user.firstName} ${user.lastName}`.trim() || user.username;

    const tabs: { key: ProfileTab; label: string; count: number }[] = [
        {key: "saved", label: "Збережені", count: SAVED_BOOKS.length},
        {key: "playlists", label: "Плейлісти", count: USER_PLAYLISTS.length},
        {key: "recommendations", label: "Рекомендації", count: USER_RECOMMENDATIONS.length},
    ];

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <Avatar name={user.username} size={AVATAR_SIZE}/>
                <div className={styles.headerBody}>
                    <h1 className={styles.displayName}>{displayName}</h1>
                    <p className={styles.username}>@{user.username}</p>
                </div>
                <button onClick={logout} className={styles.logoutButton}>
                    <LogOut size={LOGOUT_ICON_SIZE}/>
                    Вийти
                </button>
            </div>

            <div className={styles.editPanel}>
                <h2 className={styles.editPanelTitle}>Редагувати профіль</h2>
                <div className={styles.editGrid}>
                    <Field label="Ім'я">
                        <TextInput value={firstName} onChange={setFirstName}/>
                    </Field>
                    <Field label="Прізвище">
                        <TextInput value={lastName} onChange={setLastName}/>
                    </Field>
                    <Field label="Email">
                        <TextInput value={user.email} readOnly/>
                    </Field>
                    <Field label="Username">
                        <TextInput value={user.username} readOnly/>
                    </Field>
                </div>
                <button className={styles.saveButton}>Зберегти</button>
            </div>

            <div className={styles.tabs}>
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={cx(styles.tab, activeTab === tab.key && styles.tabActive)}
                    >
                        {tab.label} ({tab.count})
                    </button>
                ))}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{opacity: 0, y: TAB_SLIDE_OFFSET}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -TAB_SLIDE_OFFSET}}
                    transition={{duration: TAB_TRANSITION_SECONDS}}
                >
                    {activeTab === "saved" && <SavedBooksPanel books={SAVED_BOOKS} locale={locale}/>}
                    {activeTab === "playlists" && <PlaylistsPanel playlists={USER_PLAYLISTS} locale={locale}/>}
                    {activeTab === "recommendations" && <RecommendationsPanel recommendations={USER_RECOMMENDATIONS}/>}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

function SavedBooksPanel({books, locale}: { books: SavedBook[]; locale: string }) {
    if (books.length === 0) {
        return (
            <EmptyState
                icon={<Bookmark size={EMPTY_STATE_ICON_SIZE}/>}
                title="Збережених немає"
                description="Переглядайте каталог і зберігайте книги, які вам подобаються."
                action={
                    <Link href={`/${locale}`} className={styles.emptyStateAction}>
                        Переглянути книги
                    </Link>
                }
            />
        );
    }

    return (
        <div className={styles.bookGrid}>
            {books.map((book) => (
                <Link key={book.id} href={`/${locale}/book/${book.id}`} className={styles.bookGridItem}>
                    <div className={styles.bookGridCover}/>
                    <p className={styles.bookGridTitle}>{book.title}</p>
                    <p className={styles.bookGridAuthor}>{book.author}</p>
                </Link>
            ))}
        </div>
    );
}

function PlaylistsPanel({playlists, locale}: { playlists: UserPlaylist[]; locale: string }) {
    if (playlists.length === 0) {
        return (
            <EmptyState
                icon={<Music size={EMPTY_STATE_ICON_SIZE}/>}
                title="Плейлістів ще немає"
                description="Створіть плейліст для улюбленої книги."
            />
        );
    }

    return (
        <div className={styles.listPanel}>
            {playlists.map((playlist) => (
                <Link
                    key={playlist.id}
                    href={`/${locale}/playlist/${playlist.slug || playlist.id}`}
                    className={cx(styles.listRow, styles.listRowLinkable)}
                >
                    <div>
                        <p className={styles.listRowTitle}>{playlist.title}</p>
                        <p className={styles.listRowSubtitle}>{playlist.bookTitle}</p>
                    </div>
                    <span className={styles.listRowMeta}>
                        <Heart size={LIKE_ICON_SIZE}/>
                        {playlist.likesCount}
                    </span>
                </Link>
            ))}
        </div>
    );
}

function RecommendationsPanel({recommendations}: { recommendations: UserRecommendation[] }) {
    if (recommendations.length === 0) {
        return (
            <EmptyState
                icon={<ListMusic size={EMPTY_STATE_ICON_SIZE}/>}
                title="Рекомендацій ще немає"
                description="Знайдіть розділ і поділіться тим, що слухали під час читання."
            />
        );
    }

    return (
        <div className={styles.listPanel}>
            {recommendations.map((recommendation) => (
                <div key={recommendation.id} className={styles.listRow}>
                    <div>
                        <p className={styles.listRowTitle}>{recommendation.trackTitle}</p>
                        <p className={styles.listRowSubtitle}>
                            {recommendation.artist} · {recommendation.bookTitle} — Розд. {recommendation.chapterNum}
                        </p>
                    </div>
                    <span className={styles.listRowMeta}>
                        <Heart size={LIKE_ICON_SIZE}/>
                        {recommendation.likesCount}
                    </span>
                </div>
            ))}
        </div>
    );
}
