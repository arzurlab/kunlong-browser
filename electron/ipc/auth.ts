import type { IpcMain } from 'electron'
import { Schemas, secureHandle } from '../security'
import { installedChrome, openGmailInChrome, openGoogleAuthorizationInChrome } from '../auth/gmailBrowser'
import { getGoogleAuthStatus, signInWithGoogle, signOutGoogle } from '../auth/googleOAuth'

export function register(ipcMain: IpcMain): void {
  secureHandle(ipcMain, 'auth:hasChrome', null, () => Boolean(installedChrome()))
  secureHandle(ipcMain, 'auth:openGmailInChrome', null, () => openGmailInChrome())
  secureHandle(ipcMain, 'auth:openGoogleAuthorizationInChrome', Schemas.navigationOpenExternal,
    (_, url: string) => openGoogleAuthorizationInChrome(url))
  secureHandle(ipcMain, 'auth:googleStatus', null, () => {
    return getGoogleAuthStatus()
  })

  secureHandle(ipcMain, 'auth:googleSignIn', null, async () => {
    return signInWithGoogle()
  })

  secureHandle(ipcMain, 'auth:googleSignOut', null, () => {
    return signOutGoogle()
  })
}
