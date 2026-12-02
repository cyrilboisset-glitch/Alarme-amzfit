# Réveil intelligent – Amazfit Active 3 Premium (Zepp OS 6)

- `test-fiabilite/` : phase 1, appli de test des alarmes (2 min + 5h00, vibration en boucle, Stop, Snooze 9 min).

## Compiler
```
cd test-fiabilite
npm install
zeus build      # paquet .zab dans dist/
zeus preview    # QR code à scanner avec l'appli Zepp (mode développeur)
```
