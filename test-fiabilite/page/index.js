import { createWidget, widget, align, text_style } from '@zos/ui'
import { getDeviceInfo } from '@zos/device'
import { replace } from '@zos/router'
import { programmer, prevues, toutAnnuler, journal, viderJournal, maintenant, prochain5h, jourHeure } from '../lib/alarmes'

const { width: L } = getDeviceInfo()
const MARGE = 60
const W = L - 2 * MARGE

function texte(y, h, txt, taille, couleur) {
  createWidget(widget.TEXT, {
    x: MARGE - 20, y: y, w: W + 40, h: h, text: txt, text_size: taille || 26,
    color: couleur || 0xffffff, align_h: align.CENTER_H, text_style: text_style.WRAP
  })
}
function bouton(y, txt, fond, action) {
  createWidget(widget.BUTTON, {
    x: MARGE, y: y, w: W, h: 70, radius: 35, text: txt, text_size: 28,
    normal_color: fond, press_color: 0x555555, click_func: action
  })
}
function recharger() { replace({ url: 'page/index' }) }

Page({
  build() {
    let y = 50
    texte(y, 40, 'Test réveil', 34, 0xe6a028); y += 50

    const l = prevues()
    texte(y, 36, l.length ? 'Alarmes programmées :' : 'Aucune alarme programmée', 24, 0xaaaaaa); y += 40
    l.forEach(a => { texte(y, 34, a.nom + ' : ' + jourHeure(a.prevu), 24); y += 36 })
    y += 10

    bouton(y, 'Lancer le test', 0x1f7a3d, () => {
      toutAnnuler()
      programmer('Test 2 min', maintenant() + 120)
      programmer('Test 5h00', prochain5h())
      recharger()
    }); y += 85
    bouton(y, 'Test 2 min seul', 0x2b5d8a, () => {
      programmer('Test 2 min', maintenant() + 120)
      recharger()
    }); y += 85
    bouton(y, 'Tout annuler', 0x8a2b2b, () => { toutAnnuler(); recharger() }); y += 100

    texte(y, 36, 'Journal (le plus récent en haut)', 24, 0xaaaaaa); y += 40
    const j = journal()
    if (!j.length) { texte(y, 34, '(vide)', 22); y += 40 }
    j.forEach(ligne => { texte(y, 64, ligne, 20); y += 66 })
    y += 10
    bouton(y, 'Vider le journal', 0x444444, () => { viderJournal(); recharger() }); y += 90
    texte(y, 80, ' ', 20)
  }
})
