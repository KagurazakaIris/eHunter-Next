<template>
<transition name="slow-opacity-fade">
    <section class="modal-manager" v-if="dialogs.length">
        <transition-group name="vertical-list" tag="div">
            <SimpleDialog
                v-for="(dialog, i) in dialogs"
                class="dialog"
                :style="getDialogStyle(i)"
                :key="dialog.title + i"
                :dialog="dialog"
                @close="removeDialog(dialog)"
            />
        </transition-group>
    </section>
</transition>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useModalStore } from '@/stores/modal'
import type { DialogBean } from '@/types'
import SimpleDialog from '@/components/ui/SimpleDialog.vue'

const modalStore = useModalStore()
const { dialogs } = storeToRefs(modalStore)

function getDialogStyle(i: number) {
  return { 'z-index': i + 100 }
}

function removeDialog(dialog: DialogBean) {
  modalStore.removeDialog(dialog)
}
</script>

<style lang="scss" scoped>
.modal-manager {
    .dialog {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
    }
}

.slow-opacity-fade-enter-active,
.slow-opacity-fade-leave-active {
    transition: all 0.3s ease;
}
.slow-opacity-fade-enter-from,
.slow-opacity-fade-leave-to {
    opacity: 0;
}

.vertical-list-enter-active,
.vertical-list-leave-active {
    transition: all 0.5s;
}
.vertical-list-enter-from,
.vertical-list-leave-to {
    opacity: 0;
    transform: translateY(10%);
}
</style>
