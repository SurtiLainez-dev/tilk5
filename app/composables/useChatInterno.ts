export function useChatInterno() {
  const abierto = useState('chat-interno-abierto', () => false)
  const disponible = useState('chat-interno-disponible', () => false)

  onMounted(() => {
    disponible.value = ['localhost', '127.0.0.1', '[::1]', 'app.tilk.cloud'].includes(window.location.hostname)
  })

  return { abierto, disponible }
}
