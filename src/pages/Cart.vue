<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ui } from '../store'
const router = useRouter()
onMounted(() => { ui.cartOpen = true; router.replace('/') })
</script>
<template><div></div></template>
