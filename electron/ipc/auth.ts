import type { IpcMain } from 'electron'
import { secureHandle } from '../security'
import { getGoogleAuthStatus, signInWithGoogle, signOutGoogle } from '../auth/googleOAuth'

export function register(ipcMain: IpcMain): void {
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
