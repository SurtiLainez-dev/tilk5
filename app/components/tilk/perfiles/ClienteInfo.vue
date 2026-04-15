<template>
  <div>
    <!-- WARNING MIGRACION -->
    <v-alert
        v-if="showMigracionWarning"
        type="warning"
        variant="tonal"
        rounded="lg"
        class="mb-4"
        icon="mdi-database-alert-outline"
    >
      <div class="d-flex align-start justify-space-between ga-3 flex-wrap">
        <div style="min-width: 260px">
          <div class="text-subtitle-2 font-weight-bold">Información no migrada</div>
          <div class="text-body-2">
            Actualmente la información de este cliente no se ha migrado al nuevo sistema.
            Por favor presiona el botón <b>Migrar</b> para migrar la información de este cliente.
          </div>
        </div>

        <div class="d-flex ga-2">
          <v-btn
              color="warning"
              variant="flat"
              rounded="lg"
              prepend-icon="mdi-database-import-outline"
              @click="startMigrateClienteInfo"
          >
            Migrar
          </v-btn>
        </div>
      </div>
    </v-alert>

    <!-- CARD PRINCIPAL -->
    <v-card v-else class="cliente-info-card" rounded="lg" elevation="1">
      <!-- HEADER -->
      <v-card-title class="d-flex align-center justify-space-between py-4">
        <div class="text-subtitle-1 font-weight-bold">
          {{ vista === 1 ? "Datos del Perfil" : "Editando Perfil" }}
        </div>

        <div class="d-flex ga-2">
          <v-btn
              v-if="vista === 1"
              color="primary"
              variant="flat"
              rounded="lg"
              class="text-none"
              prepend-icon="mdi-pencil"
              @click="vista = 2"
          >
            Editar
          </v-btn>

          <v-btn
              v-else
              color="orange"
              variant="flat"
              rounded="lg"
              class="text-none text-white"
              prepend-icon="mdi-close"
              @click="vista = 1"
          >
            Cancelar
          </v-btn>
        </div>
      </v-card-title>

      <v-divider />

      <!-- ===========================
           VISTA 1: PERFIL (NUEVO UI)
           =========================== -->
      <v-card-text v-if="vista === 1" class="pt-6">
        <!-- Resumen superior (vistoso) -->
        <v-card
            variant="tonal"
            color="primary"
            rounded="xl"
            class="pa-4 mb-5 summary-card"
        >
          <div class="d-flex align-start flex-wrap ga-4">
            <div class="summary-avatar">
              <v-avatar size="54" color="primary" variant="flat">
                <span class="text-h6 font-weight-bold text-white">
                  {{ initials(cliente?.nombres, cliente?.apellidos) }}
                </span>
              </v-avatar>
            </div>

            <div class="flex-1" style="min-width: 260px;">
              <div class="text-subtitle-1 font-weight-black">
                {{ fullName }}
              </div>

              <div class="d-flex flex-wrap align-center ga-3 mt-1">
                <v-chip size="small" label variant="flat" color="white" class="chip-soft">
                  <v-icon start size="16">mdi-card-account-details-outline</v-icon>
                  {{ cliente?.identidad ?? "—" }}
                </v-chip>

                <v-chip size="small" label variant="flat" color="white" class="chip-soft">
                  <v-icon start size="16">mdi-file-document-outline</v-icon>
                  RTN: {{ cliente?.rtn ?? "—" }}
                </v-chip>

                <v-chip size="small" label variant="flat" color="white" class="chip-soft">
                  <v-icon start size="16">mdi-email-outline</v-icon>
                  {{ cliente?.email ?? "—" }}
                </v-chip>
              </div>
            </div>

            <div class="d-flex flex-wrap ga-2 justify-end" style="min-width: 220px;">
              <v-chip
                  v-if="cliente"
                  size="small"
                  label
                  :color="cliente?.migrado ? 'success' : 'grey'"
                  variant="tonal"
                  class="font-weight-bold"
              >
                <v-icon start size="16">
                  {{ cliente?.migrado ? "mdi-check-circle" : "mdi-clock-outline" }}
                </v-icon>
                {{ cliente?.migrado ? "Migrado" : "Pendiente" }}
              </v-chip>

              <v-chip size="small" label color="primary" variant="outlined" class="font-weight-bold">
                <v-icon start size="16">mdi-account</v-icon>
                {{ sexoLabel(cliente?.sexo) }}
              </v-chip>

              <v-chip size="small" label color="primary" variant="outlined" class="font-weight-bold">
                <v-icon start size="16">mdi-flag</v-icon>
                {{ cliente?.nacionalidad ?? "—" }}
              </v-chip>

              <v-chip size="small" label color="primary" variant="outlined" class="font-weight-bold">
                <v-icon start size="16">mdi-calendar</v-icon>
                {{ cliente?.fecha_nacimiento ? formatDia(cliente.fecha_nacimiento) : '—' }}
              </v-chip>
            </div>
          </div>
        </v-card>

        <!-- Grid de secciones -->
        <v-row dense>

          <!-- Contacto -->
          <v-col cols="12" md="6" lg="6">
            <v-card variant="outlined" rounded="xl" class="section-card">
              <v-card-title class="d-flex align-center ga-2">
                <v-icon color="primary">mdi-at</v-icon>
                <span class="text-subtitle-2 font-weight-black">Contacto</span>
              </v-card-title>
              <v-divider />
              <v-card-text class="pt-4">
                <KeyVal label="Email" :value="cliente?.email ?? '—'" />
                <KeyVal label="Nacionalidad" :value="cliente?.nacionalidad ?? '—'" />
                <KeyVal label="Sexo" :value="sexoLabel(cliente?.sexo)" />
                <KeyVal label="Estado Civil" :value="cliente?.estado_civil ? cliente.estado_civil : '—'" />
              </v-card-text>
            </v-card>
          </v-col>

          <!-- Laboral -->
          <v-col cols="12" md="6" lg="6">
            <v-card variant="outlined" rounded="xl" class="section-card">
              <v-card-title class="d-flex align-center ga-2">
                <v-icon color="primary">mdi-briefcase-outline</v-icon>
                <span class="text-subtitle-2 font-weight-black">Laboral</span>
              </v-card-title>
              <v-divider />
              <v-card-text class="pt-4">
                <KeyVal label="¿Trabaja?" :value="cliente?.is_trabaja === 1 ? 'Sí' : 'No'" />
                <KeyVal label="Salario" :value="cliente?.salario ? fmtMoney(cliente.salario) : 'L 0.00'" />
                <KeyVal label="Lugar de Trabajo" :value="cliente?.empresa_trabaja ?? '—'" />
                <KeyVal label="Tipo de Ingreso" :value="cliente?.tipo_ingresos ?? '—'" />
                <KeyVal label="Frecuencia de Ingreso" :value="cliente?.frecuencia_ingreso ?? '—'" />
                <KeyVal label="¿Contrato Laboral?" :value="cliente?.contrato_laboral === 1 ? 'Sí' : 'No'" />
                <KeyVal label="Tiempo Laborando" :value="cliente?.tiempo_laborando ?? '—'" />
              </v-card-text>
            </v-card>
          </v-col>

          <!-- Hogar -->
          <v-col cols="12" md="6" lg="6">
            <v-card variant="outlined" rounded="xl" class="section-card">
              <v-card-title class="d-flex align-center ga-2">
                <v-icon color="primary">mdi-home-outline</v-icon>
                <span class="text-subtitle-2 font-weight-black">Hogar</span>
              </v-card-title>
              <v-divider />
              <v-card-text class="pt-4">
                <KeyVal label="¿Casa Propia?" :value="cliente?.is_casa === 1 ? 'Sí' : 'No'" />
                <KeyVal label="Tipo de Vivienda" :value="cliente?.tipo_vivienda ?? '—'" />
                <KeyVal label="Tiempo en la Vivienda" :value="cliente?.tiempo_domicilio ?? '—'" />

                <KeyVal label="Nombre del Cónyuge" :value="cliente?.nombre_conyugue ?? '—'" />
                <KeyVal label="Cant. Hijos" :value="toNum(cliente?.cant_hijos)" />
                <KeyVal label="Cant. Dependientes" :value="toNum(cliente?.cant_dependientes)" />
              </v-card-text>
            </v-card>
          </v-col>

          <!-- Finanzas -->
          <v-col cols="12" md="6" lg="6">
            <v-card variant="outlined" rounded="xl" class="section-card">
              <v-card-title class="d-flex align-center ga-2">
                <v-icon color="primary">mdi-cash-multiple</v-icon>
                <span class="text-subtitle-2 font-weight-black">Ingresos & Capacidad</span>
              </v-card-title>
              <v-divider />
              <v-card-text class="pt-4">
                <KeyVal label="Otros Ingresos" :value="cliente?.otros_ingresos ?? '—'" />
                <KeyVal label="Total de Otros Ingresos" :value="cliente?.total_otros_ingresos ? fmtMoney(cliente.total_otros_ingresos) : 'L 0.00'" />
                <KeyVal label="Capacidad de Pago" :value="cliente?.cuanto_puede_pagar ? fmtMoney(cliente.cuanto_puede_pagar) : 'L 0.00'" />

                <div class="mt-4">
                  <v-alert
                      variant="tonal"
                      type="info"
                      rounded="lg"
                      density="compact"
                      icon="mdi-lightbulb-outline"
                  >
                    Estos datos ayudan a evaluar el perfil crediticio y validar información del cliente.
                  </v-alert>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>

      <v-card-text v-else class="d-flex align-center justify-center">
        <v-card class="" flat title width="85%">
          <v-form ref="formRef">
            <v-row dense>
              <v-col cols="12"  md="4">
                <v-text-field
                    v-model="formEditPerfil.nombres"
                    label="Nombres"
                    variant="outlined"
                    density="compact"
                    required
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('nombres')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- APELLIDOS -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.apellidos"
                    label="Apellidos"
                    variant="outlined"
                    density="compact"
                    required
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        @click="editfield('apellidos')"
                        size="small"
                        variant="text"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.identidad"
                    label="Identidad"
                    variant="outlined"
                    density="compact"
                    disabled
                />
              </v-col>

              <!-- EMAIL -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.email"
                    label="Correo electrónico"
                    type="email"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        color="green"
                        @click="editfield('email')"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- RTN -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.rtn"
                    label="RTN"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        @click="editfield('rtn')"
                        variant="text"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- FECHA NACIMIENTO -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.fecha_nacimiento"
                    label="Fecha de nacimiento"
                    type="date"
                    variant="outlined"
                    density="compact"
                    clearable
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('fecha_nacimiento')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- SEXO -->
              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.sexo"
                    label="Sexo"
                    variant="outlined"
                    density="compact"
                    :items="[
              { title: 'Masculino', value: 1 },
              { title: 'Femenino', value: 2 },
              { title: 'Empresa', value: 3 },
            ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('sexo')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <!-- NACIONALIDAD -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.nacionalidad"
                    label="Nacionalidad"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('nacionalidad')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- SALARIO -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.salario"
                    label="Salario"
                    type="number"
                    variant="outlined"
                    density="compact"
                    prefix="L"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        @click="editfield('salario')"
                        variant="text"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- EMPRESA TRABAJA -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.empresa_trabaja"
                    label="Empresa donde trabaja"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('empresa_trabaja')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- TRABAJA (BOOL / 0-1) -->
              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.is_trabaja"
                    label="Trabaja"
                    variant="outlined"
                    density="compact"
                    :items="[
              { title: 'Sí', value: 1 },
              { title: 'No', value: 0 },
            ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        @click="editfield('is_trabaja')"
                        variant="text"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <!-- CASA (BOOL / 0-1) -->
              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.is_casa"
                    label="Tiene casa"
                    variant="outlined"
                    density="compact"
                    :items="[
              { title: 'Sí', value: 1 },
              { title: 'No', value: 0 },
            ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        @click="editfield('is_casa')"
                        variant="text"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <!-- ESTADO CIVIL -->
              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.estado_civil"
                    label="Estado civil"
                    variant="outlined"
                    density="compact"
                    clearable
                    :items="[
              { title: 'Solter@', value: 'SOLTER@' },
              { title: 'Casad@', value: 'CASAD@' },
              { title: 'Unión libre', value: 'UNION LIBRE' },
              { title: 'Viudo', value: 'VIUD@' },
            ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        color="green"
                        @click="editfield('estado_civil')"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <!-- TIPO INGRESOS -->
              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.tipo_ingresos"
                    label="Tipo de ingresos"
                    variant="outlined"
                    density="compact"
                    clearable
                    :items="[
              { title: 'Asalariado', value: 'ASALARIADO' },
              { title: 'Negocio propio', value: 'NEGOCIO PROPIO' },
              { title: 'Informal', value: 'INFORMAL' },
              { title: 'Remesas', value: 'REMESAS' },
              { title: 'Alquileres', value: 'ALQUILERES' },
            ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        @click="editfield('tipo_ingresos')"
                        variant="text"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <!-- FRECUENCIA INGRESO -->
              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.frecuencia_ingreso"
                    label="Frecuencia de ingreso"
                    variant="outlined"
                    density="compact"
                    clearable
                    :items="[
              { title: 'Diario', value: 'DIARIO' },
              { title: 'Semanal', value: 'SEMANAL' },
              { title: 'Quincenal', value: 'QUINCENAL' },
              { title: 'Mensual', value: 'MENSUAL' },
            ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        @click="editfield('frecuencia_ingreso')"
                        variant="text"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <!-- CUANTO PUEDE PAGAR -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.cuanto_puede_pagar"
                    label="Cuánto puede pagar"
                    type="number"
                    variant="outlined"
                    density="compact"
                    prefix="L"
                    clearable
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('cuanto_puede_pagar')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- NOMBRE CONYUGUE -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.nombre_conyugue"
                    label="Nombre del cónyuge"
                    variant="outlined"
                    density="compact"
                    clearable
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('nombre_conyugue')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- CANT HIJOS -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.cant_hijos"
                    label="Cantidad de hijos"
                    type="number"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        color="green"
                        @click="editfield('cant_hijos')"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- CANT DEPENDIENTES -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.cant_dependientes"
                    label="Cantidad de dependientes"
                    type="number"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('cant_dependientes')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- TIPO VIVIENDA -->
              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.tipo_vivienda"
                    label="Tipo de vivienda"
                    variant="outlined"
                    density="compact"
                    clearable
                    :items="[
              { title: 'Casa propia', value: 'CASA PROPIA' },
              { title: 'Casa familiar', value: 'CASA FAMILIAR' },
              { title: 'Condominio de apartamentos', value: 'CONDOMINIO DE APARTAMENTOS' },
              { title: 'Apartamentos', value: 'APARTAMENTOS' },
              { title: 'Guardería', value: 'GUARDERIA' },
              { title: 'Cuarto compartido', value: 'CUARTO COMPARTIDO' },
            ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('tipo_vivienda')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <!-- TIEMPO DOMICILIO -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.tiempo_domicilio"
                    label="Tiempo de domicilio"
                    variant="outlined"
                    density="compact"
                    placeholder="Ej: 2 años, 6 meses"
                    clearable
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('tiempo_domicilio')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="12">
                <v-textarea
                    v-model="formEditPerfil.otros_ingresos"
                    label="Otros ingresos (detalle)"
                    variant="outlined"
                    density="compact"
                    rows="2"
                    auto-grow
                    clearable
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('otros_ingresos')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-textarea>
              </v-col>

              <!-- TOTAL OTROS INGRESOS -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.total_otros_ingresos"
                    label="Total de otros ingresos"
                    type="number"
                    variant="outlined"
                    density="compact"
                    prefix="L"
                    clearable
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        @click="editfield('total_otros_ingresos')"
                        variant="text"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- CONTRATO LABORAL (BOOL / 0-1) -->
              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.contrato_laboral"
                    label="Contrato laboral"
                    variant="outlined"
                    density="compact"
                    :items="[
              { title: 'Sí', value: 1 },
              { title: 'No', value: 0 },
            ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('contrato_laboral')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <!-- TIEMPO LABORANDO -->
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.tiempo_laborando"
                    label="Tiempo laborando"
                    variant="outlined"
                    density="compact"
                    placeholder="Ej: 1 año, 3 meses"
                    clearable
                >
                  <template #append-inner>
                    <v-btn
                        icon
                        size="small"
                        variant="text"
                        @click="editfield('tiempo_laborando')"
                        color="green"
                    >
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

            </v-row>
          </v-form>
        </v-card>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, onMounted, ref } from "vue";
