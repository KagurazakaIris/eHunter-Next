// Reading modes
export const MODE_SCROLL = 0
export const MODE_BOOK = 1

// Page loading states
export const STATE_WAITING = 'STATE_WAITING'
export const STATE_LOADING = 'STATE_LOADING'
export const STATE_LOADED = 'STATE_LOADED'
export const STATE_ERROR = 'STATE_ERROR'

// Index updater sources
export const UPDATER_SCROLL_VIEW = 'SCROLL_VIEW'
export const UPDATER_SCROLL_VIEW_VOL = 'SCROLL_VIEW_VOL'
export const UPDATER_BOOK_VIEW = 'BOOK_VIEW'
export const UPDATER_THUMB_VIEW = 'THUMB_VIEW'
export const UPDATER_KEYBOARD = 'KEYBOARD'
export const UPDATER_READER_VIEW = 'READER_VIEW'
export const UPDATER_TOP_BAR = 'TOP_BAR'

// Book view page types
export const TYPE_NORMAL = 'TYPE_NORMAL'
export const TYPE_START = 'TYPE_START'
export const TYPE_END = 'TYPE_END'
export const ID_START = 'ID_START'
export const ID_END = 'ID_END'

// Languages
export const LANG_EN = 'en'
export const LANG_CN = 'cn'
export const LANG_JP = 'jp'

// Dialog types
export const DIALOG_INSTRUCTION = 'instruction'
export const DIALOG_BOOK_INSTRUCTION = 'bookInstruction'
export const DIALOG_VERSION = 'version'
export const DIALOG_RELOAD_ERROR = 'reloadError'

// Image modes
export const MODE_FAST = 'FAST'
export const MODE_ORIGIN = 'ORIGIN'
export const MODE_CHANGE_SOURCE = 'CHANGE_SOURCE'

// Settings keys (for storage)
export const SETTING_ALBUM_WIDTH = 'albumWidth'
export const SETTING_LOAD_NUM = 'loadNum'
export const SETTING_VOLUME_SIZE = 'volumeSize'
export const SETTING_READING_MODE = 'readingMode'
export const SETTING_BOOK_SCREEN_SIZE = 'bookScreenSize'
export const SETTING_BOOK_DIRECTION = 'bookDirection'
export const SETTING_SHOW_BOOK_SCREEN_ANIMATION = 'showBookScreenAnimation'
export const SETTING_SHOW_BOOK_PAGINATION = 'showBookPagination'
export const SETTING_REVERSE_FLIP = 'reverseFlip'
export const SETTING_AUTO_FLIP = 'autoFlip'
export const SETTING_AUTO_FLIP_FREQUENCY = 'autoFlipFrequency'
export const SETTING_SHOW_TOP_BAR = 'showTopBar'
export const SETTING_SHOW_MORE_SETTINGS = 'showMoreSettings'
export const SETTING_SHOW_THUMB_VIEW_IN_BOOK = 'showThumbViewInBook'
export const SETTING_SCROLLED_PAGE_MARGIN = 'scrolledPageMargin'
export const SETTING_LANG = 'lang'
export const SETTING_TOGGLE_EHUNTER = 'toggleEHunter'
export const SETTING_TOGGLE_THUMB_VIEW = 'toggleThumbView'
export const SETTING_FIRST_OPEN = 'firstOpen'
export const SETTING_FIRST_OPEN_BOOK_MODE = 'firstOpenBookMode'
export const SETTING_IS_NORMAL_MODE = 'isNormalMode'
export const SETTING_VERSION = 'version'
export const SETTING_UPDATE_TIME = 'updateTime'
export const SETTING_WHEEL_SENSITIVITY = 'wheelSensitivity'
export const SETTING_WHEEL_DIRECTION = 'wheelDirection'
export const SETTING_ODD_EVEN = 'oddEven'

// Error codes
export const ERROR_NO_ORIGIN = 'ERROR_NO_ORIGIN'

// Setting UI types
export const UI_SELECT = 'SELECT'
export const UI_SLIDER_SELECT = 'SLIDER_SELECT'
export const UI_SWITCH = 'SWITCH'
