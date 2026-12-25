import React, { useEffect } from 'react'
import { motion } from 'framer-motion'
import { APP_ICONS, APP_ICON_META, APP_ICON_SRC, preloadAppIcons, resolveAppIcon, type AppIconId } from '@/lib/appIcons'
import { useT } from '@/lib/i18n'

interface AppIconPickerProps {
  value?: AppIconId
  disabled?: boolean
  onChange: (icon: AppIconId) => void
}

export const AppIconPicker: React.FC<AppIconPickerProps> = ({ value, disabled = false, onChange }) => {
  const t = useT()
  const current = resolveAppIcon(value)

  useEffect(() => {
    preloadAppIcons()
  }, [])

  return (
    <div className="space-y-2.5">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {t('App Icon')}
      </h4>

      <div className="rounded-2xl border border-border/80 bg-card/80 p-4 shadow-xs">
        <div className="mb-3 text-xs font-medium text-muted-foreground">
          {t('Choose an icon')}
        </div>

        <div
          role="radiogroup"
          aria-label={t('App Icon')}
          className="grid grid-cols-3 sm:grid-cols-6 gap-2.5"
        >
          {APP_ICONS.map((id) => {
            const meta = APP_ICON_META[id]
            const isSelected = id === current

            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled}
                onClick={() => {
                  if (id !== current) onChange(id)
                }}
                className="group relative flex flex-col items-center justify-start gap-2 rounded-2xl p-1.5 text-center outline-none transition-transform duration-200 ease-out active:scale-[0.97] disabled:opacity-50 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <div className="relative flex aspect-square w-full max-w-[76px] items-center justify-center rounded-[18px] p-1.5 transition-colors duration-200 hover:bg-muted/50">
                  {isSelected && (
                    <motion.div
                      layoutId="app-icon-selection-ring"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="pointer-events-none absolute inset-0 rounded-[18px] border-2 border-primary bg-primary/8 ring-2 ring-primary/20"
                    />
                  )}

                  <motion.img
                    src={APP_ICON_SRC[id]}
                    alt={t(meta.label)}
                    draggable={false}
                    animate={{ scale: isSelected ? 1.04 : 1 }}
                    whileHover={{ scale: isSelected ? 1.07 : 1.06 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="relative h-full w-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)] select-none"
                  />
                </div>

                <span
                  className={`text-[11.5px] leading-tight transition-colors duration-200 ${
                    isSelected
                      ? 'font-semibold text-foreground'
                      : 'font-medium text-muted-foreground group-hover:text-foreground/90'
                  }`}
                >
                  {t(meta.label)}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