import { ClienteType } from "@/types/api/cliente/ClienteType";
import { usePerfil } from "@/composables/ventas/perfiles/usePerfil";
import { useTabsStore } from "@/store/tabs.store";
import { formatDia, fmtMoney } from "@/helpers/formatters";

const props = defineProps<{
  cliente: ClienteType | null;
}>();

const tabs = useTabsStore();
const vista = ref(1);
const formOk = ref(true);

const { formEditPerfil, saveMigrateInfoCliente, formatFormEditPerfil, onEditfieldPerfil } = usePerfil();
const form = formEditPerfil;

const fullName = computed(() => {
  const n = props.cliente?.nombres ?? "";
  const a = props.cliente?.apellidos ?? "";
  const x = `${n} ${a}`.trim();
  return x.length ? x : "—";
});

const showMigracionWarning = computed(() => {
  const detallesOk = !!props.cliente?.detalles && String(props.cliente.detalles).trim().length > 0;
  const migradoExiste = props.cliente?.migrado !== undefined && props.cliente?.migrado !== null;
  const noMigrado = props.cliente?.migrado === 0 || props.cliente?.migrado === false;
  return detallesOk && migradoExiste && noMigrado;
});

const startMigrateClienteInfo = async () => {
  if (!props.cliente?.id) return;
  const tabId = tabs.activeId;
  await saveMigrateInfoCliente(props.cliente.id, tabId);
};

