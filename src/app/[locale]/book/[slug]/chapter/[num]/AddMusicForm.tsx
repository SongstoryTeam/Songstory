"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {X} from "lucide-react";
import {Button} from "@/components/ui/Button/Button";
import {FormCard} from "@/components/form/FormCard";
import {Field, TextInput, TextArea, Select} from "@/components/form/FormField";
import {musicService, type AddMusicPayload} from "@/lib/api/services/chapters.service";
import {youtubeService, type YouTubeResult} from "@/lib/api/services/youtube.service";
import {useDebouncedCallback} from "@/lib/hooks";
import styles from "./AddMusicForm.module.css";

const YOUTUBE_SEARCH_DEBOUNCE_MS = 400;
const YOUTUBE_SEARCH_MIN_QUERY_LENGTH = 3;
const THUMBNAIL_WIDTH = 60;
const THUMBNAIL_HEIGHT = 45;
const SPINNER_SIZE = 14;
const CLOSE_ICON_SIZE = 14;

const LINK_TYPES = [
    {value: "youtube", label: "YouTube"},
    {value: "spotify", label: "Spotify"},
    {value: "soundcloud", label: "SoundCloud"},
    {value: "other", label: "Інше"},
];

const MOODS = [
    {value: "epic", label: "Епічний"},
    {value: "sad", label: "Меланхолійний"},
    {value: "calm", label: "Спокійний"},
    {value: "tense", label: "Напружений"},
    {value: "romantic", label: "Романтичний"},
    {value: "dark", label: "Темний"},
    {value: "uplifting", label: "Піднесений"},
    {value: "mysterious", label: "Таємничий"},
];

interface AddMusicFormProps {
    chapterId: number;
    chapterNum: number;
    chapterTitle: string;
    bookSlug: string;
    bookTitle: string;
    locale: string;
}

const INITIAL_FORM_STATE: AddMusicPayload = {
    trackTitle: "",
    artist: "",
    linkType: "youtube",
    linkUrl: "",
    embedCode: "",
    comment: "",
    mood: "",
};

