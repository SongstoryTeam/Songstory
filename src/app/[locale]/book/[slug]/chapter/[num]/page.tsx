import {notFound} from "next/navigation";
import {ArrowLeft, ArrowRight, BookOpen, Plus} from "lucide-react";
import Link from "next/link";
import {Breadcrumbs} from "@/components/ui/Breadcrumbs";
import {MusicCard} from "@/components/music/MusicCard";
import {VerifiedBadge} from "@/components/ui/Badge/Badge";
import {serverFetch} from "@/lib/api/server-fetch";
import {cx} from "@/lib/cx";
import styles from "./page.module.css";

const NAV_ICON_SIZE = 13;

interface ApiBook {
    id: number;
    slug: string;
    title: string;
}

interface ApiChapterSummary {
    id: number;
    number: number;
    title: string;
    description: string;
    moodTags: string;
}

interface ApiMusic {
    id: number;
    trackTitle: string;
    artist: string;
    linkType: "youtube" | "spotify" | "soundcloud" | "other";
    linkUrl: string;
    embedCode: string;
    comment: string;
    mood: string;
    likesCount: number;
    createdAt: string;
    user: { id: number; username: string };
}

interface ChapterPageData {
    book: Pick<ApiBook, "id" | "slug" | "title">;
    chapter: ApiChapterSummary;
    prevNum: number | null;
    nextNum: number | null;
    verifiedAuthorId: number | null;
    verifiedAuthorName: string | null;
    music: ApiMusic[];
}

async function fetchChapterData(bookSlug: string, chapterNumber: number): Promise<ChapterPageData | null> {
    const book = await serverFetch<ApiBook>(`/books/${bookSlug}/`, {revalidate: 60});
    if (!book) return null;

    const chapters = await serverFetch<ApiChapterSummary[]>(`/books/${book.id}/chapters/`, {revalidate: 60});
    const chapter = (chapters ?? []).find((candidate) => candidate.number === chapterNumber);
    if (!chapter) return null;

    const chapterMusic = await serverFetch<ApiMusic[]>(`/chapters/${chapter.id}/music/`, {
        revalidate: 15,
        tags: [`chapter:${chapter.id}:music`],
    });

    const sortedChapters = (chapters ?? []).slice().sort((a, b) => a.number - b.number);
    const currentIndex = sortedChapters.findIndex((candidate) => candidate.number === chapterNumber);

    return {
        book: {id: book.id, slug: book.slug, title: book.title},
        chapter,
        prevNum: currentIndex > 0 ? sortedChapters[currentIndex - 1].number : null,
        nextNum: currentIndex < sortedChapters.length - 1 ? sortedChapters[currentIndex + 1].number : null,
        verifiedAuthorId: null,
        verifiedAuthorName: null,
        music: chapterMusic ?? [],
    };
}

interface ChapterPageProps {
    params: Promise<{ locale: string; slug: string; num: string }>;
}

export async function generateMetadata({params}: ChapterPageProps) {
    const {slug, num} = await params;
    const data = await fetchChapterData(slug, Number(num));
    if (!data) return {};

    return {
        title: `${data.chapter.title} — ${data.book.title}`,
        description: `Музичні рекомендації до розділу ${data.chapter.number}: «${data.chapter.title}»`,
    };
}

export default async function ChapterDetailPage({params}: ChapterPageProps) {
    const {locale, slug, num} = await params;
    const chapterNum = Number(num);
    const data = await fetchChapterData(slug, chapterNum);

    if (!data) notFound();

    const {book, chapter, prevNum, nextNum, verifiedAuthorId, verifiedAuthorName, music} = data;

    const authorMusic = verifiedAuthorId
        ? music.filter((track) => track.user.id === verifiedAuthorId)
        : [];
    const otherMusic = verifiedAuthorId
        ? music.filter((track) => track.user.id !== verifiedAuthorId)
        : music;

    const crumbs = [
        {label: "Каталог", href: `/${locale}`},
        {label: book.title, href: `/${locale}/book/${book.slug}`},
        {label: `Розділ ${chapter.number}`},
    ];

    return (
        <div className={styles.page}>
            <Breadcrumbs crumbs={crumbs}/>

            <div className={styles.header}>
                <p className={styles.headerEyebrow}>Розділ {chapter.number}</p>
                <h1 className={styles.headerTitle}>{chapter.title}</h1>
                {chapter.description && (
                    <p className={styles.headerDescription}>{chapter.description}</p>
                )}
                {chapter.moodTags && (
                    <span className={styles.moodTag}>🎵 {chapter.moodTags}</span>
                )}
            </div>

            <nav className={styles.chapterNav} aria-label="Навігація розділами">
                {prevNum !== null && (
                    <Link
                        href={`/${locale}/book/${slug}/chapter/${prevNum}`}
                        className={styles.navLink}
                        rel="prev"
                    >
                        <ArrowLeft size={NAV_ICON_SIZE}/> Розділ {prevNum}
                    </Link>
                )}
                {nextNum !== null && (
                    <Link
                        href={`/${locale}/book/${slug}/chapter/${nextNum}`}
                        className={styles.navLink}
                        rel="next"
                    >
                        Розділ {nextNum} <ArrowRight size={NAV_ICON_SIZE}/>
                    </Link>
                )}
                <Link
                    href={`/${locale}/book/${slug}`}
                    className={cx(styles.navLink, styles.navLinkPushEnd)}
                >
                    <BookOpen size={NAV_ICON_SIZE}/> До книги
                </Link>
            </nav>

            <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Музичні рекомендації</h2>
                <Link
                    href={`/${locale}/book/${slug}/chapter/${chapterNum}/add-music`}
                    className={styles.addMusicLink}
                >
                    <Plus size={NAV_ICON_SIZE}/> Додати музику
                </Link>
            </div>

            {authorMusic.length > 0 && (
                <section className={styles.authorPicks}>
                    <div className={styles.authorPicksHeader}>
                        <span aria-hidden>✦</span>
                        <span>Вибір автора</span>
                        {verifiedAuthorName && (
                            <Link
                                href={`/${locale}/author/${verifiedAuthorId}`}
                                className={styles.authorPicksLink}
                            >
                                {verifiedAuthorName}
                            </Link>
                        )}
                        <VerifiedBadge/>
                    </div>
                    {authorMusic.map((track) => (
                        <MusicCard key={track.id} music={{...track, mood: track.mood as never}}/>
                    ))}
                </section>
            )}

            {otherMusic.length > 0 ? (
                otherMusic.map((track) => (
                    <MusicCard key={track.id} music={{...track, mood: track.mood as never}}/>
                ))
            ) : authorMusic.length === 0 ? (
                <div className={styles.emptyState}>
                    <p className={styles.emptyStateTitle}>Музики ще немає</p>
                    <p className={styles.emptyStateDescription}>
                        Будьте першим, хто додасть трек, що передає атмосферу цього розділу.
                    </p>
                    <Link
                        href={`/${locale}/book/${slug}/chapter/${chapterNum}/add-music`}
                        className={styles.emptyStateAction}
                    >
                        Додати музику
                    </Link>
                </div>
            ) : null}
        </div>
    );
}
