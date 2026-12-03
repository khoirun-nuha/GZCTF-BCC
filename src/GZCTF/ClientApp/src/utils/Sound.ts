import correctAudio from '../assets/correct.mp3'
import firstBloodAudio from '../assets/firstblood.mp3'
import wrongAudio from '../assets/wrong.mp3'

let lastFirstBloodKey = ''
let lastFirstBloodTime = 0

export const playFirstBlood = (chalTitle?: string) => {
  const now = Date.now()
  const key = (chalTitle ?? '').trim().toLowerCase()
  if (now - lastFirstBloodTime < 5000 && (!key || key === lastFirstBloodKey)) {
    return
  }
  lastFirstBloodKey = key
  lastFirstBloodTime = now
  const audio = new Audio(firstBloodAudio)
  audio.play().catch((err) => console.warn('Audio autoplay blocked:', err))
}

export const wasRecentFirstBlood = (chalTitle?: string) => {
  const now = Date.now()
  const key = (chalTitle ?? '').trim().toLowerCase()
  return now - lastFirstBloodTime < 5000 && (!key || key === lastFirstBloodKey)
}

export const playCorrect = () => {
  const audio = new Audio(correctAudio)
  audio.play().catch((err) => console.warn('Audio autoplay blocked:', err))
}

export const playWrong = () => {
  const audio = new Audio(wrongAudio)
  audio.play().catch((err) => console.warn('Audio autoplay blocked:', err))
}
