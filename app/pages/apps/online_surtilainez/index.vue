<script setup lang="ts">
const router = useRouter()

const secciones = [
  {
    titulo: 'Artículos',
    descripcion:
        'Administra los productos que se muestran en la página web.',
    icon:
        'mdi-package-variant-closed',
    ruta:
        '/apps/online_surtilainez/articulos'
  },
  {
    titulo: 'Categorías',
    descripcion:
        'Administra familias, subfamilias e imágenes del catálogo.',
    icon:
        'mdi-shape-outline',
    ruta:
        '/apps/online_surtilainez/categorias'
  },
  {
    titulo: 'Banners',
    descripcion:
        'Crea y administra los banners de la página principal.',
    icon:
        'mdi-image-multiple-outline',
    ruta:
        '/apps/online_surtilainez/banners'
  },
  {
    titulo: 'Publicaciones',
    descripcion:
        'Publica noticias, promociones y contenido informativo.',
    icon:
        'mdi-newspaper-variant-outline',
    ruta:
        '/apps/online_surtilainez/publicaciones'
  },
  {
    titulo: 'Top 20',
    descripcion:
        'Selecciona los 20 artículos destacados de la página web.',
    icon:
        'mdi-trophy-outline',
    ruta:
        '/apps/online_surtilainez/top20'
  }
]

const irA = (ruta: string)=>{
  router.push(ruta)
}
</script>

<template>
  <div class="pa-5">

    <div
        class="d-flex align-center justify-space-between mb-6"
    >
      <div>
        <div class="text-h5 font-weight-bold">
          Web Surtidora Laínez
        </div>

        <div
            class="text-body-2 text-medium-emphasis mt-1"
        >
          Administración del contenido de la página web
        </div>
      </div>

      <v-btn
          variant="outlined"
          prepend-icon="mdi-open-in-new"
          href="https://surtilainez.com"
          target="_blank"
      >
        Abrir sitio
      </v-btn>
    </div>

    <v-row>
      <v-col
          v-for="item in secciones"
          :key="item.titulo"
          cols="12"
          sm="6"
          lg="4"
          xl="3"
      >
        <v-card
            class="h-100"
            variant="outlined"
            rounded="lg"
            @click="irA(item.ruta)"
        >
          <v-card-text class="pa-5">

            <v-avatar
                size="48"
                color="primary"
                variant="tonal"
                class="mb-4"
            >
              <v-icon
                  :icon="item.icon"
                  size="25"
              />
            </v-avatar>

            <div
                class="text-subtitle-1 font-weight-bold"
            >
              {{ item.titulo }}
            </div>

            <div
                class="text-body-2 text-medium-emphasis mt-2"
                style="min-height: 42px"
            >
              {{ item.descripcion }}
            </div>

            <div
                class="d-flex align-center mt-5 text-primary"
            >
              <span
                  class="text-body-2 font-weight-medium"
              >
                Administrar
              </span>

              <v-icon
                  icon="mdi-arrow-right"
                  size="18"
                  class="ml-2"
              />
            </div>

          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

  </div>
</template>

<style scoped>
.v-card {
  cursor: pointer;
  transition:
      transform .15s ease,
      box-shadow .15s ease;
}

.v-card:hover {
  transform: translateY(-2px);

  box-shadow:
      0 6px 18px
      rgba(0, 0, 0, .07);
}

</style>
