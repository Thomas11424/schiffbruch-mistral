# Aufgabe: Webport von „Schiffbruch“

## Arbeitsbereich (strikt einhalten)
- Arbeite **ausschließlich im aktuellen Projektordner** (Workspace-Root) und seinen Unterordnern.
- Lies, schreibe und lösche **nichts außerhalb** dieses Ordners. Keine absoluten Pfade nach außen, kein `cd ..`.
- Kein `sudo`, keine globalen Installationen (`npm install -g`, `pip install` ohne venv, `apt` …). Abhängigkeiten nur lokal im Ordner.
- Keine Änderungen an Systemdateien, Git-Konfiguration oder anderen Projekten.

## Quelle
- Klone https://github.com/eXpl0it3r/Schiffbruch nach `./original`.
- `./original` ist **nur Referenz**: dort nichts verändern.
- Lies die Lizenzdatei des Repos und vermerke die Lizenz in der README des Ports.

## Ziel
Ein Webport, der im Browser läuft und sich **1:1 wie das Original verhält**.
- **Keine Änderungen am Gameplay**: gleiche Regeln, Werte, Konstanten, Abläufe, Timings, Zufallsverhalten, Kartengenerierung, Steuerung, Menüs, Texte, Grafiken und Sounds.
- Keine „Verbesserungen“, kein Rebalancing, keine neuen Features, keine Modernisierung der Spiellogik.
- Verwende die Original-Assets aus dem Repo. Konvertiere sie nur, wenn der Browser das Format nicht kann, und dann verlustfrei.
- Gleiche Auflösung und gleiches Seitenverhältnis wie im Original.
- Unvermeidbare technische Abweichungen (z. B. Spielstand im `localStorage` statt in einer Datei) dokumentierst du in `ABWEICHUNGEN.md`, jeweils mit Begründung.

## Technik
- HTML5 Canvas und reines JavaScript (oder TypeScript mit lokalem Build). Kein schweres Framework nötig.
- Ergebnis in `./web`, als statische Dateien lauffähig.
- Test-Server: `python3 -m http.server 8001 --directory web` (**Port 8001**, weil parallel ein anderer Test auf einem anderen Port läuft).

## Vorgehen
1. **Analyse:** Lies den kompletten Quellcode. Schreib dann `ANALYSE.md` mit Dateien und Modulen, Spielschleife, Timing (Ticks/FPS), Eingabe, Rendering, Sound, Speichern und Laden, Zufallsgenerator sowie allen Spielmechaniken.
2. **Plan:** Schreib `PLAN.md` mit der Zuordnung „Originaldatei/-funktion → Webdatei/-funktion“.
3. **Umsetzung:** Übersetze die Logik Funktion für Funktion möglichst wörtlich. Funktionsnamen, Variablennamen und Konstanten bleiben erhalten, damit der Vergleich mit dem Original leicht ist. Ersetze nur die plattformspezifischen Teile (Grafik, Sound, Eingabe, Dateizugriff) durch Web-APIs.
4. **Prüfen:** Gleiche jede Mechanik mit dem Originalcode ab. Führe in `README.md` eine Checkliste der getesteten Funktionen mit ✅ oder ❌.
5. **Abschluss:** `README.md` enthält Startanleitung, Lizenzhinweis und offene Punkte.

Arbeite selbstständig. Frag nur nach, wenn du wirklich blockiert bist. Steht eine Abweichung vom Original im Raum, entscheide dich immer für das Originalverhalten.
