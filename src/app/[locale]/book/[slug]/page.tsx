import {notFound} from "next/navigation";
import {Eye, Calendar, BookOpen, Star, ListMusic, Plus} from "lucide-react";
import Link from "next/link";
import {BookCover} from "@/components/book/BookCover";
import {ChapterCard} from "@/components/book/ChapterCard";
import {Breadcrumbs} from "@/components/ui/Breadcrumbs";
import {VerifiedBadge} from "@/components/ui/Badge/Badge";
import {serverFetch} from "@/lib/api/server-fetch";
import {BookDetailClient} from "./BookDetailClient";
import styles from "./page.module.css";

const COVER_WIDTH = 200;
const COVER_HEIGHT = 300;
const META_ICON_SIZE = 13;
const RATING_ICON_SIZE = 13;
const SECTION_ICON_SIZE = 13;
const SIDEBAR_ICON_SIZE = 14;
const SIDEBAR_TRACK_ICON_SIZE = 14;

interface ApiBook {
    id: number;
    slug: string;
    title: string;
    author: string;
    genre: string | null;
    year: number;
    coverUrl: string | null;
    description?: string;
    viewsCount: number;
    averageRating: number;
    ratingsCount: number;
    isVerifiedAuthor?: boolean;
}

interface ApiChapter {
    id: number;
    number: number;
    title: string;
    description: string;
    moodTags: string;
    isApproved: boolean;
    musicCount: number;
}

interface ApiMusic {
    id: number;
    trackTitle: string;
    artist: string;
    linkUrl: string;
    likesCount: number;
    chapter?: { number: number };
}

async function fetchBook(slug: string) {
    const book = await serverFetch<ApiBook>(`/books/${slug}/`, {
        revalidate: 60,
        tags: [`book:${slug}`],
    });
    if (!book) return null;

    const [chapters, topMusic] = await Promise.all([
        serverFetch<ApiChapter[]>(`/books/${book.id}/chapters/`, {revalidate: 60}),
        serverFetch<ApiMusic[]>(`/books/${book.id}/top-music/`, {revalidate: 60}),
    ]);

    return {
        ...book,
        isVerifiedAuthor: book.isVerifiedAuthor ?? false,
        description: book.description ?? "",
        chapters: chapters ?? [],
        topMusic: (topMusic ?? []).map((track) => ({
            id: track.id,
            trackTitle: track.trackTitle,
            artist: track.artist,
            linkUrl: track.linkUrl,
            likesCount: track.likesCount,
            chapterNumber: track.chapter?.number ?? 0,
        })),
    };
}

interface BookDetailPageProps {
    params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({params}: BookDetailPageProps) {
    const {slug} = await params;
    const book = await fetchBook(slug);
    if (!book) return {};
    return {
        title: `${book.title} — ${book.author}`,
        description: book.description || `Музичні рекомендації до книги «${book.title}»`,
    };
}

export default async function BookDetailPage({params}: BookDetailPageProps) {
    const {locale, slug} = await params;
    const book = await fetchBook(slug);

    if (!book) notFound();

    const crumbs = [
        {label: "Каталог", href: `/${locale}`},
        {label: book.title},
    ];

    return (
        <div className={styles.page}>
            <Breadcrumbs crumbs={crumbs}/>

            <div className={styles.hero}>
                <div className={styles.coverWrapper}>
                    <BookCover src={book.coverUrl} title={book.title} width={COVER_WIDTH} height={COVER_HEIGHT}/>
                    <div aria-hidden className={styles.shelf}/>
                </div>

                <div className={styles.info}>
                    {book.genre && <span className={styles.genreTag}>{book.genre}</span>}

                    <h1 className={styles.title}>{book.title}</h1>

                    <p className={styles.author}>
                        {book.author}
                        {book.isVerifiedAuthor && <VerifiedBadge/>}
                    </p>

                    <div className={styles.metaRow}>
                        <span className={styles.metaItem}>
                            <Calendar size={META_ICON_SIZE}/> {book.year}
                        </span>
                        <span className={styles.metaItem}>
                            <Eye size={META_ICON_SIZE}/> {book.viewsCount.toLocaleString()}
                        </span>
                        <span className={styles.metaItem}>
                            <BookOpen size={META_ICON_SIZE}/> {book.chapters.length} розд.
                        </span>
                        {book.averageRating > 0 && (
                            <span className={styles.metaItem}>
                                <Star size={RATING_ICON_SIZE} className={styles.ratingIcon}/>
                                <strong className={styles.ratingValue}>{book.averageRating}</strong>
                                <span>({book.ratingsCount})</span>
                            </span>
                        )}
                    </div>

                    {book.description && <p className={styles.description}>{book.description}</p>}

                    <BookDetailClient
                        book={{id: book.id, slug: book.slug, averageRating: book.averageRating}}
                        locale={locale}
                    />
                </div>
            </div>

            <div className={styles.contentGrid}>
                <div>
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>Розділи</h2>
                        <Link href={`/${locale}/book/${book.slug}/chapters/add`} className={styles.addChapterLink}>
                            <Plus size={SECTION_ICON_SIZE}/> Додати
                        </Link>
                    </div>

                    <div className={styles.chapterList}>
                        {book.chapters.map((chapter) => (
                            <ChapterCard key={chapter.id} chapter={chapter} bookSlug={book.slug} locale={locale}/>
                        ))}
                        {book.chapters.length === 0 && (
                            <p className={styles.emptyText}>Розділів ще немає.</p>
                        )}
                    </div>
                </div>

                {book.topMusic.length > 0 && (
                    <aside>
                        <div className={styles.sidebarPanel}>
                            <div className={styles.sidebarHeader}>
                                <Star size={SIDEBAR_ICON_SIZE} className={styles.ratingIcon}/>
                                Топ треків до книги
                            </div>
                            <div className={styles.sidebarList}>
                                {book.topMusic.map((track) => (
                                    <a
                                        key={track.id}
                                        href={track.linkUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles.sidebarTrack}
                                    >
                                        <div className={styles.sidebarTrackIcon}>
                                            <ListMusic size={SIDEBAR_TRACK_ICON_SIZE}/>
                                        </div>
                                        <div className={styles.sidebarTrackBody}>
                                            <p className={styles.sidebarTrackTitle}>{track.trackTitle}</p>
                                            <p className={styles.sidebarTrackMeta}>
                                                {track.artist} · Розд.{track.chapterNumber}
                                            </p>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
}
