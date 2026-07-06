"use client";

import {useState} from "react";
import {UserPlus, UserMinus} from "lucide-react";
import axiosInstance from "@/lib/api/axios.instance";
import {cx} from "@/lib/cx";
import styles from "./FollowButton.module.css";

const FOLLOW_ICON_SIZE = 13;

interface FollowButtonProps {
    authorId: number;
    initialFollowing: boolean;
}

export function FollowButton({authorId, initialFollowing}: FollowButtonProps) {
    const [following, setFollowing] = useState(initialFollowing);
    const [loading, setLoading] = useState(false);

    async function handleClick() {
        if (loading) return;

        setLoading(true);
        const previousState = following;
        setFollowing(!previousState);

        try {
            await axiosInstance.post(`/user/${authorId}/follow/`);
        } catch {
            setFollowing(previousState);
        } finally {
            setLoading(false);
        }
    }

    return (
        <button
            onClick={handleClick}
            disabled={loading}
            className={cx(styles.button, following && styles.buttonFollowing)}
        >
            {following ? <UserMinus size={FOLLOW_ICON_SIZE}/> : <UserPlus size={FOLLOW_ICON_SIZE}/>}
            {following ? "Відписатись" : "Підписатись"}
        </button>
    );
}
