export interface MenuOpcion {
    key: string
    title: string
    description?: string
    icon: string
    path?: string
    tabTitle?: string
    tabIcon?: string
    disabled?: boolean
    visible?: boolean
    newTab?: boolean
    newBrowserTab?: boolean
    focus?: boolean
    appKey?: string
}

export interface MenuModulo {
    key: string
    title: string
    description: string
    icon: string
    disabled?: boolean
    visible?: boolean
    options: MenuOpcion[]
}