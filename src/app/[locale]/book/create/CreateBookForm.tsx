"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {Button} from "@/components/ui/Button/Button";
import {FormCard} from "@/components/form/FormCard";
import {Field, FieldGrid2, TextInput, TextArea, FileInput} from "@/components/form/FormField";
import axiosInstance from "@/lib/api/axios.instance";
import {ENDPOINTS} from "@/lib/api/endpoints";

interface CreateBookFormProps {
    locale: string;
}

interface BookFormState {
    title: string;
    author: string;
    year: number;
    genre: string;
    description: string;
    coverUrl: string;
}

interface CreatedBookResponse {
    id: number;
    slug: string;
}

const INITIAL_FORM_STATE: BookFormState = {
    title: "",
    author: "",
    year: new Date().getFullYear(),
    genre: "",
    description: "",
    coverUrl: "",
};

export function CreateBookForm({locale}: CreateBookFormProps) {
    const router = useRouter();
    const [form, setForm] = useState<BookFormState>(INITIAL_FORM_STATE);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function patch<K extends keyof BookFormState>(key: K, value: BookFormState[K]) {
        setForm((prev) => ({...prev, [key]: value}));
    }

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        if (!form.title.trim() || !form.author.trim()) return;

        setLoading(true);
        setError("");

        try {
            const payload = new FormData();
            payload.append("title", form.title);
            payload.append("author", form.author);
            payload.append("year", String(form.year));
            payload.append("genre", form.genre);
            payload.append("description", form.description);
            if (form.coverUrl) payload.append("cover_url", form.coverUrl);
            if (coverFile) payload.append("cover_image", coverFile);

            const {data} = await axiosInstance.post<CreatedBookResponse>(ENDPOINTS.books.list, payload, {
                headers: {"Content-Type": "multipart/form-data"},
            });

            router.push(`/${locale}/book/${data.slug || data.id}`);
        } catch {
            setError("Не вдалося додати книгу. Перевірте дані та спробуйте ще раз.");
        } finally {
            setLoading(false);
        }
    }

    const crumbs = [
        {label: "Каталог", href: `/${locale}`},
        {label: "Додати книгу"},
    ];

    return (
        <FormCard
            crumbs={crumbs}
            title="Нова книга"
            subtitle="Додайте книгу до каталогу Songstory"
            error={error}
            onSubmit={handleSubmit}
            actions={
                <>
                    <Button type="submit" variant="accent" loading={loading}>
                        Додати книгу
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => router.push(`/${locale}`)}>
                        Скасувати
                    </Button>
                </>
            }
        >
            <Field label="Назва *">
                <TextInput value={form.title} onChange={(value) => patch("title", value)} required/>
            </Field>

            <Field label="Автор *">
                <TextInput value={form.author} onChange={(value) => patch("author", value)} required/>
            </Field>

            <FieldGrid2>
                <Field label="Рік *">
                    <TextInput
                        type="number"
                        value={String(form.year)}
                        onChange={(value) => patch("year", Number(value) || form.year)}
                        required
                    />
                </Field>
                <Field label="Жанр">
                    <TextInput
                        value={form.genre}
                        onChange={(value) => patch("genre", value)}
                        placeholder="Фентезі, роман…"
                    />
                </Field>
            </FieldGrid2>

            <Field label="Опис">
                <TextArea value={form.description} onChange={(value) => patch("description", value)}/>
            </Field>

            <Field
                label="Посилання на обкладинку (запасне)"
                hint="Використовується, якщо файл обкладинки не завантажено."
            >
                <TextInput
                    type="url"
                    value={form.coverUrl}
                    onChange={(value) => patch("coverUrl", value)}
                    placeholder="https://…"
                />
            </Field>

            <Field label="Файл обкладинки">
                <FileInput accept="image/*" onChange={setCoverFile}/>
            </Field>
        </FormCard>
    );
}
