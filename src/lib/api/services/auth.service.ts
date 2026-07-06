import axiosInstance from "@/lib/api/axios.instance";
import {ENDPOINTS} from "@/lib/api/endpoints";

export interface LoginPayload {
    username: string;
    password: string;
}

export interface RegisterPayload {
    username: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
}

export interface AuthTokens {
    access: string;
    refresh: string;
}

export interface UserMe {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    is_verified_author: boolean;
}

export const authService = {
    async login(payload: LoginPayload): Promise<AuthTokens> {
        const {data} = await axiosInstance.post<AuthTokens>(ENDPOINTS.auth.login, payload);
        return data;
    },

    async me(): Promise<UserMe> {
        const {data} = await axiosInstance.get<UserMe>(ENDPOINTS.auth.me);
        return data;
    },

    async register(payload: RegisterPayload): Promise<AuthTokens> {
        const {data} = await axiosInstance.post<AuthTokens>(ENDPOINTS.auth.register, {
            username: payload.username,
            email: payload.email,
            password: payload.password,
            first_name: payload.firstName ?? "",
            last_name: payload.lastName ?? "",
        });
        return data;
    },
};
