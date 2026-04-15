import type { LoginRequest } from "@/types/request/auth/LoginRequest";
import type { LoginSuccessType } from "@/types/response/auth/LoginResponse";

export const useAuthApi = () => {
    const { $api } = useNuxtApp();

    const login = async (email: string, password: string): Promise<LoginSuccessType> => {
        const payload: LoginRequest = {email, password,};

        // @ts-ignore
        const { data } = await $api.post<LoginSuccessType>("login", payload);

        return data;
    };

    return { login };
};
