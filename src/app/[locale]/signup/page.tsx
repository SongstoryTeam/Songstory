"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {AuthCard} from "@/components/auth/AuthCard";
import {AuthField} from "@/components/auth/AuthField";
import {authService} from "@/lib/api/services/auth.service";
import {useAuthStore} from "@/store/auth.store";

interface SignupPageProps {
    params: Promise<{ locale: string }>;
}

interface SignupFormState {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
}

interface SignupFieldConfig {
    key: keyof SignupFormState;
    label: string;
    type: string;
    required?: boolean;
    autoComplete?: string;
}

const INITIAL_FORM_STATE: SignupFormState = {
    username: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
};

const SIGNUP_FIELDS: SignupFieldConfig[] = [
    {key: "username", label: "Username *", type: "text", required: true, autoComplete: "username"},
    {key: "email", label: "Email *", type: "email", required: true, autoComplete: "email"},
    {key: "firstName", label: "Ім'я", type: "text", autoComplete: "given-name"},
    {key: "lastName", label: "Прізвище", type: "text", autoComplete: "family-name"},
    {key: "password", label: "Пароль *", type: "password", required: true, autoComplete: "new-password"},
];

export default function SignupPage({params}: SignupPageProps) {
    const router = useRouter();
    const {setAuth} = useAuthStore();
    const [form, setForm] = useState<SignupFormState>(INITIAL_FORM_STATE);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function patch(key: keyof SignupFormState, value: string) {
        setForm((prev) => ({...prev, [key]: value}));
    }

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        setLoading(true);
        setError("");

        try {
            const tokens = await authService.register(form);
            localStorage.setItem("access_token", tokens.access);
            localStorage.setItem("refresh_token", tokens.refresh);

            const me = await authService.me();
            setAuth(
                {
                    id: me.id,
                    email: me.email,
                    username: me.username,
                    firstName: me.first_name,
                    lastName: me.last_name,
                    isVerifiedAuthor: me.is_verified_author,
                },
                tokens.access,
            );

            const {locale} = await params;
            router.push(`/${locale}`);
        } catch {
            setError("Не вдалось зареєструватись. Можливо, такий username вже існує.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthCard
            title="Приєднатись"
            subtitle="Створіть безкоштовний акаунт і починайте ділитись музикою"
            error={error}
            onSubmit={handleSubmit}
            submitLabel="Створити акаунт"
            submitLoading={loading}
            footerText="Вже є акаунт?"
            footerLinkHref="/login"
            footerLinkLabel="Увійти"
        >
            {SIGNUP_FIELDS.map((field) => (
                <AuthField
                    key={field.key}
                    label={field.label}
                    type={field.type}
                    value={form[field.key]}
                    onChange={(value) => patch(field.key, value)}
                    autoComplete={field.autoComplete}
                    required={field.required}
                />
            ))}
        </AuthCard>
    );
}
