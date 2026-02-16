import { useModalStore } from '@/stores/modal'
import { useI18nStore } from '@/stores/i18n'
import * as SettingService from '@/services/SettingService'
import { TextReq } from '@/services/request/TextReq'
import type { AppConfig, DialogBean, DialogOperation } from '@/types'
import { log, error as logError } from '@/utils/Logger'
import instruction from '@/assets/values/instruction'
import type { LangKey } from '@/assets/values/strings'

function replaceKey(template: string, replacements: Record<string, string>): string {
  let result = template
  for (const key in replacements) {
    result = result.replace(new RegExp(`\\$\\$${key}\\$\\$`, 'g'), replacements[key])
  }
  return result
}

export function showInstruction(config: AppConfig) {
  const modalStore = useModalStore()
  const i18nStore = useI18nStore()
  const s = i18nStore.string
  const lang = (i18nStore.currentLang as LangKey) || 'en'

  const instructionText = instruction[lang] || instruction.en
  const text = replaceKey(instructionText, {
    HOME_PAGE: config.homePage,
    VERSION: config.version,
  })

  const dialog: DialogBean = {
    title: s.instructionsAndAbouts,
    text,
    operations: [
      { label: s.confirm, onClick: () => modalStore.removeDialog(dialog) },
    ],
  }
  modalStore.addDialog(dialog)
}

export function showBookInstruction() {
  const modalStore = useModalStore()
  const i18nStore = useI18nStore()
  const s = i18nStore.string

  const bookInstructionText =
    'Click the left/right side of the page to turn pages. ' +
    'Use keyboard A/D/Left/Right/Space keys. ' +
    'Mouse wheel also works for page turning.'

  const dialog: DialogBean = {
    title: s.instructions || 'Instructions',
    text: bookInstructionText,
    operations: [
      { label: s.confirm || 'OK', onClick: () => modalStore.removeDialog(dialog) },
    ],
  }
  modalStore.addDialog(dialog)
}

export async function checkUpdate(config: AppConfig) {
  const lastShowDialogTime = await SettingService.getUpdateTime()

  try {
    const requests = config.updateServer.map((url) =>
      new TextReq(url, true, false).setCredentials('omit').request()
    )
    const data = await Promise.race(requests)
    const message = JSON.parse(data)

    const i18nStore = useI18nStore()
    const lang = i18nStore.currentLang
    const localized = message[lang] || message.en

    if (!localized) return

    const isNewVersion = localized.version !== config.version
    const now = Date.now()
    const isOverDuration = (now - lastShowDialogTime) > (localized.duration || 0)

    if (isNewVersion && isOverDuration) {
      SettingService.setUpdateTime(now)
      showUpdateInfo(localized)
    }
  } catch (e) {
    logError('InfoService checkUpdate:', e)
  }
}

function showUpdateInfo(message: any) {
  const modalStore = useModalStore()
  const i18nStore = useI18nStore()
  const s = i18nStore.string

  const operations: DialogOperation[] = []

  operations.push({
    label: s.later,
    onClick: () => modalStore.removeDialog(dialog),
  })

  if (message.operations) {
    message.operations.forEach((op: any) => {
      operations.push({
        label: op.name,
        onClick: () => {
          window.open(op.url, '_blank')
          modalStore.removeDialog(dialog)
        },
      })
    })
  }

  const dialog: DialogBean = {
    title: message.title,
    text: message.text,
    operations,
  }
  modalStore.addDialog(dialog)
}

export function showReloadError(text: string) {
  const modalStore = useModalStore()
  const i18nStore = useI18nStore()
  const s = i18nStore.string

  const dialog: DialogBean = {
    title: s.loadingFailed,
    text,
    operations: [
      {
        label: s.reload,
        onClick: () => window.location.reload(),
      },
    ],
  }
  modalStore.addDialog(dialog)
}

export async function checkNewVersion(config: AppConfig) {
  const modalStore = useModalStore()
  const i18nStore = useI18nStore()
  const s = i18nStore.string

  const storedVersion = await SettingService.getVersion()
  if (storedVersion !== config.version) {
    const dialog: DialogBean = {
      title: `${s.versionUpdate || 'Version Update'} v${config.version}`,
      text: `Updated to version ${config.version}`,
      operations: [
        {
          label: s.confirm,
          onClick: () => {
            SettingService.setVersion(config.version)
            modalStore.removeDialog(dialog)
          },
        },
      ],
    }
    modalStore.addDialog(dialog)
  }
}
