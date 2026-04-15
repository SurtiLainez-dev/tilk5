export type LoginUser = {
    id: number
    alias: string
    email: string
}

declare global {
    interface Window {
        tilkDB?: {
            users: {
                list: () => Promise<LoginUser[]>
                add: (payload: { email: string }) => Promise<LoginUser>
                remove: (id: number) => Promise<boolean>
            }
            logins?: any
        }
    }
}

function api() {
    if (!window?.tilkDB) throw new Error('ELECTRON_API_NOT_AVAILABLE')
    return window.tilkDB
}

export const usersDbService = {
    async list(): Promise<LoginUser[]> {
        return await api().users.list()
    },
    async add(email: string): Promise<LoginUser> {
        return await api().users.add({ email })
    },
    async remove(id: number): Promise<boolean> {
        return await api().users.remove(id)
    },
}
