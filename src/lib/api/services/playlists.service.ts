import axiosInstance from "@/lib/api/axios.instance";
import {ENDPOINTS} from "@/lib/api/endpoints";
import type {Playlist} from "@/types";

export interface CreatePlaylistPayload {
    bookId: number;
    title: string;
    description?: string;
    mood?: string;
    externalLink?: string;
    isPublic?: boolean;
    chapterId?: number;
}

export interface PlaylistLikeResponse {
    liked: boolean;
    likes_count: number;
}

export const playlistsService = {
    async get(slug: string): Promise<Playlist> {
        const {data} = await axiosInstance.get<Playlist>(ENDPOINTS.playlists.detail(slug));
        return data;
    },

    async like(id: number): Promise<PlaylistLikeResponse> {
        const {data} = await axiosInstance.post<PlaylistLikeResponse>(ENDPOINTS.playlists.like(id));
        return data;
    },

    async create(payload: CreatePlaylistPayload): Promise<Playlist> {
        const {data} = await axiosInstance.post<Playlist>(ENDPOINTS.playlists.list, {
            book: payload.bookId,
            title: payload.title,
            description: payload.description ?? "",
            mood: payload.mood ?? "",
            external_link: payload.externalLink ?? "",
            is_public: payload.isPublic ?? true,
            chapter: payload.chapterId ?? null,
        });
        return data;
    },
};
