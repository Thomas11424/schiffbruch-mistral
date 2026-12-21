# Portierungsplan

## Architektur

`web/` wird ein statisches HTML5-Canvas-Projekt ohne Framework, Paketinstallation oder notwendige Kompilierung. Klassische Scripts teilen bewusst die ursprünglichen globalen Namen; die Namespace-Objekte `Game`, `World`, `Action`, `Math`, `Routing`, `Renderer`, `Direct` und `Sound` entsprechen den C++-Namespaces. `index.html` lädt die Scripts in Abhängigkeitsreihenfolge. Alle Spielregeln bleiben in den jeweils gleich benannten Funktionen.

| Originaldatei/-funktion | Webdatei/-funktion |
|---|---|
| `constants.hpp` | `js/constants.js`: identische Konstanten, Tile-/Textfield-/Resource-IDs; `State`, `Menu`, `Action`- und `Sound`-Enums |
| `types.hpp`, `globals.cpp`, `extern.hpp` | `js/globals.js`: `RECT`, `ZWEID`, `GUY`, `BMP`, `SCAPE`, Arrays und globale Variablen |
| `Schiffbruch.rc`, `resource.h` | `js/strings.js`: numerische IDs und unveränderte UTF-8-Texte als Unicode; `LoadString(id)` |
| `Application.cpp::run/process_events` | `js/application.js`: `Application.run()`, Zustands-Dispatcher, Frame-Zähler und `LastBild` |
| `Direct.cpp::InitDDraw` | `js/direct.js` + `js/surface.js`: Canvas-Surfaces, BMP-Lader, Color Keys, `Blitten`-Hilfen |
| `Direct.cpp::CheckMouse/CheckKey/Reset` | `js/direct.js`: `Direct.CheckMouse()`, `Direct.CheckKey()`, `Direct.Reset()` mit denselben Flanken und Tasten |
| `Sound.cpp`, `Game.cpp::InitWaves` | `js/sound.js`, `js/game.js`: `Sound.Init/LoadSound/PlaySound/StopSound`, `Game.InitWaves()` und originale WAV-Zuordnung |
| `Game.cpp::InitStructs` | `js/game.js`: `Game.InitStructs()` mit allen Bildrechtecken, Phasen, Geschwindigkeiten, Sounds und Rohstoffen |
| `Game.cpp::NeuesSpiel` | `js/game_state.js`: `Game.NeuesSpiel(neu)` in Originalreihenfolge |
| `Game.cpp::SaveGame/LoadGame` | `js/game_state.js`: gleiche Felder, JSON in `localStorage` statt Binärdatei |
| `World.cpp` | `js/world.js`: übrige Weltlogik; `js/world_render.js`: `Generate` und `Schatz` mit Canvas-Pixelzugriff |
| `Action.cpp` | `js/action.js`: `Action.handler` und alle 30 Aktionsfunktionen mit unveränderten `AkNummer`-Sprüngen |
| `Math.cpp` | `js/math.js`: `Math.MouseInSpielflaeche`, `MouseInPanel`, `InDreieck`, `InRect`, `CalcGuyKoor`, `CalcKoor`, `LineIntersect`, `CalcRect`, `ButtAniAus`, `AbspannCalc`, `Animationen` |
| `Routing.cpp` | `js/routing.js`: `Routing.MarkRoute`, `FindTheWay`, `RotateRight`, `CheckRoute`, `SortRoute`, `ShortRoute` |
| `Renderer.cpp` | `js/renderer_core.js`, `renderer_panel.js`, `renderer_views.js`: alle `Renderer.*`-Funktionen; DirectDraw-Blitts durch `Surface` und Canvas `drawImage` |
| `ddutil.cpp` | `js/surface.js`: BMP laden, Magenta-/Schwarz-Color-Key, Pixelzugriff; keine Windows-Abhängigkeit |
| `bin/images/*` | `assets/images/*`: byteidentische Kopie, keine Konvertierung |
| `bin/sounds/*` | `assets/sounds/*`: byteidentische Kopie, keine Konvertierung |

## Umsetzungsschritte

1. **Grundgerüst und Daten:** Constants, Strukturen, globale Arrays, Strings und unveränderte Assets.
2. **Plattformadapter:** Surface/Canvas inklusive Clipping, Skalierung und Transparenz; Audio; Maus-/Tastatur-Polling; MSVC-kompatibler Zufallsgenerator.
3. **Logik wörtlich übersetzen:** zuerst `InitStructs`, `World`, `Action`, `Math` und `Routing`; danach `Game` und `Renderer`. Keine Umbenennung von spiellogischen Funktionen, Variablen oder Konstanten.
4. **Zahlen-semantik:** Helfer `i16`, `i32`, `idiv`, `f32` und `ROUND` für C++-`short`, Integer-Division, Float und das originale Rundungsmacro. Strukturzuweisungen werden kopiert statt referenziert.
5. **Prüfen:** Syntaxcheck aller Scripts, deterministische Unit-Tests für RNG, Zeit/Ressourcen, Koordinaten, Dreieck/Rechteck, Routen und Inventar; anschließend Browser-Smoke-Test über Port 8001 mit Konsolen- und Screenshotprüfung.
6. **Dokumentation:** `README.md` mit Start, Steuerung, Lizenz und Testcheckliste; `ABWEICHUNGEN.md` mit jeder technischen Abweichung und Begründung.

## Bewusst nicht verändert

Keine neuen Gameplay-Funktionen, keine geänderten Kosten oder Wahrscheinlichkeiten, keine „Korrektur“ von Originalfehlern, keine ersetzenden Grafiken/Schriften/Sounds und keine andere Kartenauflösung. Browser-bedingte Unterschiede werden nicht stillschweigend als Gameplay-Änderung ausgegeben, sondern dokumentiert.