const editfield = async (field: string) => {
  if (!props.cliente?.id) return;
  const value = (form.value as any)[field];
  const tabId = tabs.activeId;

  await onEditfieldPerfil({ cliente_id: props.cliente.id, field, value}, tabId);
};

function sexoLabel(sexo: any) {
  return sexo === 1 ? "Masculino" : sexo === 2 ? "Femenino" : sexo === 3 ? "Empresa" : "—";
}

function toNum(v: any) {
  const n = Number(v);
  return Number.isFinite(n) ? String(n) : "0";
}

function initials(n?: string | null, a?: string | null) {
  const x = (n ?? "").trim();
  const y = (a ?? "").trim();
  const i1 = x ? x[0].toUpperCase() : "";
  const i2 = y ? y[0].toUpperCase() : "";
  return (i1 + i2) || "—";
}

onMounted(() => {
  formatFormEditPerfil(props.cliente);
});

/**
 * Mini-componente local Key/Value
 */
const KeyVal = defineComponent({
  name: "KeyVal",
  props: {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  setup(p) {
    return () =>
        h("div", { class: "kv" }, [
          h("div", { class: "kv-label" }, p.label),
          h("div", { class: "kv-value" }, p.value),
        ]);
  },
});
</script>

<style scoped>
/* Layout */
.summary-card{
  border: 1px solid rgba(255,255,255,.35);
}

.chip-soft{
  color:#0f172a;
}

/* Secciones */
.section-card{
  transition: transform .12s ease, box-shadow .12s ease;
}
.section-card:hover{
  transform: translateY(-1px);
  box-shadow: 0 10px 22px rgba(15, 23, 42, .08);
}

/* KeyVal */
.kv{
  display:flex;
  justify-content:space-between;
  gap:12px;
  padding:10px 0;
  border-bottom: 1px dashed rgba(0,0,0,.10);
}
.kv:last-child{
  border-bottom:none;
}
.kv-label{
  font-size:.85rem;
  font-weight:800;
  color: rgba(15, 23, 42, .62);
}
.kv-value{
  font-size:.85rem;
  font-weight:700;
  color: rgba(15, 23, 42, .92);
  text-align:right;
  max-width: 60%;
  word-break: break-word;
}
.addr-wrap{ display:flex; flex-direction:column; gap:12px; }
</style>

