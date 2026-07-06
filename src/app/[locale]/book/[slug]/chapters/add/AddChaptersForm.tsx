"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {Button} from "@/components/ui/Button/Button";
import {FormCard} from "@/components/form/FormCard";
import {Field, TextInput} from "@/components/form/FormField";
import {chaptersService} from "@/lib/api/services/chapters.service";

const MIN_CHAPTER_COUNT = 1;
const MAX_CHAPTER_COUNT = 100;
const DEFAULT_CHAPTER_COUNT = 10;

interface AddChaptersFormProps {
    bookId: number;
    bookSlug: string;
    bookTitle: string;
    locale: string;
}

export function AddChaptersForm({bookId, bookSlug, bookTitle, locale}: AddChaptersFormProps) {
    const router = useRouter();
    const [count, setCount] = useState(DEFAULT_CHAPTER_COUNT);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        if (count < MIN_CHAPTER_COUNT || count > MAX_CHAPTER_COUNT) return;

        setLoading(true);
        setError("");

        try {
            await chaptersService.addBulk(bookId, count);
            router.push(`/${locale}/book/${bookSlug}`);
        } catch {
            setError("Не вдалося додати розділи. Спробуйте ще раз.");
        } finally {
            setLoading(false);
        }
    }

    const crumbs = [
        {label: "Каталог", href: `/${locale}`},
        {label: bookTitle, href: `/${locale}/book/${bookSlug}`},
        {label: "Додати розділи"},
    ];

    return (
        <FormCard
            crumbs={crumbs}
            title="Додати розділи"
            subtitle={`До книги «${bookTitle}»`}
            error={error}
            onSubmit={handleSubmit}
            actions={
                <>
                    <Button type="submit" variant="accent" loading={loading}>
                        Додати
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => router.push(`/${locale}/book/${bookSlug}`)}>
                        Скасувати
                    </Button>
                </>
            }
        >
            <Field
                label="Кількість розділів"
                hint="Нумерація починається автоматично від останнього існуючого розділу."
            >
                <TextInput
                    type="number"
                    min={MIN_CHAPTER_COUNT}
                    max={MAX_CHAPTER_COUNT}
                    value={String(count)}
                    onChange={(value) => setCount(Number(value) || MIN_CHAPTER_COUNT)}
                />
            </Field>
        </FormCard>
    );
}
