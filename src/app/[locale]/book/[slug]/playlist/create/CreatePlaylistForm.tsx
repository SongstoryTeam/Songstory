"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {Button} from "@/components/ui/Button/Button";
import {FormCard} from "@/components/form/FormCard";
import {Field, TextInput, TextArea, Select, Checkbox} from "@/components/form/FormField";
import {playlistsService} from "@/lib/api/services/playlists.service";

interface ChapterOption {
    id: number;
    number: number;
    title: string;
}

interface CreatePlaylistFormProps {
    bookId: number;
    bookSlug: string;
    bookTitle: string;
    chapters: ChapterOption[];
    locale: string;
}

interface PlaylistFormState {
    title: string;
    description: string;
    mood: string;
    externalLink: string;
    isPublic: boolean;
    chapterId: string;
}

const INITIAL_FORM_STATE: PlaylistFormState = {
    title: "",
    description: "",
    mood: "",
    externalLink: "",
    isPublic: true,
    chapterId: "",
};

export function CreatePlaylistForm({bookId, bookSlug, bookTitle, chapters, locale}: CreatePlaylistFormProps) {
    const router = useRouter();
    const [form, setForm] = useState<PlaylistFormState>(INITIAL_FORM_STATE);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function patch<K extends keyof PlaylistFormState>(key: K, value: PlaylistFormState[K]) {
        setForm((prev) => ({...prev, [key]: value}));
    }

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        if (!form.title.trim()) return;

        setLoading(true);
        setError("");

        try {
            const playlist = await playlistsService.create({
                bookId,
                title: form.title,
                description: form.description,
                mood: form.mood,
                externalLink: form.externalLink,
                isPublic: form.isPublic,
                chapterId: form.chapterId ? Number(form.chapterId) : undefined,
            });
            router.push(`/${locale}/playlist/${playlist.slug || playlist.id}`);
        } catch {
            setError("Не вдалося створити плейліст. Спробуйте ще раз.");
        } finally {
            setLoading(false);
        }
    }

    const crumbs = [
        {label: "Каталог", href: `/${locale}`},
        {label: bookTitle, href: `/${locale}/book/${bookSlug}`},
        {label: "Створити плейліст"},
    ];

    const chapterOptions = chapters.map((chapter) => ({
        value: String(chapter.id),
        label: `Розділ ${chapter.number}: ${chapter.title}`,
    }));

    return (
        <FormCard
            crumbs={crumbs}
            title="Новий плейліст"
            subtitle={`До книги «${bookTitle}»`}
            error={error}
            onSubmit={handleSubmit}
            actions={
                <>
                    <Button type="submit" variant="accent" loading={loading}>
                        Створити
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => router.push(`/${locale}/book/${bookSlug}`)}>
                        Скасувати
                    </Button>
                </>
            }
        >
            <Field label="Назва плейліста *">
                <TextInput value={form.title} onChange={(value) => patch("title", value)} required/>
            </Field>

            <Field label="Опис">
                <TextArea value={form.description} onChange={(value) => patch("description", value)} rows={3}/>
            </Field>

            <Field label="Для конкретного розділу (необов'язково)">
                <Select
                    value={form.chapterId}
                    onChange={(value) => patch("chapterId", value)}
                    placeholder="Вся книга"
                    options={chapterOptions}
                />
            </Field>

            <Field label="Настрій / атмосфера">
                <TextInput
                    value={form.mood}
                    onChange={(value) => patch("mood", value)}
                    placeholder="Спокій, напруга, епічність…"
                />
            </Field>

            <Field label="Зовнішнє посилання (необов'язково)" hint="Spotify, YouTube, Apple Music тощо.">
                <TextInput
                    type="url"
                    value={form.externalLink}
                    onChange={(value) => patch("externalLink", value)}
                    placeholder="https://open.spotify.com/playlist/…"
                />
            </Field>

            <Checkbox
                checked={form.isPublic}
                onChange={(checked) => patch("isPublic", checked)}
                label="Публічний плейліст"
            />
        </FormCard>
    );
}
