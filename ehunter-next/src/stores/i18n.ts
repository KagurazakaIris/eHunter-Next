import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as tags from '@/types/tags'
import stringsTable, { type LangKey } from '@/assets/values/strings'

// Build per-language flat string objects
function buildLangStrings(lang: LangKey): Record<string, string> {
  const result: Record<string, string> = {}
  for (const key in stringsTable) {
    result[key] = stringsTable[key][lang] || stringsTable[key].en || key
  }
  return result
}

const langStrings = {
  en: buildLangStrings('en'),
  cn: buildLangStrings('cn'),
  jp: buildLangStrings('jp'),
}

export const useI18nStore = defineStore('i18n', () => {
  const currentLang = ref<string>(tags.LANG_EN)
  const string = ref<Record<string, string>>(langStrings.en)

  function setLang(langCode: string) {
    currentLang.value = langCode
    switch (langCode) {
      case tags.LANG_CN:
        string.value = langStrings.cn
        break
      case tags.LANG_EN:
        string.value = langStrings.en
        break
      case tags.LANG_JP:
        string.value = langStrings.jp
        break
    }
  }

  return {
    currentLang,
    string,
    setLang,
  }
})
