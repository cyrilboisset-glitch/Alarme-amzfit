import { set, cancel, getAllAlarms } from '@zos/alarm'
import { localStorage } from '@zos/storage'

const PAGE_SONNERIE = 'page/ring'

function lire(cle) {
  try { return JSON.parse(localStorage.getItem(cle, '[]')) || [] } catch (e) { return [] }
}
function ecrire(cle, val) { localStorage.setItem(cle, JSON.stringify(val)) }

function deux(n) { return (n < 10 ? '0' : '') + n }
export function heure(sec) {
  const d = new Date(sec * 1000)
  return deux(d.getHours()) + 'h' + deux(d.getMinutes()) + ':' + deux(d.getSeconds())
}
export function jourHeure(sec) {
  const d = new Date(sec * 1000)
  return deux(d.getDate()) + '/' + deux(d.getMonth() + 1) + ' ' + heure(sec)
}
export function maintenant() { return Math.floor(Date.now() / 1000) }

// Journal des événements (30 derniers), pour le compte rendu du test
export function journal() { return lire('journal') }
export function noter(msg) {
  const j = lire('journal')
  j.unshift(jourHeure(maintenant()) + '  ' + msg)
  ecrire('journal', j.slice(0, 30))
}
export function viderJournal() { ecrire('journal', []) }

// Alarmes programmées par l'appli : [{id, nom, prevu}]
export function prevues() {
  const actives = getAllAlarms() || []
  return lire('prevues').filter(a => actives.indexOf(a.id) >= 0)
}

export function programmer(nom, prevu) {
  const id = set({
    url: PAGE_SONNERIE,
    time: prevu,
    param: JSON.stringify({ nom: nom, prevu: prevu }),
    store: true
  })
  if (id === 0) {
    noter('ÉCHEC programmation ' + nom)
    return 0
  }
  const l = prevues()
  l.push({ id: id, nom: nom, prevu: prevu })
  ecrire('prevues', l)
  noter('Programmé ' + nom + ' pour ' + jourHeure(prevu) + ' (id ' + id + ')')
  return id
}

export function oublier(prevu) {
  ecrire('prevues', lire('prevues').filter(a => a.prevu !== prevu))
}

export function toutAnnuler() {
  (getAllAlarms() || []).forEach(id => cancel(id))
  ecrire('prevues', [])
  noter('Toutes les alarmes annulées')
}

// Prochain 5h00 (demain si 5h00 est déjà passé aujourd'hui)
export function prochain5h() {
  const d = new Date()
  d.setHours(5, 0, 0, 0)
  if (d.getTime() <= Date.now() + 60000) d.setDate(d.getDate() + 1)
  return Math.floor(d.getTime() / 1000)
}
