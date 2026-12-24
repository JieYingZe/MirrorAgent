/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 肖像卡二维码指向的地址；不给就用当前页面的地址，见 utils/share/shareLink.ts。 */
  readonly VITE_SHARE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
