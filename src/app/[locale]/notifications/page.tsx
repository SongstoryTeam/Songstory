"use client";

import {useEffect, useState} from "react";
import {Bell, Heart, MessageCircle, BadgeCheck, XCircle, CheckCheck} from "lucide-react";
import {EmptyState} from "@/components/ui/EmptyState";
import axiosInstance from "@/lib/api/axios.instance";
import {ENDPOINTS} from "@/lib/api/endpoints";
import {cx} from "@/lib/cx";
import styles from "./page.module.css";

const NOTIFICATION_ICON_SIZE = 16;
const MARK_ALL_ICON_SIZE = 13;
const EMPTY_STATE_ICON_SIZE = 22;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const MS_PER_MINUTE = 60_000;

interface NotificationItem {
    id: number;
    type: string;
    typeDisplay: string;
    isRead: boolean;
    createdAt: string;
}

interface NotificationsResponse {
    notifications: NotificationItem[];
    unread_count: number;
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
    like_music: <Heart size={NOTIFICATION_ICON_SIZE}/>,
    comment_reply: <MessageCircle size={NOTIFICATION_ICON_SIZE}/>,
    verification_approved: <BadgeCheck size={NOTIFICATION_ICON_SIZE}/>,
    verification_rejected: <XCircle size={NOTIFICATION_ICON_SIZE}/>,
};

function formatRelativeTime(iso: string): string {
    const diffMs = Date.now() - new Date(iso).getTime();
    const minutes = Math.floor(diffMs / MS_PER_MINUTE);
    if (minutes < MINUTES_PER_HOUR) return `${minutes}хв тому`;

    const hours = Math.floor(minutes / MINUTES_PER_HOUR);
    if (hours < HOURS_PER_DAY) return `${hours}год тому`;

    return `${Math.floor(hours / HOURS_PER_DAY)}д тому`;
}

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                const {data} = await axiosInstance.get<NotificationsResponse>(ENDPOINTS.notifications.list);
                if (!cancelled) setNotifications(data.notifications);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        load();
        return () => {
            cancelled = true;
        };
    }, []);

    async function markRead(id: number) {
        setNotifications((prev) =>
            prev.map((notification) => (notification.id === id ? {...notification, isRead: true} : notification)),
        );
        await axiosInstance.post(ENDPOINTS.notifications.markRead(id));
    }

    async function markAllRead() {
        setNotifications((prev) => prev.map((notification) => ({...notification, isRead: true})));
        await axiosInstance.post(ENDPOINTS.notifications.markAllRead);
    }

    const hasUnread = notifications.some((notification) => !notification.isRead);

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1 className={styles.title}>Сповіщення</h1>
                {hasUnread && (
                    <button onClick={markAllRead} className={styles.markAllAction}>
                        <CheckCheck size={MARK_ALL_ICON_SIZE}/>
                        Прочитати всі
                    </button>
                )}
            </div>

            {loading ? (
                <p className={styles.loadingText}>Завантаження…</p>
            ) : notifications.length === 0 ? (
                <EmptyState
                    icon={<Bell size={EMPTY_STATE_ICON_SIZE}/>}
                    title="Сповіщень немає"
                    description="Тут з'являтимуться лайки, відповіді на коментарі та статус верифікації автора."
                />
            ) : (
                <div className={styles.list}>
                    {notifications.map((notification) => (
                        <button
                            key={notification.id}
                            onClick={() => !notification.isRead && markRead(notification.id)}
                            className={cx(styles.item, !notification.isRead && styles.itemUnread)}
                        >
                            <div className={cx(styles.itemIcon, !notification.isRead && styles.itemIconUnread)}>
                                {TYPE_ICONS[notification.type] ?? <Bell size={NOTIFICATION_ICON_SIZE}/>}
                            </div>
                            <div className={styles.itemBody}>
                                <p className={styles.itemLabel}>{notification.typeDisplay}</p>
                                <p className={styles.itemTime}>{formatRelativeTime(notification.createdAt)}</p>
                            </div>
                            {!notification.isRead && (
                                <span className={styles.unreadDot} aria-label="Непрочитано"/>
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