export function AddMusicForm({chapterId, chapterNum, chapterTitle, bookSlug, bookTitle, locale}: AddMusicFormProps) {
    const router = useRouter();
    const [form, setForm] = useState<AddMusicPayload>(INITIAL_FORM_STATE);
    const [ytResults, setYtResults] = useState<YouTubeResult[]>([]);
    const [ytLoading, setYtLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const searchYoutube = useDebouncedCallback(async (query: string) => {
        if (query.length < YOUTUBE_SEARCH_MIN_QUERY_LENGTH || form.linkType !== "youtube") {
            setYtResults([]);
            return;
        }

        setYtLoading(true);
        try {
            const results = await youtubeService.search(query);
            setYtResults(results);
        } finally {
            setYtLoading(false);
        }
    }, YOUTUBE_SEARCH_DEBOUNCE_MS);

    function patch<K extends keyof AddMusicPayload>(key: K, value: AddMusicPayload[K]) {
        setForm((prev) => ({...prev, [key]: value}));
    }

    function selectYtResult(result: YouTubeResult) {
        setForm((prev) => ({
            ...prev,
            trackTitle: result.title,
            artist: result.channel,
            embedCode: result.id,
            linkUrl: `https://www.youtube.com/watch?v=${result.id}`,
            linkType: "youtube",
        }));
        setYtResults([]);
    }

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        if (!form.trackTitle.trim() || !form.linkUrl.trim()) return;

        setSubmitting(true);
        setError("");

        try {
            await musicService.add(chapterId, form);
            router.push(`/${locale}/book/${bookSlug}/chapter/${chapterNum}`);
        } catch {
            setError("Не вдалося додати рекомендацію. Перевірте дані та спробуйте ще раз.");
        } finally {
            setSubmitting(false);
        }
    }

    const crumbs = [
        {label: "Каталог", href: `/${locale}`},
        {label: bookTitle, href: `/${locale}/book/${bookSlug}`},
        {label: `Розділ ${chapterNum}`, href: `/${locale}/book/${bookSlug}/chapter/${chapterNum}`},
        {label: "Додати музику"},
    ];

    return (
        <FormCard
            crumbs={crumbs}
            title="Додати рекомендацію"
            subtitle={`До «${chapterTitle}» — ${bookTitle}`}
            error={error}
            onSubmit={handleSubmit}
            actions={
                <>
                    <Button type="submit" variant="accent" loading={submitting}>
                        Додати рекомендацію
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => router.push(`/${locale}/book/${bookSlug}/chapter/${chapterNum}`)}
                    >
                        Скасувати
                    </Button>
                </>
            }
        >
            <div className={styles.searchWrapper}>
                <Field label="Назва треку *">
                    <div className={styles.inputWrapper}>
                        <TextInput
                            value={form.trackTitle}
                            onChange={(value) => {
                                patch("trackTitle", value);
                                searchYoutube(value);
                            }}
                            placeholder="Почніть вводити — пошук на YouTube"
                            required
                        />
                        {ytLoading && (
                            <svg
                                className={styles.spinner}
                                width={SPINNER_SIZE}
                                height={SPINNER_SIZE}
                                viewBox="0 0 14 14"
                                fill="none"
                            >
                                <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="2" strokeOpacity="0.3"/>
                                <path d="M12 7a5 5 0 0 0-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                        )}
                    </div>
                </Field>

                {ytResults.length > 0 && (
                    <div className={styles.resultsDropdown}>
                        {ytResults.map((result) => (
                            <button
                                key={result.id}
                                type="button"
                                onClick={() => selectYtResult(result)}
                                className={styles.resultItem}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={result.thumbnail}
                                    alt=""
                                    width={THUMBNAIL_WIDTH}
                                    height={THUMBNAIL_HEIGHT}
                                    className={styles.resultThumbnail}
                                />
                                <div className={styles.resultBody}>
                                    <p className={styles.resultTitle}>{result.title}</p>
                                    <p className={styles.resultChannel}>{result.channel}</p>
                                </div>
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => setYtResults([])}
                            className={styles.closeResultsButton}
                            aria-label="Закрити результати пошуку"
                        >
                            <X size={CLOSE_ICON_SIZE}/>
                        </button>
                    </div>
                )}
            </div>

            <Field label="Виконавець *">
                <TextInput
                    value={form.artist}
                    onChange={(value) => patch("artist", value)}
                    placeholder="Ім'я виконавця або гурту"
                    required
                />
            </Field>

            <Field label="Платформа">
                <Select value={form.linkType} options={LINK_TYPES} onChange={(value) => patch("linkType", value as AddMusicPayload["linkType"])}/>
            </Field>

            <Field label="Посилання *">
                <TextInput
                    value={form.linkUrl}
                    onChange={(value) => patch("linkUrl", value)}
                    placeholder="https://…"
                    type="url"
                    required
                />
            </Field>

            <Field
                label={
                    <>
                        Embed / ID відео
                        <span className={styles.fieldHintInline}>
                            (заповнюється автоматично після вибору з пошуку)
                        </span>
                    </>
                }
            >
                <TextInput
                    value={form.embedCode ?? ""}
                    onChange={(value) => patch("embedCode", value)}
                    placeholder="dQw4w9WgXcQ"
                    readOnly={form.linkType === "youtube" && !!form.embedCode}
                />
            </Field>

            <Field label="Настрій">
                <Select
                    value={form.mood ?? ""}
                    options={MOODS}
                    placeholder="— Без настрою —"
                    onChange={(value) => patch("mood", value)}
                />
            </Field>

            <Field label="Чому цей трек підходить">
                <TextArea
                    value={form.comment ?? ""}
                    onChange={(value) => patch("comment", value)}
                    placeholder="Розкажіть, яку атмосферу передає трек…"
                    rows={3}
                />
            </Field>
        </FormCard>
    );
}
