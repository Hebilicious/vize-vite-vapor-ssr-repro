<script setup lang="ts">
import { ref } from "vue";
const count = ref(0);
</script>

<template>
  <span>first</span>
  <button @click="count++">{{ count }}</button>
</template>
