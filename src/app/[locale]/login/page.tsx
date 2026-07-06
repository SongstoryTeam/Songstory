"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {AuthCard} from "@/components/auth/AuthCard";
import {AuthField} from "@/components/auth/AuthField";
import {authService} from "@/lib/api/services/auth.service";
import {useAuthStore} from "@/store/auth.store";

interface LoginPageProps {
    params: Promise<{ locale: string }>;
}

export default function LoginPage({params}: LoginPageProps) {
    const router = useRouter();
    const {setAuth} = useAuthStore();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        if (!username.trim() || !password.trim()) return;

        setLoading(true);
        setError("");

        try {
            const tokens = await authService.login({username, password});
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
            setError("Невірний логін або пароль. Спробуйте ще раз.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthCard
            title="З поверненням"
            subtitle="Увійдіть до свого акаунту Songstory"
            error={error}
            onSubmit={handleSubmit}
            submitLabel="Увійти"
            submitLoading={loading}
            footerText="Ще немає акаунту?"
            footerLinkHref="/signup"
            footerLinkLabel="Зареєструватись безкоштовно"
        >
            <AuthField
                label="Ім'я користувача"
                type="text"
                value={username}
                onChange={setUsername}
                autoComplete="username"
                required
            />
            <AuthField
                label="Пароль"
                type="password"
                value={password}
                onChange={setPassword}
                autoComplete="current-password"
                required
            />
        </AuthCard>
    );
}
