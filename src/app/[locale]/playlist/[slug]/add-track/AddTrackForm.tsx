"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {Button} from "@/components/ui/Button/Button";
import {FormCard} from "@/components/form/FormCard";
import {Field, TextInput} from "@/components/form/FormField";
import axiosInstance from "@/lib/api/axios.instance";
import {ENDPOINTS} from "@/lib/api/endpoints";

interface AddTrackFormProps {
    playlistId: number;
    playlistSlug: string;
    playlistTitle: string;
    locale: string;
}

interface TrackFormState {
    trackTitle: string;
    artist: string;
    linkUrl: string;
}

const INITIAL_FORM_STATE: TrackFormState = {trackTitle: "", artist: "", linkUrl: ""};

export function AddTrackForm({playlistId, playlistSlug, playlistTitle, locale}: AddTrackFormProps) {
    const router = useRouter();
    const [form, setForm] = useState<TrackFormState>(INITIAL_FORM_STATE);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function patch<K extends keyof TrackFormState>(key: K, value: string) {
        setForm((prev) => ({...prev, [key]: value}));
    }

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        if (!form.trackTitle.trim() || !form.linkUrl.trim()) return;

        setLoading(true);
        setError("");

        try {
            await axiosInstance.post(ENDPOINTS.playlists.tracks(playlistId), {
                track_title: form.trackTitle,
                artist: form.artist,
                link_url: form.linkUrl,
            });
            router.push(`/${locale}/playlist/${playlistSlug}`);
        } catch {
            setError("Не вдалося додати трек. Спробуйте ще раз.");
        } finally {
            setLoading(false);
        }
    }

    const crumbs = [
        {label: "Каталог", href: `/${locale}`},
        {label: playlistTitle, href: `/${locale}/playlist/${playlistSlug}`},
        {label: "Додати трек"},
    ];

    return (
        <FormCard
            crumbs={crumbs}
            title="Новий трек"
            subtitle={`До плейліста «${playlistTitle}»`}
            error={error}
            onSubmit={handleSubmit}
            actions={
                <>
                    <Button type="submit" variant="accent" loading={loading}>
                        Додати трек
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => router.push(`/${locale}/playlist/${playlistSlug}`)}>
                        Скасувати
                    </Button>
                </>
            }
        >
            <Field label="Назва треку">
                <TextInput value={form.trackTitle} onChange={(value) => patch("trackTitle", value)} required/>
            </Field>
            <Field label="Виконавець">
                <TextInput value={form.artist} onChange={(value) => patch("artist", value)}/>
            </Field>
            <Field label="Посилання">
                <TextInput
                    type="url"
                    value={form.linkUrl}
                    onChange={(value) => patch("linkUrl", value)}
                    placeholder="https://…"
                    required
                />
            </Field>
        </FormCard>
    );
}
