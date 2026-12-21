# Standalone Chromium assessment for Kunlong

Assessed on 2026-12-21. The goal is to sign in to the real Gmail and YouTube websites in normal Kunlong tabs and keep the session after restarting Kunlong.

## Decision

Pause the standalone migration. The user subsequently confirmed a working Gmail inbox inside Kunlong Canary. Verify YouTube and persistence across a normal restart in the same profile before deciding whether further architecture work is warranted. The standalone prototype has not been compiled.

## Evidence from this project

- `electron/windows/mainWindow.ts` enables Electron webviews. `src/components/WebView/WebViewContainer.tsx` creates a webview for each page. Tab sandboxing and disabled Node integration are already in place.
- The original build overrode Electron's identity and rewrote client hints before applying sign-in exceptions. The revised preview uses native browser identity and preserves native WebAuthn on sign-in hosts. A local HTTP and JavaScript check confirmed the revised preview identifies itself as Kunlong and Electron. [Google's browser requirements](https://developers.googleblog.com/en/guidance-to-developers-affected-by-our-effort-to-block-less-secure-browsers-and-applications/) also cover embedded frameworks. The rejection page does not identify a specific failing check.
- `electron/auth/googleOAuth.ts` requests profile information for a Kunlong account. This [desktop OAuth flow](https://developers.google.com/identity/protocols/oauth2/native-app) does not establish a signed-in Google website session.
- The existing external Gmail launcher has been verified in Chrome. That result does not count toward the prototype's acceptance criteria.
- The tester initially reported another rejection, then provided a screenshot showing the authenticated Gmail inbox in a Kunlong Canary tab. This confirms one working session. It does not establish which change enabled it, whether fresh sign-ins are repeatable, or whether YouTube is signed in.

## Windows build readiness

| Check | Local result | Assessment |
| --- | --- | --- |
| OS and CPU | Windows x64, 8 logical processors | Meets architecture requirement |
| RAM | About 15 GiB usable | Above 8 GB minimum, below recommended capacity |
| Storage | D drive NTFS, about 274 GiB free. C drive about 90 GiB free | Put checkout, build output and cache on D. Monitor free space during build |
| Visual Studio | No vswhere or standard Visual Studio installation detected | Need VS 2026 with Desktop development with C++ and MFC/ATL |
| Windows SDK | No registered KitsRoot10 or standard SDK include directory detected | Check SDK and debugging tools before building |
| Chromium tools | gclient, gn and autoninja absent from PATH | Install depot_tools and verify tool discovery |

Follow [Chromium's Windows build instructions](https://chromium.googlesource.com/chromium/src/+/main/docs/windows_build_instructions.md) for the chosen source revision. At assessment time the guide specifies Windows 11 SDK 10.0.28000.2270 and SDK Debugging Tools 10.0.26100.3323 or later. Tool discovery can miss custom installations.

## Smallest meaningful prototype

1. Use a separate checkout on D and record the Chromium source revision. Build the full browser target, keeping the Electron project and installed Kunlong profile unchanged.
2. Establish baseline behavior with upstream Chromium. Then build a clearly identified Kunlong variant with independent profile storage, native Chromium tabs, sandboxing, normal security checks and unmodified network requests. Keep the framework's native navigation, permissions, cookies and sign-in UI.
3. Run the following checks manually in each build with a fresh profile and an authorized test account. Record only outcomes and versions. Keep credentials, codes, cookies and private page contents out of test reports.

| Check | Required result |
| --- | --- |
| Open Gmail and complete sign-in including any second factor | The inbox loads in the same browser |
| Open YouTube in a second regular tab | The expected account is available |
| Close all windows and relaunch the same profile | Both sites retain the session when account policy allows |
| Open a separate fresh profile and a private window | Neither inherits the regular profile's login |
| Sign out and reopen both sites | The signed-out state is respected |

If the baseline or Kunlong build fails, pause the migration and document the exact step and public error text. A sign-in page loading, an OAuth callback or another browser opening is insufficient.

## Porting scope after successful validation

Reuse visual assets, translations and portable data models. Prototype the sidebar and spaces with Chromium browser UI and native tab management. Replace Electron IPC, preload scripts, partition management and extension hooks with Chromium equivalents. Recheck sign-in after each change. Before distribution, plan signed builds, security updates, profile migration, licensing review and regression testing. Keep existing installations separate throughout the trial.
