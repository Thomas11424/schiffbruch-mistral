# Schiffbruch – Webport

Statischer HTML5-Canvas-Port des Originalprojekts [eXpl0it3r/Schiffbruch](https://github.com/eXpl0it3r/Schiffbruch). Die Spiellogik wurde Funktion für Funktion aus dem C++-Original übersetzt; Originalnamen, Konstanten, Abläufe, Texte, Grafiken und Sounds bleiben erhalten. Es gibt keine Framework- oder Build-Abhängigkeit.

**Herkunft und Lizenz:** Das Originalspiel stammt von **Dirk Plate**, der zugrunde
liegende C++-Port von **Lukas Dürrenberger (eXpl0it3r)**. Dieser veröffentlicht
seinen Port unter **CC BY 4.0**. Die übernommenen Inhalte behalten diese Lizenz;
siehe [Lizenz und Attribution](#lizenz-und-attribution) und [LICENSE](LICENSE).
Dieser Webport entstand als Oneshot mit **Mistral 5 Flash**.
Dirk Plates eigene [JavaScript-Neuauflage](https://github.com/dplate/schiffbruch-js)
ist ebenfalls verfügbar und steht unter [MIT](https://github.com/dplate/schiffbruch-js/blob/main/LICENSE).

## Starten

Voraussetzung sind Python 3 und ein aktueller Browser. Im Projektwurzelverzeichnis:

```sh
python3 -m http.server 8001 --directory web
```

Danach <http://localhost:8001/> öffnen. Vor dem Spielstart erscheint ein Herkunftshinweis mit Links zum Original und zum C++-Port sowie dem Hinweis, dass dieser Webport als Oneshot mit Mistral 5 Flash entstand. Mit **Spiel starten** wird das Spiel initialisiert. Falls nötig anschließend eine Taste oder Maustaste drücken, damit der Browser Audio freigibt. Ein anderweitiger Build oder `npm install` ist nicht erforderlich. Das Verzeichnis `web/` kann vollständig auf einem statischen Webserver liegen.

## Docker Compose und Arcane

Der Container liefert ausschließlich `web/` mit Nginx aus. Dockerfile und
Compose-Datei liegen im Repository-Wurzelverzeichnis. Der C++-Quellcode unter
`original/` ist als Git-Submodul referenziert und wird nicht in das Image kopiert.
Er ist nur für die Analyse und Generierungsskripte nötig; bei Bedarf mit
`git submodule update --init original` herunterladen. Arcane benötigt ihn nicht.

Der Spielcontainer verwendet das externe Docker-Netzwerk `proxy`. Dieses muss
auf dem Docker-Host bereits existieren (bei Bedarf einmalig mit
`docker network create proxy` anlegen). Den Nginx-Reverse-Proxy ebenfalls mit
diesem Netzwerk verbinden und als Upstream `http://schiffbruch:8080` verwenden.
Der interne Port ist immer `8080`, unabhängig von `HTTP_PORT`.

```sh
docker compose up -d --build
```

Danach <http://localhost:8080/> öffnen. Optional `.env.example` nach `.env`
kopieren und `HTTP_PORT` sowie `BIND_ADDRESS` anpassen. Zum Beispiel bindet
`BIND_ADDRESS=127.0.0.1` den veröffentlichten Port nur an den lokalen Host.
Die Datei `.env` wird nicht eingecheckt. Ohne diese Datei gelten Port `8080`
und Adresse `0.0.0.0`.

Der Container läuft ohne Root-Rechte, mit schreibgeschütztem Dateisystem und
einem temporären `/tmp`. Ein HTTP-Healthcheck prüft die Startseite. Es werden
keine Server-Volumes benötigt: Spielstände bleiben im `localStorage` des
Browsers. Dafür beim Zugriff dieselbe Adresse inklusive Protokoll und Port
beibehalten; eine andere Origin hat einen eigenen Spielstand.

### Repository veröffentlichen

Das lokale Repository verwendet den Branch `main`. Nach dem Erstellen eines
leeren Repositorys auf dem gewünschten Git-Server dessen URL eintragen:

```sh
git remote add origin <REPOSITORY-URL>
git push -u origin main
```

### In Arcane bereitstellen

1. Unter **Git Syncs → Git Repositories → Add Repository** die Repository-URL
   eintragen. Bei einem privaten Repository passende Zugangsdaten hinterlegen.
2. Unter **Projects → From Git Repo** einen Pull-Sync anlegen, das Repository
   und den Branch `main` auswählen. Als **Compose File Path** `compose.yaml`
   angeben.
3. **Sync Files aktivieren**. Dadurch werden auch `Dockerfile`, `docker/`
   und `web/` synchronisiert, die für `build.context: .` benötigt werden.
4. Bei Bedarf die Umgebungsvariablen `HTTP_PORT=8080` und
   `BIND_ADDRESS=0.0.0.0` in Arcane setzen, dann synchronisieren und
   **Build & Deploy** ausführen.
5. Das Spiel über `http://<DOCKER-HOST>:8080/` öffnen. Bei einem anderen
   `HTTP_PORT` entsprechend diesen Port verwenden.

Für Updates Änderungen committen und pushen, in Arcane **Sync from Git** und
anschließend **Build & Deploy** ausführen. `pull_policy: build` stellt sicher,
dass Compose das lokale Image beim Bereitstellen neu baut. Das Image
`schiffsbruch-mistral:local` wird lokal erzeugt; eine Container-Registry wird
nicht benötigt. **Pull Image After Sync** deshalb deaktiviert lassen.
Auto Sync und automatische Redeploys können optional in Arcane aktiviert werden.

Referenz: [Arcane Git Sync](https://getarcane.app/docs/docker/git-sync) und
[Arcane Image Builds](https://getarcane.app/docs/docker/image-builds).

Lokale Verwaltung:

```sh
docker compose ps
docker compose logs -f
docker compose down
```

## Steuerung

| Eingabe | Funktion wie im Original |
|---|---|
| Linksklick auf entdeckte Kachel | Route berechnen/markieren; erneuter Klick auf dasselbe Ziel startet die Bewegung |
| Rechte Maustaste gehalten | Landschaft scrollen |
| Pfeiltasten | Kamera um 10 Pixel pro Abfrage scrollen |
| Panel | Aktions-, Bau- und Inventarmenüs sowie alle Originalaktionen |
| Zwei Inventargegenstände nacheinander | Gegenstände kombinieren |
| Escape | Dialog/Intro/Rettung/Abspann überspringen beziehungsweise Beenden-Dialog |
| Enter oder Space | Logo, Intro, Rettung und Abspann überspringen |
| F11 | Neuen Spielstand-Dialog |
| G | Gitternetz umschalten |
| A | Landschaftsanimation umschalten |
| S | Sound umschalten |
| F4 | Beenden so weit wie der Browser es erlaubt |

Papiertexte blockieren wie im Original die übrige Mausbearbeitung. Bei Ja/Nein-Fragen werden die originalen Schaltflächen verwendet.

## Speichern

Der Spielstand wird unter dem Schlüssel `save.dat` im `localStorage` abgelegt. Gespeichert werden dieselben Felder wie in der binären Originaldatei; Route, RNG-Zustand und gerenderte Schatzkarte werden wie im Original nicht serialisiert. Die native `save.dat` ist nicht binärkompatibel. Details stehen in [ABWEICHUNGEN.md](ABWEICHUNGEN.md).

## Dokumente und Aufbau

- [ANALYSE.md](ANALYSE.md): vollständige Modul-, Timing-, Eingabe-, Rendering-, Sound-, Speicher-, RNG- und Mechanikanalyse.
- [PLAN.md](PLAN.md): Zuordnung Originaldatei/-funktion → Webdatei/-funktion.
- [ABWEICHUNGEN.md](ABWEICHUNGEN.md): technische Abweichungen und deren Begründung.
- `web/index.html`: statischer Einstieg mit 1280×720-Canvas.
- `web/js/`: Spiellogik und Plattformadapter in Originalmodulnähe.
- `web/assets/images/`, `web/assets/sounds/`: byteidentische Original-Assets, keine Konvertierung.
- `tools/`: lokale Generierungs- und Testskripte; für das Spiel nicht erforderlich.

## Testnachweis

Die Tests wurden mit Node.js 22 und Chromium 159 auf Linux ausgeführt. Der letzte Frischtest erzeugte eine neue Insel und durchlief danach alle folgenden Prüfungen ohne Browserfehler.

| Prüfung | Ergebnis |
|---|---|
| `node --check` für sämtliche JavaScript-Dateien | ✅ |
| BMP/WAV-Dateien gegen `original/bin` byteidentisch | ✅ |
| 20 Unit-Tests: RNG, `short`/Division/`ROUND`, Koordinaten, Zeit, Ressourcen, Inventar, Rohstoffe, Routing, Save/Load, deterministische Insel | ✅ |
| Intro mit Bewegungsframes: 5/5 Aktionsschritte bis `GAME` | ✅ |
| Rettung mit Bewegungsframes: 9/9 Aktionsschritte bis `OUTRO` | ✅ |
| Frische Kartengenerierung mit Land, Fluss, Bäumen, Wrack und Schatzkarte | ✅ |
| Logo, Intro-Wechsel, Aktionsmenü per echter Mausinteraktion | ✅ |
| Alle 30 Nicht-`NOTHING`-Aktionsfolgen mit originalen Endschrittzahlen | ✅ |
| Alle 141 Originaltexte inklusive `/a`–`/d` und `/z`; Höhen 100–319 | ✅ |
| Papiertext mit Ja/Nein, Schatzkarte, Nachtansicht und Abspann als Screenshot geprüft | ✅ |
| SaveGame/LoadGame im Browser und als Unit-Roundtrip | ✅ |
| Originalgetreue Wiedergabe aller 25 Sounds hörbar abgeglichen | ❌ nicht in der Headless-Umgebung möglich; Dateien und Zuordnungen geprüft |
| Pixel-für-Pixel-Vergleich mit nativem Windows/DirectDraw-Original | ❌ auf Linux nicht ausführbar; Canvas-Screenshots und Original-Assets geprüft |
| Kompletter manueller Langzeit-Spieldurchlauf ohne Testfixtures | ❌ nicht durchgeführt; Frischtest und automatisierte Aktionsfolgen durchgeführt |

### Tests wiederholen

```sh
node tools/unit_tests.cjs
node tools/movement_tests.cjs
python3 -m http.server 8001 --directory web
# in einem zweiten Terminal, mit installiertem Chromium:
node tools/browser_test.mjs
```

Der Browsertest verwendet DevTools auf Port 9444, deaktiviert den Cache und legt Protokolle/Screenshots unter `tools/` ab. `MOVEMENT_ONLY=1` begrenzt ihn auf Intro und Rettung. Die Generierungsskripte `tools/generate_resources.py` und `tools/translate_logic.py` benötigen das Referenzverzeichnis `original/` und sind nicht Teil des Laufzeitbedarfs.

## Offene Prüfpunkte

Die Implementierung ist abgeschlossen; die mit ❌ markierten Punkte sind Grenzen der Verifikation, keine bewusst ausgelassenen Spielfunktionen. Insbesondere ersetzen die automatisierten Aktionsfolgen keinen mehrstündigen manuellen Spieldurchlauf. Browser-Autoplay, Fenster schließen und Gamma-/Farbdarstellung können zusätzlich vom jeweiligen Browser und Betriebssystem abhängen.

## Lizenz und Attribution

### Originalspiel und weitere Fassungen

| Fassung | Urheber und Quelle | Lizenzhinweis |
|---|---|---|
| Windows-Original *Schiffbruch* (1999) | **Dirk Plate**, [Originalseite mit Spiel und C++-SDK](https://www.dplate.de/games/schiffbruch) | Im dort verlinkten Windows-SDK wurde bei der Prüfung am 21.12.2026 keine separate Lizenzdatei gefunden. Die MIT-Lizenz der späteren JavaScript-Fassung wird hier nicht pauschal auf dieses Archiv übertragen. |
| Eigene JavaScript-Neuauflage des Originalautors | **Dirk Plate**, [dplate/schiffbruch-js](https://github.com/dplate/schiffbruch-js), [im Browser spielen](https://schiffbruch.dplate.de/) | [MIT License, Copyright (c) 2026 Dirk Plate](https://github.com/dplate/schiffbruch-js/blob/main/LICENSE) |
| Verwendeter C++-Port | **Lukas Dürrenberger (eXpl0it3r)**, [eXpl0it3r/Schiffbruch](https://github.com/eXpl0it3r/Schiffbruch), basierend auf Dirk Plates Original | [CC BY 4.0](https://github.com/eXpl0it3r/Schiffbruch/blob/master/LICENSE) |
| Dieser Webport | Übertragung des C++-Ports auf JavaScript/HTML5 Canvas; als Oneshot mit **Mistral 5 Flash** entstanden | Die Hinweise und Lizenztexte der übernommenen Inhalte bleiben erhalten. |

Die Herkunft dieses Projekts ist **Dirk Plates Windows-Original → C++-Port von
eXpl0it3r → dieser Webport**. Dirk Plates eigene JavaScript-Neuauflage wird hier
als weitere Fassung des Originalautors gewürdigt; sie ist nicht die verwendete
Codebasis dieses Projekts. Seine [Originalseite](https://www.dplate.de/games/schiffbruch)
beschreibt die Migration seines Spiels von C++ auf JavaScript im Jahr 2023.

Zusätzlicher Credit: **Heiko Plate** für die Musik, wie in den
[ursprünglichen Danksagungen](https://github.com/eXpl0it3r/Schiffbruch#special-thanks-to)
genannt. Die dort aufgeführten weiteren Mitwirkenden und Danksagungen bleiben
im [Original-README](original/README.md) erhalten (nach Abruf des Submoduls).

### Lizenz der verwendeten Grundlage

Das zugrunde liegende Projekt
[eXpl0it3r/Schiffbruch](https://github.com/eXpl0it3r/Schiffbruch) steht laut
seiner [README](https://github.com/eXpl0it3r/Schiffbruch#license) unter
**Creative Commons Attribution 4.0 International (CC BY 4.0)**:

- *Schiffbruch* von **Dirk Plate** (Originalspiel, 1999),
- C++-Port von **Lukas Dürrenberger** (@eXpl0it3r),
- dieser Webport ist eine abgeleitete Bearbeitung desselben Projekts.

Quellen: <https://github.com/eXpl0it3r/Schiffbruch> und <http://www.dplate.de/>  
Lizenz: <https://creativecommons.org/licenses/by/4.0/>  
Der vollständige, unverändert übernommene Lizenztext liegt in [LICENSE](LICENSE)
und [web/LICENSE](web/LICENSE). Die Kopie unter `web/` wird auch im Docker-Image
ausgeliefert. Im Original-Submodul liegt er zusätzlich unter `original/LICENSE`.

Die Originalgrafiken, Sounds und Texte werden unverändert weiterverwendet. Der Webport ändert die technische Plattform (C++/DirectDraw/SFML → JavaScript/HTML5 Canvas/Web APIs); diese Bearbeitung ist hiermit gemäß CC BY 4.0 gekennzeichnet.

Bei der Weitergabe der übernommenen Inhalte sind die Urheber- und
Lizenzhinweise sowie die Kennzeichnung der Bearbeitung beizubehalten.
Die Veröffentlichung dieses Webports bedeutet keine Unterstützung oder
Freigabe durch die ursprünglichen Autoren.

