import { Alegreya, Alegreya_Sans } from 'next/font/google'

/** Headings and names. */
export const display = Alegreya({ subsets: ['latin'], variable: '--font-display', display: 'swap', weight: ['500', '700'] })

/** Everything else. */
export const sans = Alegreya_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap', weight: ['400', '500', '700'] })
