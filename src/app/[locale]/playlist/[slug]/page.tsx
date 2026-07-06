import {notFound} from "next/navigation";
import {Heart, Calendar, ExternalLink, Play, Music} from "lucide-react";
import Link from "next/link";
import {Breadcrumbs} from "@/components/ui/Breadcrumbs";
import {serverFetch} from "@/lib/api/server-fetch";
import {PlaylistLikeButton} from "./PlaylistLikeButton";
import styles from "./page.module.css";

const HERO_ICON_SIZE = 40;
const META_ICON_SIZE = 13;
const PLAY_ICON_SIZE = 14;

interface ApiTrack {
    id: number;
    trackTitle: string;
    artist: string;
    linkUrl: string;
    order: number;
}

interface ApiPlaylist {
    id: number;
    slug: string;
    title: string;
    description: string;
    mood: string;
    externalLink: string;
    likesCount: number;
    isPublic: boolean;
    createdAt: string;
    creator: { id: number; username: string };
    book: { id: number; slug: string; title: string };
    tracks: ApiTrack[];
}

async function fetchPlaylist(slug: string) {
    return serverFetch<ApiPlaylist>(`/playlists/${slug}/`, {
        revalidate: 30,
        tags: [`playlist:${slug}`],
    });
}

interface PlaylistDetailPageProps {
    params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({params}: PlaylistDetailPageProps) {
    const {slug} = await params;
    const playlist = await fetchPlaylist(slug);
    if (!playlist) return {};
    return {title: playlist.title};
}

export default async function PlaylistDetailPage({params}: PlaylistDetailPageProps) {
    const {locale, slug} = await params;
    const playlist = await fetchPlaylist(slug);
    if (!playlist) notFound();

    const crumbs = [
        {label: "Каталог", href: `/${locale}`},
        {label: playlist.book.title, href: `/${locale}/book/${playlist.book.slug}`},
        {label: playlist.title},
    ];

    return (
        <div className={styles.page}>
            <Breadcrumbs crumbs={crumbs}/>

            <div className={styles.hero}>
                <div className={styles.heroIcon}>
                    <Music size={HERO_ICON_SIZE}/>
                </div>

                <div className={styles.heroBody}>
                    <h1 className={styles.title}>{playlist.title}</h1>
                    <p className={styles.byline}>від {playlist.creator.username}</p>

                    {playlist.description && (
                        <p className={styles.description}>{playlist.description}</p>
                    )}

                    <div className={styles.metaRow}>
                        <span className={styles.metaItem}>
                            <Heart size={META_ICON_SIZE}/> {playlist.likesCount} вподобань
                        </span>
                        <span className={styles.metaItem}>
                            <Calendar size={META_ICON_SIZE}/>
                            {new Date(playlist.createdAt).toLocaleDateString("uk-UA", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                            })}
                        </span>
                        {playlist.mood && <span className={styles.moodTag}>{playlist.mood}</span>}
                    </div>

                    <div className={styles.actions}>
                        <PlaylistLikeButton
                            playlistId={playlist.id}
                            initialLiked={false}
                            initialCount={playlist.likesCount}
                        />
                        {playlist.externalLink && (
                            <a
                                href={playlist.externalLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.externalLink}
                            >
                                <ExternalLink size={META_ICON_SIZE}/>
                                Відкрити на платформі
                            </a>
                        )}
                    </div>
                </div>
            </div>

            <div className={styles.trackList}>
                <div className={styles.trackListHeader}>
                    <span className={styles.trackListHeaderLabel}>Треки ({playlist.tracks.length})</span>
                    <Link href={`/${locale}/playlist/${slug}/add-track`} className={styles.addTrackLink}>
                        + Додати трек
                    </Link>
                </div>

                {playlist.tracks.length > 0 ? (
                    playlist.tracks.map((track, index) => (
                        <div key={track.id} className={styles.trackRow}>
                            <span className={styles.trackIndex}>{index + 1}</span>
                            <div className={styles.trackBody}>
                                <p className={styles.trackTitle}>{track.trackTitle}</p>
                                <p className={styles.trackArtist}>{track.artist}</p>
                            </div>
                            <a
                                href={track.linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.playButton}
                                aria-label="Відтворити"
                            >
                                <Play size={PLAY_ICON_SIZE} fill="currentColor"/>
                            </a>
                        </div>
                    ))
                ) : (
                    <p className={styles.emptyTracks}>Треків ще немає.</p>
                )}
            </div>
        </div>
    );
}
