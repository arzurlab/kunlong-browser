import { memo, type JSX } from 'react'
import lionBlue from '../assets/lion-blue.webp'
import lionGold from '../assets/lion-gold.webp'
import lionPink from '../assets/lion-pink.webp'
import lionPurple from '../assets/lion-purple.webp'
import lionRed from '../assets/lion-red.webp'
import lionWhite from '../assets/lion-white.webp'
import './lion-dance.css'

const LION_TROUPE = [
  { key: 'blue', src: lionBlue, width: 441, height: 560, slot: 'lion-slot-blue' },
  { key: 'purple', src: lionPurple, width: 441, height: 560, slot: 'lion-slot-purple' },
  { key: 'white', src: lionWhite, width: 443, height: 560, slot: 'lion-slot-white' },
  { key: 'pink', src: lionPink, width: 455, height: 560, slot: 'lion-slot-pink' },
  { key: 'red', src: lionRed, width: 503, height: 640, slot: 'lion-slot-red' },
  { key: 'gold', src: lionGold, width: 422, height: 640, slot: 'lion-slot-gold' },
] as const

export const LionDance = memo(function LionDance(): JSX.Element {
  return (
    <div aria-hidden="true" className="lion-dance pointer-events-none select-none">
      {LION_TROUPE.map((lion) => (
        <div key={lion.key} className={`lion-slot ${lion.slot}`}>
          <span className="lion-shadow" />
          <img
            src={lion.src}
            width={lion.width}
            height={lion.height}
            alt=""
            draggable={false}
            decoding="async"
            loading="eager"
            className="lion-figure"
          />
        </div>
      ))}
    </div>
  )
})
