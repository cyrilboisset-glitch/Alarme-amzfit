import { createWidget, widget, align } from '@zos/ui'
import { getDeviceInfo } from '@zos/device'
import { exit } from '@zos/router'
import { Vibrator, VIBRATOR_SCENE_STRONG_REMINDER } from '@zos/sensor'
import { setPageBrightTime, pauseDropWristScreenOff, resetDropWristScreenOff, setWakeUpRelaunch } from '@zos/display'
import { programmer, oublier, noter, maintenant, heure } from '../lib/alarmes'

const { width: L, height: H } = getDeviceInfo()
const SNOOZE = 9 * 60          // 9 minutes
const DUREE_MAX = 15 * 60000   // sécurité batterie : arrêt de la vibration après 15 min sans réponse

const vib = new Vibrator()
let boucle = null
let limite = null
let infos = { nom: 'Ouverture manuelle', prevu: 0 }

function arreterVibration() {
  if (boucle) { clearInterval(boucle); boucle = null }
  if (limite) { clearTimeout(limite); limite = null }
  try { vib.stop() } catch (e) {}
}

function lireParam(p) {
  try { if (p) return JSON.parse(p) } catch (e) {}
  try {
    const g = getApp()._options.globalData.launchParam
    if (g) return JSON.parse(g)
  } catch (e) {}
  return null
}

Page({
  onInit(params) {
    infos = lireParam(params) || infos
    const reel = maintenant()
    if (infos.prevu) {
      oublier(infos.prevu)
      noter('SONNE ' + infos.nom + ' : prévu ' + heure(infos.prevu) + ', réel ' + heure(reel) + ' (écart ' + (reel - infos.prevu) + ' s)')
    }
    // Garder l'écran allumé et revenir sur cette page si l'écran s'éteint
    setPageBrightTime({ brightTime: DUREE_MAX })
    pauseDropWristScreenOff({ duration: 0 })
    setWakeUpRelaunch({ relaunch: true })
    // Vibration en boucle : 4 vibrations fortes toutes les 2 secondes
    vib.start({ mode: VIBRATOR_SCENE_STRONG_REMINDER })
    boucle = setInterval(() => vib.start({ mode: VIBRATOR_SCENE_STRONG_REMINDER }), 2000)
    limite = setTimeout(() => {
      arreterVibration()
      noter('Pas de réponse en 15 min : vibration arrêtée')
    }, DUREE_MAX)
  },

  build() {
    createWidget(widget.FILL_RECT, { x: 0, y: 0, w: L, h: H, color: 0x000000 })
    createWidget(widget.TEXT, {
      x: 0, y: 70, w: L, h: 90, text: heure(maintenant()).slice(0, 5),
      text_size: 80, color: 0xffffff, align_h: align.CENTER_H
    })
    createWidget(widget.TEXT, {
      x: 40, y: 165, w: L - 80, h: 40, text: infos.nom,
      text_size: 28, color: 0xe6a028, align_h: align.CENTER_H
    })
    createWidget(widget.BUTTON, {
      x: 70, y: 225, w: L - 140, h: 80, radius: 40, text: 'Snooze 9 min', text_size: 32,
      normal_color: 0x2b5d8a, press_color: 0x555555,
      click_func: () => {
        arreterVibration()
        programmer('Snooze', maintenant() + SNOOZE)
        noter('Snooze appuyé')
        exit()
      }
    })
    createWidget(widget.BUTTON, {
      x: 110, y: 320, w: L - 220, h: 80, radius: 40, text: 'Stop', text_size: 34,
      normal_color: 0xb02a2a, press_color: 0x555555,
      click_func: () => {
        arreterVibration()
        noter('Stop appuyé')
        exit()
      }
    })
  },

  onDestroy() {
    arreterVibration()
    try { resetDropWristScreenOff() } catch (e) {}
  }
})
