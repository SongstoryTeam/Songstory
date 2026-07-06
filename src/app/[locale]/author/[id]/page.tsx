import {notFound} from "next/navigation";
import {Breadcrumbs} from "@/components/ui/Breadcrumbs";
import {Avatar} from "@/components/ui/Avatar/Avatar";
import {VerifiedBadge} from "@/components/ui/Badge/Badge";
import {BookCard} from "@/components/book/BookCard";
import {serverFetch} from "@/lib/api/server-fetch";
import {FollowButton} from "./FollowButton";
import styles from "./page.module.css";

const AVATAR_SIZE = 72;

interface ApiAuthorBook {
    id: number;
    slug: string;
    title: string;
    author: string;
    coverUrl: string | null;
}

interface ApiAuthor {
    id: number;
    username: string;
    fullName: string;
    bio: string;
    followersCount: number;
    isFollowing: boolean;
    books: ApiAuthorBook[];
}

async function fetchAuthor(id: number) {
    return serverFetch<ApiAuthor>(`/author/${id}/`, {
        revalidate: 60,
        tags: [`author:${id}`],
    });
}

interface AuthorProfilePageProps {
    params: Promise<{ locale: string; id: string }>;
}

export default async function AuthorProfilePage({params}: AuthorProfilePageProps) {
    const {locale, id} = await params;
    const author = await fetchAuthor(Number(id));
    if (!author) notFound();

    const crumbs = [
        {label: "Каталог", href: `/${locale}`},
        {label: author.fullName},
    ];

    return (
        <div className={styles.page}>
            <Breadcrumbs crumbs={crumbs}/>

            <div className={styles.header}>
                <Avatar name={author.username} size={AVATAR_SIZE}/>
                <div className={styles.headerBody}>
                    <h1 className={styles.name}>
                        {author.fullName}
                        <VerifiedBadge/>
                    </h1>

                    <div className={styles.stats}>
                        <span>{author.followersCount} підписників</span>
                        <span>{author.books.length} книг</span>
                    </div>

                    {author.bio && <p className={styles.bio}>{author.bio}</p>}

                    <div className={styles.followAction}>
                        <FollowButton authorId={author.id} initialFollowing={author.isFollowing}/>
                    </div>
                </div>
            </div>

            <h2 className={styles.sectionTitle}>Книги цього автора</h2>

            {author.books.length > 0 ? (
                <div className={styles.bookGrid}>
                    {author.books.map((book) => (
                        <BookCard key={book.id} book={book} locale={locale}/>
                    ))}
                </div>
            ) : (
                <p className={styles.emptyText}>Книг ще немає.</p>
            )}
        </div>
    );
}
