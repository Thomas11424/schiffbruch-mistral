# Analyse des Originalprojekts „Schiffbruch“

## Referenz und Module

Analysiert wurde der vollständige Stand aus `original/` (https://github.com/eXpl0it3r/Schiffbruch), etwa 12.000 Zeilen C++ sowie 15 BMP-, 25 WAV-Dateien und ein Icon. Das Referenzverzeichnis bleibt unverändert. Die Lizenz ist **Creative Commons Attribution 4.0 International (CC BY 4.0)**.

| Originaldatei | Verantwortung |
|---|---|
| `main.cpp`, `Application.cpp/.hpp` | Entry Point, SFML-Fenster, Ereignisse und Spielschleife |
| `constants.hpp` | Auflösung, Kachelmaße, Kartengröße sowie Bild-, Textfeld- und Ressourcen-IDs |
| `types.hpp`, `globals.cpp`, `extern.hpp` | Datenstrukturen und globaler Spielzustand |
| `Game.cpp/.hpp` | Initialisierung aller Bilddeskriptoren, Sounds, Speichern/Laden und Generierungsablauf |
| `World.cpp/.hpp` | Zeit/Ressourcen, Insel-, Meer-, Fluss-, Baum- und Schatzgenerierung, Rohstoffe, Rohre, Inventar und Aufdecken |
| `Action.cpp/.hpp` | Dispatcher und sämtliche mehrstufigen Spieleraktionen |
| `Math.cpp/.hpp` | Mausmenüs, Bewegung, Animation, Koordinaten, Dreieckstests und Linienprüfung |
| `Routing.cpp/.hpp` | Routenmarkierung, Pfadfindung, Routenkürzung und kurze Aktionsrouten |
| `Renderer.cpp/.hpp` | Surfaces, Landschaft/Objekte/Figur/Panel, Bitmap-Schrift, Papier, Schatzkarte, Logo und Abspann |
| `Direct.cpp/.hpp` | DirectDraw-Initialisierung sowie Maus- und Tastatur-Polling |
| `Sound.cpp/.hpp` | Audiopuffer und -player, Start/Stopp und Loop-Verhalten |
| `State.hpp`, `Menu.hpp` | Zustands- und Menü-Enums |
| `Schiffbruch.rc`, `resource.h` | Deutsche Texte, Bitmap-Ressourcen und Resource-IDs |
| `ddutil.cpp/.h` | DirectDraw-Hilfsfunktionen für BMP/Palette/Color Key; keine Spielmechanik |
| `bin/images/*`, `bin/sounds/*` | Unveränderte Originalgrafiken und Originalsounds |

## Spielschleife und Timing

`Application::run()` pollt Ereignisse. Die äußere Schleife wartet auf mehr als 1000 ms. Ihre innere `while(true)`-Schleife wird im normalen Spielzustand nicht regulär verlassen. `Bild` erhöht sich pro Durchlauf. Alle fünf Sekunden wird `LastBild` ganzzahlig mit `(LastBild + Bild / 5) / 2` geglättet; bei null wird er 50. Animationen benutzen `LastBild / Geschwindigkeit` als Frame-Intervall. Es existiert also keine saubere feste Tickrate, sondern eine messende, möglichst schnelle Schleife mit DirectDraw-Flip.

Zustände: `LOGO` (Logo/Sound, Escape/Enter/Space startet `NeuesSpiel(false)`), `INTRO` und `RESCUED` (Animationen, Aktions-Dispatcher, `ZeigeIntro`), `GAME` (Special Buttons, Maus, Tastatur, Scrollgrenzen, Animationen, Aktionen, `Zeige`) und `OUTRO` (`AbspannCalc`, `ZeigeAbspann`). Bei `Stunden >= 12`, `Minuten != 0` erzwingt die Schleife `DAY_END`.

Die Spielzeit ist keine Wallclock: `World::AddTime(h,m)` wird von Bewegungen und Aktionen aufgerufen. Intern endet ein Tag bei 12 und beginnt bei 0; die Anzeige addiert 6 Stunden. Bewegung kostet abhängig von `LaufZeit` fünf Minuten pro Kachel (Boot: drei), zusätzlich je einen Wasser- und Nahrungspunkt.

## Eingabe

- Linksklick auf eine entdeckte Kachel berechnet und markiert eine Route; erneuter Klick auf dasselbe Ziel startet die Bewegung.
- Rechte Maustaste gehalten scrollt; Pfeiltasten scrollen um 10 Pixel pro Abfrage.
- Das Panel enthält Aktions-, Bau- und Inventarmenü sowie sämtliche Originalaktionen, Weiter/Stop, An-/Ablegen, Gitter, Animation, Sound, Neu, Tag neu und Beenden.
- Zwei nacheinander angeklickte Inventargegenstände werden in `World::CheckBenutze()` kombiniert.
- Escape: Intro/Logo/Rettung/Abspann überspringen beziehungsweise im Spiel Beenden-Dialog; Enter/Space ebenfalls in Nicht-Spiel-Zuständen. F11: Neustart; G: Gitter; A: Animation; S: Sound; F4: natives Fenster schließen.
- Papiertexte blockieren die übrige Mausbearbeitung. `/d` erzeugt Ja/Nein-Flächen; andere Texte werden durch Klick geschlossen.

## Rendering und Sound

Die native Auflösung ist **1280×720**, Kacheln sind **54×44**, die Karte **60×60**. Isometrische Koordinaten und 13 Kachelformen stehen in `Math::CalcKoor()` und `EckKoor`. `lpDDSScape` ist 3360×1700; Minimap und Schatzkarte haben eigene Surfaces.

`Renderer::Zeige()` zeichnet Kameraausschnitt, Markierungen, Objekte und Figur in Originalreihenfolge, danach Minimap/Panel, Statusbalken, Zeit, Papier und Bitmap-Text. Magenta `(255,0,255)` ist meist der transparente Color Key, bei Credits Schwarz. `ZeichneBilder()` wählt Animationsphasen vertikal aus den BMP-Atlanten. `DrawString()` benutzt `Schrift1.BMP` (20×20, Abstand 13) und `Schrift2.BMP` (10×15, Abstand 10), keine Systemschrift. `DrawText()` übernimmt Umbruch sowie `/a`, `/b`, `/c`, `/d` und `/z`. `Fade()` verändert getrennt die RGB-Gamma-Rampen. Nachts wird die Szene schwarz übermalt; nur Papier und Text bleiben sichtbar.

`Game::InitWaves()` weist 25 Sound-IDs Dateiname, Lautstärke und Loop-Flag zu und lädt sie. `PlaySound()` startet nicht erneut, solange der Sound spielt; der übergebene `Volume`-Parameter wird im aktuellen Original nicht angewendet, stattdessen gilt `Wav[Sound].Volume`. Objekte und Figur lösen ihre `Bmp[].Sound`-ID positionsabhängig aus.

## Speichern, Laden und Zufall

`Game::SaveGame()` schreibt binär nach `save.dat`: komplettes `Scape`, `Guy`, `BootsFahrt`, `Camera`, `Chance`, `Gitter`, `HauptMenue`, `LAnimation`, `Minuten`, `ScapeGrenze`, `SchatzPos`, `Spielzustand`, `Stunden`, `Tag`, `TextBereich`, `SchatzGef` sowie für jedes Bild `Animation`, `Phase` und `First`. Gespeichert wird nach dem Intro, morgens und beim Beenden unter den im Aktionscode stehenden Bedingungen (Gesundheit über 10). `LoadGame()` liest dieselbe Reihenfolge. Route, Zufallsgeneratorzustand und gerenderte Schatzkarte werden nicht serialisiert; `NeuesSpiel()` erzeugt die Schatzkarte nach dem Laden erneut.

Die Referenz benutzt Windows-C-`srand(time(nullptr))` und `rand()`. Kartencomputing, Meer, Flusslauf, Bäume, Wrack, Schatzposition, Suchergebnisse und Rettungswürfe konsumieren die Folge in fester Aufrufreihenfolge. Der Webport verwendet deshalb nicht `Math.random()`, sondern den MSVC-LCG (`214013`, `2531011`, Ausgabe `(state >> 16) & 0x7fff`) mit Unix-Zeit in Sekunden als Seed.

## Spielmechaniken

- **Insel:** `Compute(200,600)` erzeugt bis zu 1000 Versuche eine Insel anhand der 13×4×13-Tabelle `Vierecke`; `Meer()` bestimmt Meer, Strand und Treibsand; `Fluss()` sucht den längsten gültigen von bis zu 1000 Versuchen; `Baeume(30)` verteilt Bäume/Büsche und erzwingt mindestens einen großen Baum; `Piratenwrack()` und `Schatz()` setzen Wrack und Schatz.
- **Bedürfnisse:** Wasser, Nahrung und Gesundheit liegen zwischen 0 und 100. `AddTime()` verändert Gesundheit aus der Abweichung beider Werte von 50, lässt Feuer ausgehen und Felder/Büsche reifen. Bei Gesundheit 0 folgt `DEATH`.
- **Rettung:** `Chance` wird durch Feuer, SOS und Ausschau verändert. Pro Spielminute erfolgt der Würfelwurf `rand() % int(1 / (Chance / 72000)) == 1`; Ausschau wird beim erzwungenen Tagesende wieder abgezogen.
- **Sammeln/Jagen:** Suchen liefert standortabhängig Steine, Äste, Blätter oder Lianen; Wracks liefern Fernrohr/Hammer beziehungsweise Schatzkarte/Schaufel. Fällen, Angeln, Essen, Trinken und Schleuder verändern Ressourcen und Zeit wie im Aktionscode.
- **Inventar:** Stein+Ast ergibt zuerst Axt, danach Egge; Ast+Liane ergibt Angel; Stein+Liane ergibt Steinschleuder. Maximalwerte und vorhandene Werkzeuge werden exakt geprüft.
- **Bauen:** Feld, Zelt, Boot, Rohr, SOS, Feuerstelle und Baumhaus-Stufen 1–3 besitzen eigene Rohstoffkosten, `AkAnzahl`, Positionsfolgen, Animationszustände und Hilfetexte. `CheckRohstoff()` verteilt die benötigten Rohstoffe ganzzahlig auf die Schritte.
- **Rohre:** `FillRohr()` und rekursives `CheckRohr()` schalten Schleusen, Wasserphase und feuchte Wiesen um; Felder auf wieder trockenem Land werden entfernt.
- **Boot:** An- und Ablegen verändert Position, Objekt und sämtliche `Begehbar`-Flags durch `ChangeBootsFahrt()`; Nachts auf dem Boot führt zum Tod.
- **Tag/Nacht:** `day_end()` sucht Zelt/Baumhaus in ursprünglicher Nachbarschaftsreihenfolge, blendet stufenweise ab, wendet Gesundheitswerte an und speichert morgens. `sleep()` bietet den separaten einstündigen Schlafablauf.
- **Schatz/Rettung/Abspann:** Schatzgrabung vergleicht Position und `SchatzGef`; Rettung durchläuft Schiff, Schwimmen und Ausbooten; danach laufen die originalen Credit-Sequenzen und die Figur-Animation.

## Zu erhaltende Original-Eigenheiten

Der Port „repariert“ keine auffälligen Stellen: dazu gehören die Precedence in `ZeichneObjekte()`, die wiederverwendete Schleifenvariable `m` in `Fluss()`, der Komma-Ausdruck bei `x0 , y0 , ... = -1`, ganzzahlige Divisionen und das Macro `ROUND`, die nicht angewandte `PlaySound`-Lautstärke sowie unveränderte Texte und Ressourcenpositionen. Wo das Verhalten von Undefined Behavior oder direkter Speicherhardware abhängt, wird die nächstliegende deterministische Canvas-Entsprechung gewählt und in `ABWEICHUNGEN.md` offengelegt.

