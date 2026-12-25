import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { APP_ICON_SRC, useAppIconId, type AppIconId } from '@/lib/appIcons'

interface AppIconImageProps {
  alt?: string
  className?: string
  draggable?: boolean
  iconId?: AppIconId
}

/**
 * Displays the currently selected browser app icon with a smooth crossfade
 * when the user switches icons in Settings.
 */
export const AppIconImage: React.FC<AppIconImageProps> = ({
  alt = '',
  className = 'w-4 h-4',
  draggable = false,
  iconId
}) => {
  const activeId = useAppIconId()
  const resolvedId = iconId ?? activeId

  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 overflow-visible ${className}`}>
      <AnimatePresence mode="sync" initial={false}>
        <motion.img
          key={resolvedId}
          src={APP_ICON_SRC[resolvedId]}
          alt={alt}
          draggable={draggable}
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.06 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full object-contain select-none"
        />
      </AnimatePresence>
    </span>
  )
}
