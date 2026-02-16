import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DialogBean } from '@/types'

export const useModalStore = defineStore('modal', () => {
  const dialogs = ref<DialogBean[]>([])

  function addDialog(dialog: DialogBean) {
    dialogs.value.push(dialog)
  }

  function removeDialog(dialog: DialogBean) {
    const index = dialogs.value.indexOf(dialog)
    if (index !== -1) {
      dialogs.value.splice(index, 1)
    }
  }

  return {
    dialogs,
    addDialog,
    removeDialog,
  }
})
