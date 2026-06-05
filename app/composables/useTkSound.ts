// @ts-ignore
import { Howl } from 'howler'

let sounds: Record<string, Howl> | null = null

export const useTkSound = () => {
    const initSounds = () => {
        if (sounds) return sounds

        sounds = {
            notification: new Howl({
                src: ['/sounds/notificacion.wav'],
                volume: 0.7,
                html5: true,
            }),

            task: new Howl({
                src: ['/sounds/task.mp3'],
                volume: 0.7,
            }),

            reminder: new Howl({
                src: ['/sounds/reminder.mp3'],
                volume: 0.8,
            }),

            mention: new Howl({
                src: ['/sounds/mention.mp3'],
                volume: 0.8,
            }),
        }

        return sounds
    }

    const playSound = (type: string = 'notification') => {
        const list = initSounds()

        const sound = list[type] || list.notification

        // @ts-ignore
        sound.stop()
        // @ts-ignore
        sound.play()
    }

    return {
        playSound,
    }
}
