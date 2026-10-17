
<template v-else-if="expediente">
  <!-- 1. DOCUMENTOS Y ARCHIVOS -->
  <v-card rounded="xl" variant="outlined" class="mb-4">
    <v-card-title class="seccion-titulo">
      <v-icon
          icon="mdi-file-document-multiple-outline"
          color="primary"
          class="mr-2"
      />
      Documentos y archivos autorizados
    </v-card-title>

    <v-card-text>
      <v-alert
          type="info"
          variant="tonal"
          density="compact"
          class="mb-4"
      >
        Solamente se muestran los documentos, fotografías y videos
        autorizados para compartir con el proveedor.
      </v-alert>

      <div
          v-if="!documentos.length"
          class="text-center py-8 text-medium-emphasis"
      >
        <v-icon
            icon="mdi-folder-open-outline"
            size="42"
            class="mb-2"
        />
        <div>No hay documentos públicos disponibles.</div>
      </div>

      <v-list v-else lines="two" class="lista-documentos">
        <template
            v-for="(documento, index) in documentos"
            :key="documento.id ?? index"
        >
          <v-list-item>
            <template #prepend>
              <v-avatar
                  color="primary"
                  variant="tonal"
                  rounded="lg"
              >
                <v-icon :icon="iconoDocumento(documento)" />
              </v-avatar>
            </template>

            <v-list-item-title class="font-weight-medium">
              {{ nombreDocumento(documento) }}
            </v-list-item-title>

            <v-list-item-subtitle>
              {{ descripcionDocumento(documento) }}
            </v-list-item-subtitle>

            <template #append>
              <v-btn
                  color="primary"
                  variant="tonal"
                  size="small"
                  prepend-icon="mdi-open-in-new"
                  :loading="abriendoDocumento === String(documento.id)"
                  @click="abrirDocumento(documento)"
              >
                Ver
              </v-btn>
            </template>
          </v-list-item>

          <v-divider
              v-if="index < documentos.length - 1"
          />
        </template>
      </v-list>
    </v-card-text>
  </v-card>

  <!-- 2. PROVEEDOR Y CLIENTE EN LA MISMA FILA -->
  <v-row class="mb-0">
    <v-col cols="12" md="6">
      <v-card
          rounded="xl"
          variant="outlined"
          height="100%"
      >
        <v-card-title class="seccion-titulo">
          <v-icon
              icon="mdi-domain"
              color="primary"
              class="mr-2"
          />
          Proveedor autorizado
        </v-card-title>

        <v-card-text>
          <div class="dato-etiqueta">
            Nombre del proveedor
          </div>

          <div class="dato-valor">
            {{ nombreProveedor }}
          </div>

          <div
              v-if="fechaVencimiento"
              class="mt-3 text-medium-emphasis"
          >
            <v-icon
                icon="mdi-calendar-clock"
                size="17"
                class="mr-1"
            />
            Acceso válido hasta:
            {{ formatearFecha(fechaVencimiento) }}
          </div>
        </v-card-text>
      </v-card>
    </v-col>

    <v-col cols="12" md="6">
      <v-card
          rounded="xl"
          variant="outlined"
          height="100%"
      >
        <v-card-title class="seccion-titulo">
          <v-icon
              icon="mdi-account-outline"
              color="primary"
              class="mr-2"
          />
          Cliente
        </v-card-title>

        <v-card-text>
          <div class="dato-etiqueta">
            Nombre del cliente
          </div>

          <div class="dato-valor">
            {{ nombreCliente }}
          </div>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>

  <!-- 3. INFORMACIÓN DEL ARTÍCULO -->
  <v-card
      rounded="xl"
      variant="outlined"
      class="mt-4"
  >
    <v-card-title class="seccion-titulo">
      <v-icon
          icon="mdi-package-variant-closed"
          color="primary"
          class="mr-2"
      />
      Información del artículo
    </v-card-title>

    <v-card-text>
      <v-row>
        <v-col cols="12" md="6">
          <div class="dato-etiqueta">
            Artículo
          </div>

          <div class="dato-valor">
            {{
              valor(
                  expediente.articulo?.nombre ??
                  expediente.articulo?.nombre_articulo
              )
            }}
          </div>
        </v-col>

        <v-col cols="12" md="6">
          <div class="dato-etiqueta">
            Serie del fabricante
          </div>

          <div class="dato-valor">
            {{
              valor(
                  expediente.articulo?.serie_fabricante
              )
            }}
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>

  <!-- 4. COMENTARIO DEL CLIENTE -->
  <v-card
      rounded="xl"
      variant="outlined"
      class="mt-4"
  >
    <v-card-title class="seccion-titulo">
      <v-icon
          icon="mdi-comment-text-outline"
          color="primary"
          class="mr-2"
      />
      Comentario del cliente
    </v-card-title>

    <v-card-text>
      <div class="comentario-cliente">
        {{
          valor(
              expediente.garantia?.comentario_cliente
          )
        }}
      </div>
    </v-card-text>
  </v-card>
</template>
