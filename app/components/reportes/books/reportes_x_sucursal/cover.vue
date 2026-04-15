<template>
  <div class="page cover">

    <div class="cover-top">
      <img
          src="/lainez-logo.png"
          alt="Lainez Logo"
          class="cover-logo"
      />
    </div>

    <div class="cover-bar"></div>
    <br>
    <br>
    <br>
    <br>
    <div class="cover-content">
      <h1>Reporte General de Ventas por Sucursales</h1>
      <p>#{{ title }}</p>
      <small style="color: #6b7280">Fecha creado: {{ today }}</small>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <br>
      <p style="font-size: 10px; color: #6b7280">Este es un reporte oficial de Surtidora Lainez generado por Tilk. La divulgalción, distribución, copia, tenencia en
      direcciones del correo diferentes a @grupolainez.com y @tilk.cloud va en contra de las politicas de la empresa y puede ser considerada una falta muy grave.
      Para distribución de este documento se ocupa una aprobación por correo eléctronico del gerente general de Surtidora Lainez.</p>

      <p style="font-size: 10px; color: #6b7280">Este documento contiene información financiera de la empresa y tiene que ser tratado con mucho cuidado y seriedad.</p>
      <p style="font-size: 10px; color: #6b7280">Versión del documento: 1.0 2026/01/27</p>
      <p style="font-size: 10px; color: #6b7280">Si hay errores en esta versión notificar a tilk@grupolainez.com sobre el error, por favor adjuntar captura de pantalla
      y resaltar el error.</p>
    </div>
  </div>
</template>


<script setup lang="ts">
defineProps<{
  title?: string
}>();

const today = new Date().toISOString().slice(0, 10);
</script>

<style scoped>
/* Página tamaño carta */
@page {
  size: Letter;
  margin: 0;
}

.page{
  width: 8.5in;
  min-height: 11in;
  height: auto;
  background: #fff;

  page-break-after: always;
  break-after: page;
}


/* Barra lateral */
.cover-bar {
  position: absolute;
  top: 0px;
  left: 0;
  width:100px;
  height: calc(100% - 20px);
  background: #4A647A; /* gris azulado */
}

/* Contenido */
.cover-content {
  padding: 20px 80px 40px 120px;
}

.cover-content h1 {
  font-size: 28px;
  margin-bottom: 8px;
}

.cover-content p {
  font-size: 16px;
  color: #555;
}
.cover-top {
  width: 100%;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 40px;
  box-sizing: border-box;
}

/* Logo */
.cover-logo {
  height: 90px;        /* grande pero elegante */
  object-fit: contain;
}
</style>
