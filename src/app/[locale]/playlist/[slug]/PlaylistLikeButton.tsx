"use client";

import {useState} from "react";
import {Heart} from "lucide-react";
import {playlistsService} from "@/lib/api/services/playlists.service";
import {cx} from "@/lib/cx";
import styles from "./PlaylistLikeButton.module.css";

const LIKE_ICON_SIZE = 13;

interface PlaylistLikeButtonProps {
    playlistId: number;
    initialLiked: boolean;
    initialCount: number;
}

export function PlaylistLikeButton({playlistId, initialLiked, initialCount}: PlaylistLikeButtonProps) {
    const [liked, setLiked] = useState(initialLiked);
    const [count, setCount] = useState(initialCount);
    const [loading, setLoading] = useState(false);

    async function handleClick() {
        if (loading) return;

        setLoading(true);
        const wasLiked = liked;
        setLiked(!wasLiked);
        setCount((current) => (wasLiked ? current - 1 : current + 1));

        try {
            await playlistsService.like(playlistId);
        } catch {
            setLiked(wasLiked);
            setCount((current) => (wasLiked ? current + 1 : current - 1));
        } finally {
            setLoading(false);
        }
    }

    return (
        <button
            onClick={handleClick}
            disabled={loading}
            className={cx(styles.button, liked && styles.buttonLiked)}
        >
            <Heart size={LIKE_ICON_SIZE} fill={liked ? "currentColor" : "none"}/>
            {liked ? "Вподобано" : "Вподобати"} · {count}
        </button>
    );
}
