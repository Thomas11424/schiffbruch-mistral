var Schrittx = 0, Schritty = 0;
var GuyPosScreenStart = new ZWEID();
function MouseInSpielflaeche(Button, Push, xDiff, yDiff) {
    Button = i16(Button);
    Push = i16(Push);
    xDiff = i16(xDiff);
    yDiff = i16(yDiff);
        let Text = "", TextTmp = ""; // Text für Infoleiste

        // Info anzeigen
        let Erg = Renderer.GetKachel((MousePosition.x + Camera.x), (MousePosition.y + Camera.y)); // Die angeklickte Kachel
        if (Erg.x != -1 && Erg.y != -1 && Scape[Erg.x][Erg.y].Entdeckt)
        {
            Text = LoadString(45 + Scape[Erg.x][Erg.y].Art);
            if ((Scape[Erg.x][Erg.y].Objekt != -1) && (Scape[Erg.x][Erg.y].Objekt != MEERWELLEN))
            {
                TextTmp = LoadString(MIT);
                (Text += " ");
                (Text += TextTmp);
                (Text += " ");

                if ((Scape[Erg.x][Erg.y].Objekt >= BAUM1) && (Scape[Erg.x][Erg.y].Objekt <= BAUM4))
                TextTmp = LoadString(BAUMTEXT);
                else if ((Scape[Erg.x][Erg.y].Objekt >= FLUSS1) && (Scape[Erg.x][Erg.y].Objekt <= SCHLEUSE6))
                TextTmp = LoadString(FLUSSTEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == BUSCH)
                TextTmp = LoadString(BUSCHTEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == ZELT)
                TextTmp = LoadString(ZELTTEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == FELD)
                TextTmp = LoadString(FELDTEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == BOOT)
                TextTmp = LoadString(BOOTTEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == ROHR)
                TextTmp = LoadString(ROHRTEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == SOS)
                TextTmp = LoadString(SOSTEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == HAUS1)
                TextTmp = LoadString(HAUS1TEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == HAUS2)
                TextTmp = LoadString(HAUS2TEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == HAUS3)
                TextTmp = LoadString(HAUS3TEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == BAUMGROSS)
                TextTmp = LoadString(BAUMGROSSTEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == FEUERSTELLE)
                TextTmp = LoadString(FEUERSTELLETEXT);
                else if (Scape[Erg.x][Erg.y].Objekt == FEUER)
                TextTmp = LoadString(FEUERTEXT);
                else if ((Scape[Erg.x][Erg.y].Objekt == WRACK) || (Scape[Erg.x][Erg.y].Objekt == WRACK2))
                TextTmp = LoadString(WRACKTEXT);
                (Text += TextTmp);

                if ((Scape[Erg.x][Erg.y].Objekt >= FELD) &&
                    (Scape[Erg.x][Erg.y].Objekt <= FEUERSTELLE))
                {
                    // Baufortschrittanzeigen
                    (Text += " ");
                    (Text += "(");
                    (TextTmp = i32((Scape[Erg.x][Erg.y].AkNummer * 100) / Bmp[Scape[Erg.x][Erg.y].Objekt].AkAnzahl).toString());
                    (Text += TextTmp);
                    (Text += "%");
                    (Text += ")");
                    // benötigte Rohstoffe anzeigen
                    World.MakeRohString(Erg.x, Erg.y, -1);
                    (Text += RohString);
                }
            }
            TextBereich[TXTTEXTFELD].Aktiv = true;
            Renderer.DrawString(Text, i16(TextBereich[TXTTEXTFELD].rcText.left),
                                 i16(TextBereich[TXTTEXTFELD].rcText.top), 2);
        }

        // rechte Maustastescrollen
        if ((Button == 1) && (Push == 0))
        {
            Camera.x += xDiff;
            Camera.y += yDiff;
            CursorTyp = CURICHTUNG;
        }

        // Wenn Maustaste gedrückt wird
        if ((Button == 0) && (Push == 1))
        {
            if ((Erg.x != -1) && (Erg.y != -1) &&
                (Scape[Erg.x][Erg.y].Entdeckt) && (!Guy.Aktiv) &&
                ((Erg.x != Guy.Pos.x) || (Erg.y != Guy.Pos.y)) &&
                (Erg.x > 0) && (Erg.x < MAXXKACH - 1) &&
                (Erg.y > 0) && (Erg.y < MAXYKACH - 1))
            {
                // Klicksound abspielen
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Erg.x == RouteZiel.x) && (Erg.y == RouteZiel.y))
                {
                    Routing.MarkRoute(false);
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.Aktiv = true;
                    RoutePunkt = -1;
                    Steps = 0;
                    Step = 0;
                }
                else
                {
                    Routing.MarkRoute(false);
                    RouteStart.x = Guy.Pos.x;
                    RouteStart.y = Guy.Pos.y;
                    RouteZiel.x = Erg.x;
                    RouteZiel.y = Erg.y;
                    if (Routing.FindTheWay()) Routing.MarkRoute(true);
                    else // Wenn keine Route gefunden
                    {
                        RouteStart.x = -1;
                        RouteStart.y = -1;
                        RouteZiel.x = -1;
                        RouteZiel.y = -1;
                        MessageBeep();
                    }
                }
            }
            else Sound.PlaySound(Sound.CLICK, 100);
        }
    
}

function MouseInPanel(Button, Push) {
    Button = i16(Button);
    Push = i16(Push);
        // wenn die Maus in der Minimap ist ->
        if ((InRect(MousePosition.x, MousePosition.y, rcKarte)) && (Button == 0) && (Push != -1))
        {
            // Mauskoordinaten in Minimap
            let mx = i16(MousePosition.x - i16(rcKarte.left));
            let my = i16(MousePosition.y - i16(rcKarte.top));
            Camera.x = ((idiv(KXPIXEL, 4)) * (mx - my) + MAXXKACH * idiv(KXPIXEL, 2))
                - i16((rcSpielflaeche.right - rcSpielflaeche.left) / 2);
            Camera.y = ((idiv(KXPIXEL, 7)) * (my + mx))
                - i16((rcSpielflaeche.bottom - rcSpielflaeche.top) / 2);
        }
        else if (InRect(MousePosition.x, MousePosition.y, Bmp[BUTTGITTER].rcDes))
        {
            if (Gitter) Renderer.DrawText(GITTERAUS, TXTTEXTFELD, 2);
            else Renderer.DrawText(GITTERAN, TXTTEXTFELD, 2);

            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Gitter = !Gitter;
                World.Generate();
            }
        }
        else if (InRect(MousePosition.x, MousePosition.y, Bmp[BUTTANIMATION].rcDes))
        {
            if (LAnimation) Renderer.DrawText(ANIMATIONAUS, TXTTEXTFELD, 2);
            else Renderer.DrawText(ANIMATIONAN, TXTTEXTFELD, 2);

            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                LAnimation = !LAnimation;
                World.Generate();
            }
        }
        else if (InRect(MousePosition.x, MousePosition.y, Bmp[BUTTSOUND].rcDes))
        {
            if (Soundzustand == 1) Renderer.DrawText(SOUNDAUS, TXTTEXTFELD, 2);
            else if (Soundzustand == 0) Renderer.DrawText(SOUNDAN, TXTTEXTFELD, 2);
            else Renderer.DrawText(KEINSOUND, TXTTEXTFELD, 2);

            if ((Button == 0) && (Push == 1))
            {
                if (Soundzustand == 1)
                {
                    for (let i = 1; i < Sound.COUNT; i++) Sound.StopSound(i);
                    Soundzustand = 0;
                }
                else if (Soundzustand == 0)
                {
                    Soundzustand = 1;
                    Sound.PlaySound(Sound.CLICK2, 100);
                }
                else Sound.PlaySound(Sound.CLICK, 100);
            }
        }
        else if (InRect(MousePosition.x, MousePosition.y, Bmp[BUTTBEENDEN].rcDes))
        {
            Renderer.DrawText(BEENDEN, TXTTEXTFELD, 2);
            Bmp[BUTTBEENDEN].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                Guy.Aktiv = false;
                Guy.Aktion = Action.QUIT;
            }
        }
        else if (InRect(MousePosition.x, MousePosition.y, Bmp[BUTTNEU].rcDes))
        {
            Renderer.DrawText(NEU, TXTTEXTFELD, 2);
            Bmp[BUTTNEU].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                Guy.Aktiv = false;
                Guy.Aktion = Action.RESTART;
            }
        }
        else if (InRect(MousePosition.x, MousePosition.y, Bmp[BUTTTAGNEU].rcDes))
        {
            Renderer.DrawText(TAGNEU2, TXTTEXTFELD, 2);
            Bmp[BUTTTAGNEU].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                Guy.Aktiv = false;
                Guy.Aktion = Action.DAY_RESTART;
            }
        }
        else if (InRect(MousePosition.x, MousePosition.y, Bmp[BUTTAKTION].rcDes))
        {
            if (HauptMenue == Menu.ACTION) Renderer.DrawText(MEAKTIONZU, TXTTEXTFELD, 2);
            else Renderer.DrawText(MEAKTIONAUF, TXTTEXTFELD, 2);
            Bmp[BUTTAKTION].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if (HauptMenue == Menu.ACTION) HauptMenue = Menu.NONE;
                else HauptMenue = Menu.ACTION;
            }
        }
        else if (InRect(MousePosition.x, MousePosition.y, Bmp[BUTTBAUEN].rcDes) &&
            (Bmp[BUTTBAUEN].Phase != -1))
        {
            if (HauptMenue == Menu.BUILD) Renderer.DrawText(MEBAUENZU, TXTTEXTFELD, 2);
            else Renderer.DrawText(MEBAUENAUF, TXTTEXTFELD, 2);
            Bmp[BUTTBAUEN].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if (HauptMenue == Menu.BUILD) HauptMenue = Menu.NONE;
                else HauptMenue = Menu.BUILD;
            }
        }
        else if (InRect(MousePosition.x, MousePosition.y, Bmp[BUTTINVENTAR].rcDes))
        {
            if (HauptMenue == Menu.INVENTORY) Renderer.DrawText(MEINVENTARZU, TXTTEXTFELD, 2);
            else Renderer.DrawText(MEINVENTARAUF, TXTTEXTFELD, 2);
            Bmp[BUTTINVENTAR].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if (HauptMenue == Menu.INVENTORY) HauptMenue = Menu.NONE;
                else HauptMenue = Menu.INVENTORY;
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTWEITER].rcDes)) &&
            (Bmp[BUTTWEITER].Phase != -1))
        {
            Renderer.DrawText(WEITER, TXTTEXTFELD, 2);

            Bmp[BUTTWEITER].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Bmp[BUTTSTOP].Phase = 0;
                Routing.MarkRoute(false);
                RouteZiel.x = -1;
                RouteZiel.y = -1;
                Guy.PosAlt.assign(Guy.PosScreen);
                Routing.ShortRoute(Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.x,
                                    Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.y);
                switch (Scape[Guy.Pos.x][Guy.Pos.y].Objekt)
                {
                case ZELT: Guy.Aktion = Action.TENT;
                    break;
                case FELD: Guy.Aktion = Action.FIELD;
                    break;
                case BOOT: Guy.Aktion = Action.BOAT;
                    break;
                case ROHR: Guy.Aktion = Action.PIPE;
                    break;
                case SOS: Guy.Aktion = Action.SOS_SIGN;
                    break;
                case HAUS1: Guy.Aktion = Action.HOUSE1;
                    break;
                case HAUS2: Guy.Aktion = Action.HOUSE2;
                    break;
                case HAUS3: Guy.Aktion = Action.HOUSE3;
                    break;
                case FEUERSTELLE: Guy.Aktion = Action.FIREPLACE;
                    break;
                }
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTSTOP].rcDes)) &&
            (Bmp[BUTTSTOP].Phase != -1))
        {
            Renderer.DrawText(STOP, TXTTEXTFELD, 2);

            Bmp[BUTTSTOP].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                Guy.Aktion = Action.CANCEL;
                Bmp[BUTTSTOP].Phase = -1;
            }
        }

        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTABLEGEN].rcDes)) &&
            (Bmp[BUTTABLEGEN].Phase != -1))
        {
            Renderer.DrawText(BEGINNABLEGEN, TXTTEXTFELD, 2);
            Bmp[BUTTABLEGEN].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                if (Scape[Guy.Pos.x][Guy.Pos.y].Art != 1) Guy.Aktion = Action.UNDOCK;
                else Guy.Aktion = Action.DOCK;
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTSUCHEN].rcDes)) &&
            (HauptMenue == Menu.ACTION) && (Bmp[BUTTSUCHEN].Phase != -1))
        {
            Renderer.DrawText(BEGINNSUCHEN, TXTTEXTFELD, 2);
            Bmp[BUTTSUCHEN].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                Guy.Aktion = Action.SEARCH;
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTESSEN].rcDes)) &&
            (HauptMenue == Menu.ACTION) && (Bmp[BUTTESSEN].Phase != -1))
        {
            Renderer.DrawText(BEGINNESSEN, TXTTEXTFELD, 2);
            Bmp[BUTTESSEN].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                if (((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == BUSCH) ||
                        (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == FELD)) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Phase == Bmp[Scape[Guy.Pos.x][Guy.Pos.y].Objekt].Anzahl - 1))
                    Guy.Aktion = Action.EAT;
                else if (((Scape[Guy.Pos.x][Guy.Pos.y].Objekt >= FLUSS1) &&
                        (Scape[Guy.Pos.x][Guy.Pos.y].Objekt <= SCHLEUSE6)) ||
                    ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == ROHR) &&
                        (Scape[Guy.Pos.x][Guy.Pos.y].Phase == 1)))
                    Guy.Aktion = Action.DRINK;
                else PapierText = Renderer.DrawText(KEINESSENTRINKEN, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTSCHLAFEN].rcDes)) &&
            (HauptMenue == Menu.ACTION) && (Bmp[BUTTSCHLAFEN].Phase != -1))
        {
            Renderer.DrawText(BEGINNSCHLAFEN, TXTTEXTFELD, 2);
            Bmp[BUTTSCHLAFEN].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if (Scape[Guy.Pos.x][Guy.Pos.y].Art != 1)
                {
                    Guy.AkNummer = 0;
                    Guy.Aktion = Action.SLEEP;
                }
                else PapierText = Renderer.DrawText(NICHTAUFWASSERSCHLAFEN, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTFAELLEN].rcDes)) &&
            (HauptMenue == Menu.ACTION) && (Bmp[BUTTFAELLEN].Phase != -1))
        {
            Renderer.DrawText(BEGINNFAELLEN, TXTTEXTFELD, 2);
            Bmp[BUTTFAELLEN].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                if (Guy.Inventar[ROHSTAMM] <= 10)
                {
                    if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt >= BAUM1) &&
                        (Scape[Guy.Pos.x][Guy.Pos.y].Objekt <= BAUM4))
                    {
                        Guy.Aktion = Action.LOG;
                    }
                    else if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == BAUMGROSS) ||
                        ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt >= HAUS1) &&
                            (Scape[Guy.Pos.x][Guy.Pos.y].Objekt <= HAUS3)))
                        PapierText = Renderer.DrawText(BAUMZUGROSS, TXTPAPIER, 1);
                    else PapierText = Renderer.DrawText(KEINBAUM, TXTPAPIER, 1);
                }
                else PapierText = Renderer.DrawText(ROHSTAMMZUVIEL, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTANGELN].rcDes)) &&
            (HauptMenue == Menu.ACTION) && (Bmp[BUTTANGELN].Phase != -1))
        {
            Renderer.DrawText(BEGINNANGELN, TXTTEXTFELD, 2);
            Bmp[BUTTANGELN].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                if (((Scape[Guy.Pos.x][Guy.Pos.y].Objekt >= FLUSS1) &&
                        (Scape[Guy.Pos.x][Guy.Pos.y].Objekt <= SCHLEUSE6)) ||
                    (BootsFahrt))
                    Guy.Aktion = Action.FISH;
                else PapierText = Renderer.DrawText(KEINWASSER, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTANZUENDEN].rcDes)) &&
            (HauptMenue == Menu.ACTION) && (Bmp[BUTTANZUENDEN].Phase != -1))
        {
            Renderer.DrawText(BEGINNANZUENDEN, TXTTEXTFELD, 2);
            Bmp[BUTTANZUENDEN].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == FEUERSTELLE) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Phase < Bmp[Scape[Guy.Pos.x][Guy.Pos.y].Objekt].Anzahl))
                    Guy.Aktion = Action.LIGHT;
                else PapierText = Renderer.DrawText(KEINEFEUERST, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTAUSSCHAU].rcDes)) &&
            (HauptMenue == Menu.ACTION) && (Bmp[BUTTAUSSCHAU].Phase != -1))
        {
            Renderer.DrawText(BEGINNAUSSCHAU, TXTTEXTFELD, 2);
            Bmp[BUTTAUSSCHAU].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                if (Scape[Guy.Pos.x][Guy.Pos.y].Art != 1)
                {
                    Guy.AkNummer = 0;
                    Guy.Aktion = Action.LOOKOUT;
                }
                else PapierText = Renderer.DrawText(WELLENZUHOCH, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTSCHATZ].rcDes)) &&
            (HauptMenue == Menu.ACTION) && (Bmp[BUTTSCHATZ].Phase != -1))
        {
            Renderer.DrawText(BEGINNSCHATZ, TXTTEXTFELD, 2);
            Bmp[BUTTSCHATZ].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Art != 1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Typ == 0) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == -1))
                {
                    Guy.AkNummer = 0;
                    Guy.Aktion = Action.TREASURE;
                }
                else PapierText = Renderer.DrawText(GRABENBEDINGUNGEN, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTSCHLEUDER].rcDes)) &&
            (HauptMenue == Menu.ACTION) && (Bmp[BUTTSCHLEUDER].Phase != -1))
        {
            Renderer.DrawText(BEGINNSCHLEUDER, TXTTEXTFELD, 2);
            Bmp[BUTTSCHLEUDER].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Guy.AkNummer = 0;
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt >= BAUM1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt <= BAUM4))
                {
                    Guy.AkNummer = 0;
                    Guy.Aktion = Action.SLINGSHOT;
                }
                else if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == BAUMGROSS) ||
                    ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt >= HAUS1) &&
                        (Scape[Guy.Pos.x][Guy.Pos.y].Objekt <= HAUS3)))
                    PapierText = Renderer.DrawText(BAUMZUGROSS, TXTPAPIER, 1);
                else PapierText = Renderer.DrawText(KEINVOGEL, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTSCHATZKARTE].rcDes)) &&
            (HauptMenue == Menu.ACTION) && (Bmp[BUTTSCHATZKARTE].Phase != -1))
        {
            Renderer.DrawText(BEGINNSCHATZKARTE, TXTTEXTFELD, 2);
            Bmp[BUTTSCHATZKARTE].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                Renderer.DrawSchatzkarte();
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTFELD].rcDes)) &&
            (HauptMenue == Menu.BUILD) && (Bmp[BUTTFELD].Phase != -1))
        {
            StdString = LoadString(BEGINNFELD);
            World.MakeRohString(-1, -1, FELD);
            (StdString += RohString);
            TextBereich[TXTTEXTFELD].Aktiv = true;
            Renderer.DrawString(StdString, i16(TextBereich[TXTTEXTFELD].rcText.left),
                                 i16(TextBereich[TXTTEXTFELD].rcText.top), 2);

            Bmp[BUTTFELD].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Typ == 0) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Art == 4))
                {
                    Scape[Guy.Pos.x][Guy.Pos.y].AkNummer = 0;
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.Aktion = Action.FIELD;
                }
                else if ((Bmp[BUTTWEITER].Phase != -1) && (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == FELD))
                {
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.PosAlt.assign(Guy.PosScreen);
                    Routing.ShortRoute(Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.x,
                                        Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.y);
                    Guy.Aktion = Action.FIELD;
                }
                else PapierText = Renderer.DrawText(FELDBEDINGUNGEN, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTZELT].rcDes)) &&
            (HauptMenue == Menu.BUILD) && (Bmp[BUTTZELT].Phase != -1))
        {
            StdString = LoadString(BEGINNZELT);
            World.MakeRohString(-1, -1, ZELT);
            (StdString += RohString);
            TextBereich[TXTTEXTFELD].Aktiv = true;
            Renderer.DrawString(StdString, i16(TextBereich[TXTTEXTFELD].rcText.left),
                                 i16(TextBereich[TXTTEXTFELD].rcText.top), 2);

            Bmp[BUTTZELT].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Typ == 0) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Art != -1))
                {
                    Scape[Guy.Pos.x][Guy.Pos.y].AkNummer = 0;
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.Aktion = Action.TENT;
                }
                else if ((Bmp[BUTTWEITER].Phase != -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == ZELT))
                {
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.PosAlt.assign(Guy.PosScreen);
                    Routing.ShortRoute(Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.x,
                                        Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.y);
                    Guy.Aktion = Action.TENT;
                }
                else PapierText = Renderer.DrawText(ZELTBEDINGUNGEN, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTBOOT].rcDes)) &&
            (HauptMenue == Menu.BUILD) && (Bmp[BUTTBOOT].Phase != -1))
        {
            StdString = LoadString(BEGINNBOOT);
            World.MakeRohString(-1, -1, BOOT);
            (StdString += RohString);
            TextBereich[TXTTEXTFELD].Aktiv = true;
            Renderer.DrawString(StdString, i16(TextBereich[TXTTEXTFELD].rcText.left),
                                 i16(TextBereich[TXTTEXTFELD].rcText.top), 2);

            Bmp[BUTTBOOT].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Art == 2) &&
                    ((Scape[Guy.Pos.x - 1][Guy.Pos.y].Art == 1) ||
                        (Scape[Guy.Pos.x][Guy.Pos.y - 1].Art == 1) ||
                        (Scape[Guy.Pos.x + 1][Guy.Pos.y].Art == 1) ||
                        (Scape[Guy.Pos.x][Guy.Pos.y + 1].Art == 1)))
                {
                    Scape[Guy.Pos.x][Guy.Pos.y].AkNummer = 0;
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.Aktion = Action.BOAT;
                }
                else if ((Bmp[BUTTWEITER].Phase != -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == BOOT))
                {
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.PosAlt.assign(Guy.PosScreen);
                    Routing.ShortRoute(Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.x,
                                        Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.y);
                    Guy.Aktion = Action.BOAT;
                }
                else PapierText = Renderer.DrawText(BOOTBEDINGUNGEN, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTROHR].rcDes)) &&
            (HauptMenue == Menu.BUILD) && (Bmp[BUTTROHR].Phase != -1))
        {
            StdString = LoadString(BEGINNROHR);
            World.MakeRohString(-1, -1, ROHR);
            (StdString += RohString);
            TextBereich[TXTTEXTFELD].Aktiv = true;
            Renderer.DrawString(StdString, i16(TextBereich[TXTTEXTFELD].rcText.left),
                                 i16(TextBereich[TXTTEXTFELD].rcText.top), 2);

            Bmp[BUTTROHR].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Typ == 0))
                {
                    Scape[Guy.Pos.x][Guy.Pos.y].AkNummer = 0;
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.Aktion = Action.PIPE;
                }
                else if ((Bmp[BUTTWEITER].Phase != -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == ROHR))
                {
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.PosAlt.assign(Guy.PosScreen);
                    Routing.ShortRoute(Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.x,
                                        Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.y);
                    Guy.Aktion = Action.PIPE;
                }
                else PapierText = Renderer.DrawText(ROHRBEDINGUNGEN, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTSOS].rcDes)) &&
            (HauptMenue == Menu.BUILD) && (Bmp[BUTTSOS].Phase != -1))
        {
            StdString = LoadString(BEGINNSOS);
            World.MakeRohString(-1, -1, SOS);
            (StdString += RohString);
            TextBereich[TXTTEXTFELD].Aktiv = true;
            Renderer.DrawString(StdString, i16(TextBereich[TXTTEXTFELD].rcText.left),
                                 i16(TextBereich[TXTTEXTFELD].rcText.top), 2);

            Bmp[BUTTSOS].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Typ == 0))
                {
                    Scape[Guy.Pos.x][Guy.Pos.y].AkNummer = 0;
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.Aktion = Action.SOS_SIGN;
                }
                else if ((Bmp[BUTTWEITER].Phase != -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == SOS))
                {
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.PosAlt.assign(Guy.PosScreen);
                    Routing.ShortRoute(Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.x,
                                        Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.y);
                    Guy.Aktion = Action.SOS_SIGN;
                }
                else PapierText = Renderer.DrawText(SOSBEDINGUNGEN, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTHAUS1].rcDes)) &&
            (HauptMenue == Menu.BUILD) && (Bmp[BUTTHAUS1].Phase != -1))
        {
            StdString = LoadString(BEGINNHAUS1);
            World.MakeRohString(-1, -1, HAUS1);
            (StdString += RohString);
            TextBereich[TXTTEXTFELD].Aktiv = true;
            Renderer.DrawString(StdString, i16(TextBereich[TXTTEXTFELD].rcText.left),
                                 i16(TextBereich[TXTTEXTFELD].rcText.top), 2);

            Bmp[BUTTHAUS1].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt >= BAUM1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt <= BAUM4))
                    PapierText = Renderer.DrawText(BAUMZUKLEIN, TXTPAPIER, 1);
                else if (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == BAUMGROSS)
                {
                    Scape[Guy.Pos.x][Guy.Pos.y].AkNummer = 0;
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.Aktion = Action.HOUSE1;
                }
                else if ((Bmp[BUTTWEITER].Phase != -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == HAUS1))
                {
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.PosAlt.assign(Guy.PosScreen);
                    Routing.ShortRoute(Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.x,
                                        Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.y);
                    Guy.Aktion = Action.HOUSE1;
                }
                else PapierText = Renderer.DrawText(GEGENDNICHT, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTHAUS2].rcDes)) &&
            (HauptMenue == Menu.BUILD) && (Bmp[BUTTHAUS2].Phase != -1))
        {
            StdString = LoadString(BEGINNHAUS2);
            World.MakeRohString(-1, -1, HAUS2);
            (StdString += RohString);
            TextBereich[TXTTEXTFELD].Aktiv = true;
            Renderer.DrawString(StdString, i16(TextBereich[TXTTEXTFELD].rcText.left),
                                 i16(TextBereich[TXTTEXTFELD].rcText.top), 2);

            Bmp[BUTTHAUS2].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt >= BAUM1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt <= BAUM4))
                    PapierText = Renderer.DrawText(BAUMZUKLEIN, TXTPAPIER, 1);
                else if (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == BAUMGROSS)
                    PapierText = Renderer.DrawText(NICHTOHNELEITER, TXTPAPIER, 1);
                else if (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == HAUS1)
                {
                    Scape[Guy.Pos.x][Guy.Pos.y].AkNummer = 0;
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.Aktion = Action.HOUSE2;
                }
                else if ((Bmp[BUTTWEITER].Phase != -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == HAUS2))
                {
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.PosAlt.assign(Guy.PosScreen);
                    Routing.ShortRoute(Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.x,
                                        Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.y);
                    Guy.Aktion = Action.HOUSE2;
                }
                else PapierText = Renderer.DrawText(GEGENDNICHT, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTHAUS3].rcDes)) &&
            (HauptMenue == Menu.BUILD) && (Bmp[BUTTHAUS3].Phase != -1))
        {
            StdString = LoadString(BEGINNHAUS3);
            World.MakeRohString(-1, -1, HAUS3);
            (StdString += RohString);
            TextBereich[TXTTEXTFELD].Aktiv = true;
            Renderer.DrawString(StdString, i16(TextBereich[TXTTEXTFELD].rcText.left),
                                 i16(TextBereich[TXTTEXTFELD].rcText.top), 2);

            Bmp[BUTTHAUS3].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt >= BAUM1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt <= BAUM4))
                    PapierText = Renderer.DrawText(BAUMZUKLEIN, TXTPAPIER, 1);
                else if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == BAUMGROSS) ||
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == HAUS1))
                    PapierText = Renderer.DrawText(NICHTOHNEPLATTFORM, TXTPAPIER, 1);
                else if (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == HAUS2)
                {
                    Scape[Guy.Pos.x][Guy.Pos.y].AkNummer = 0;
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.Aktion = Action.HOUSE3;
                }
                else if ((Bmp[BUTTWEITER].Phase != -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == HAUS3))
                {
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.PosAlt.assign(Guy.PosScreen);
                    Routing.ShortRoute(Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.x,
                                        Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.y);
                    Guy.Aktion = Action.HOUSE3;
                }
                else PapierText = Renderer.DrawText(GEGENDNICHT, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTFEUERST].rcDes)) &&
            (HauptMenue == Menu.BUILD) && (Bmp[BUTTFEUERST].Phase != -1))
        {
            StdString = LoadString(BEGINNFEUERSTELLE);
            World.MakeRohString(-1, -1, FEUERSTELLE);
            (StdString += RohString);
            TextBereich[TXTTEXTFELD].Aktiv = true;
            Renderer.DrawString(StdString, i16(TextBereich[TXTTEXTFELD].rcText.left),
                                 i16(TextBereich[TXTTEXTFELD].rcText.top), 2);

            Bmp[BUTTFEUERST].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt == -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Typ == 0))
                {
                    Scape[Guy.Pos.x][Guy.Pos.y].AkNummer = 0;
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.Aktion = Action.FIREPLACE;
                }
                else if ((Bmp[BUTTWEITER].Phase != -1) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt == FEUERSTELLE))
                {
                    Bmp[BUTTSTOP].Phase = 0;
                    Guy.PosAlt.assign(Guy.PosScreen);
                    Routing.ShortRoute(Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.x,
                                        Scape[Guy.Pos.x][Guy.Pos.y].GPosAlt.y);
                    Guy.Aktion = Action.FIREPLACE;
                }
                else PapierText = Renderer.DrawText(FEUERSTELLENBEDINGUNGEN, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[BUTTDESTROY].rcDes)) &&
            (HauptMenue == Menu.BUILD) && (Bmp[BUTTDESTROY].Phase != -1))
        {
            Renderer.DrawText(BEGINNDESTROY, TXTTEXTFELD, 2);
            Bmp[BUTTDESTROY].Animation = true;
            if ((Button == 0) && (Push == 1))
            {
                Sound.PlaySound(Sound.CLICK2, 100);
                if ((Scape[Guy.Pos.x][Guy.Pos.y].Objekt >= FELD) &&
                    (Scape[Guy.Pos.x][Guy.Pos.y].Objekt <= FEUERSTELLE))
                {
                    Guy.AkNummer = 0;
                    Guy.Aktion = Action.DESTROY;
                }
                else PapierText = Renderer.DrawText(KEINBAUWERK, TXTPAPIER, 1);
            }
        }
        else if ((InRect(MousePosition.x, MousePosition.y, Bmp[INVPAPIER].rcDes)) && (HauptMenue == Menu.INVENTORY))
        {
            for (let i = ROHAST; i <= ROHSCHLEUDER; i++)
            {
                if (InRect(MousePosition.x, MousePosition.y, Bmp[i].rcDes) && (Guy.Inventar[i] > 0))
                {
                    if ((Button == 0) && (Push == 1))
                    {
                        if (TwoClicks == -1)
                        {
                            CursorTyp = i;
                            TwoClicks = i;
                        }
                        else World.CheckBenutze(i);
                    }
                    switch (i)
                    {
                    case ROHAST: Renderer.DrawText(AST, TXTTEXTFELD, 2);
                        break;
                    case ROHSTEIN: Renderer.DrawText(STEIN, TXTTEXTFELD, 2);
                        break;
                    case ROHAXT: Renderer.DrawText(AXT, TXTTEXTFELD, 2);
                        break;
                    case ROHBLATT: Renderer.DrawText(BLATT, TXTTEXTFELD, 2);
                        break;
                    case ROHSTAMM: Renderer.DrawText(STAMM, TXTTEXTFELD, 2);
                        break;
                    case ROHEGGE: Renderer.DrawText(EGGE, TXTTEXTFELD, 2);
                        break;
                    case ROHLIANE: Renderer.DrawText(LIANE, TXTTEXTFELD, 2);
                        break;
                    case ROHANGEL: Renderer.DrawText(ANGEL, TXTTEXTFELD, 2);
                        break;
                    case ROHHAMMER: Renderer.DrawText(HAMMERTEXT, TXTTEXTFELD, 2);
                        break;
                    case ROHFERNROHR: Renderer.DrawText(FERNROHR, TXTTEXTFELD, 2);
                        break;
                    case ROHSTREICHHOLZ: Renderer.DrawText(STREICHHOLZ, TXTTEXTFELD, 2);
                        break;
                    case ROHSCHAUFEL: Renderer.DrawText(SCHAUFEL, TXTTEXTFELD, 2);
                        break;
                    case ROHKARTE: Renderer.DrawText(KARTE, TXTTEXTFELD, 2);
                        break;
                    case ROHSCHLEUDER: Renderer.DrawText(SCHLEUDER, TXTTEXTFELD, 2);
                        break;
                    }

                    break;
                }
            }
        }
        else if (InRect(MousePosition.x, MousePosition.y, TextBereich[TXTTAGESZEIT].rcText))
            Renderer.DrawText(SOSPAET, TXTTEXTFELD, 2);
        else if (InRect(MousePosition.x, MousePosition.y, TextBereich[TXTCHANCE].rcText))
            Renderer.DrawText(CHANCETEXT, TXTTEXTFELD, 2);
        else // TwoClicks löschen
        {
            if ((Button == 0) && (Push == 1)) Sound.PlaySound(Sound.CLICK, 100);
            TwoClicks = -1;
        }
    
}

function InDreieck(X, Y, X0, Y0, X1, Y1, X3, Y3) {
    X = i16(X);
    Y = i16(Y);
    X0 = i16(X0);
    Y0 = i16(Y0);
    X1 = i16(X1);
    Y1 = i16(Y1);
    X3 = i16(X3);
    Y3 = i16(Y3);
        let x = f32(f32(X));
        let y = f32(f32(Y));
        let x0 = f32(f32(X0));
        let y0 = f32(f32(Y0));
        let x1 = f32(f32(X1));
        let y1 = f32(f32(Y1));
        let x3 = f32(f32(X3));
        let y3 = f32(f32(Y3));

        let c = f32((x - x1) / (x0 - x1));
        if (c < 0) return false;
        let d = f32(((y - y3) * (x0 - x1) - (x - x1) * (y0 - y3)) / ((y1 - y3) * (x0 - x1)));
        if (d < 0) return false;
        let b = f32(((y - y0) * (x1 - x0) - (x - x0) * (y1 - y0)) / ((x1 - x0) * (y3 - y1)));
        if (b < 0) return false;
        let a = f32((x - x0) / (x1 - x0) - b);
        if (a < 0) return false;
        return true;
    
}

function InRect(x, y, rcRect) {
    x = i16(x);
    y = i16(y);
        if ((x <= rcRect.right) && (x >= rcRect.left) &&
            (y <= rcRect.bottom) && (y >= rcRect.top))
            return true;
        return false;
    
}

function CalcGuyKoor() {

        if (Step >= Steps)
        {
            RoutePunkt++;

            if ((RoutePunkt >= (RouteLaenge > 1 ? 2 * (RouteLaenge - 1) : 1) ||
                ((Guy.Aktion == Action.CANCEL) && (RouteLaenge > 1))))
            {
                if (RouteLaenge > 1) Bmp[BUTTSTOP].Phase = -1;
                Bmp[Guy.Zustand].Phase = 0;
                Guy.Aktiv = false;
                RouteZiel.x = -1;
                RouteZiel.y = -1;
                return;
            }
            Guy.Pos.x = Route[idiv(RoutePunkt + 1, 2)].x;
            Guy.Pos.y = Route[idiv(RoutePunkt + 1, 2)].y;
            World.Entdecken();

            if (BootsFahrt)
                World.AddTime(0, Scape[Route[idiv(RoutePunkt + 1, 2)].x][Route[idiv(RoutePunkt + 1, 2)].y].LaufZeit * 3);
            else World.AddTime(0, Scape[Route[idiv(RoutePunkt + 1, 2)].x][Route[idiv(RoutePunkt + 1, 2)].y].LaufZeit * 5);
            World.AddResource(NAHRUNG, -1);
            World.AddResource(WASSER, -1);

            if ((Guy.Zustand == GUYSCHIFF) || (Guy.Zustand == GUYSCHWIMMEN)) Guy.Zustand -= 2; // nichts machen
            else if (BootsFahrt) Guy.Zustand = GUYBOOTLINKS;
            else Guy.Zustand = GUYLINKS;

            if (RouteLaenge > 1) // Bei normaler Routenabarbeitung die Richung Kachelmäßig rausfinden
            {
                if (Route[idiv(RoutePunkt, 2)].x > Route[idiv(RoutePunkt, 2) + 1].x) Guy.Zustand += 0;
                else if (Route[idiv(RoutePunkt, 2)].x < Route[idiv(RoutePunkt, 2) + 1].x) Guy.Zustand += 2;
                else if (Route[idiv(RoutePunkt, 2)].y < Route[idiv(RoutePunkt, 2) + 1].y) Guy.Zustand += 3;
                else if (Route[idiv(RoutePunkt, 2)].y > Route[idiv(RoutePunkt, 2) + 1].y) Guy.Zustand += 1;
            }
            else
            {
                if ((RouteKoor[RoutePunkt].x > RouteKoor[RoutePunkt + 1].x) &&
                    (RouteKoor[RoutePunkt].y >= RouteKoor[RoutePunkt + 1].y))
                    Guy.Zustand += 0;
                else if ((RouteKoor[RoutePunkt].x <= RouteKoor[RoutePunkt + 1].x) &&
                    (RouteKoor[RoutePunkt].y > RouteKoor[RoutePunkt + 1].y))
                    Guy.Zustand += 1;
                else if ((RouteKoor[RoutePunkt].x < RouteKoor[RoutePunkt + 1].x) &&
                    (RouteKoor[RoutePunkt].y <= RouteKoor[RoutePunkt + 1].y))
                    Guy.Zustand += 2;
                else if ((RouteKoor[RoutePunkt].x >= RouteKoor[RoutePunkt + 1].x) &&
                    (RouteKoor[RoutePunkt].y < RouteKoor[RoutePunkt + 1].y))
                    Guy.Zustand += 3;
            }

            // Differenz zwischen Ziel und Start
            let Dx = i16(RouteKoor[RoutePunkt + 1].x - RouteKoor[RoutePunkt].x);
            let Dy = i16(RouteKoor[RoutePunkt + 1].y - RouteKoor[RoutePunkt].y);

            GuyPosScreenStart.x = RouteKoor[RoutePunkt].x;
            GuyPosScreenStart.y = RouteKoor[RoutePunkt].y;
            Step = 0;

            if (abs(Dx) > abs(Dy))
            {
                if (Dx > 0) Schrittx = 1;
                else Schrittx = -1;
                if (Dx == 0) Schritty = 0;
                else Schritty = f32(f32(Dy) / f32(Dx * Schrittx));
                Steps = abs(Dx);
            }
            else
            {
                if (Dy > 0) Schritty = 1;
                else Schritty = -1;
                if (Dy == 0) Schrittx = 0;
                else Schrittx = f32(f32(Dx) / f32(Dy * Schritty));
                Steps = abs(Dy);
            }
        }

        if (Bild % Scape[Guy.Pos.x][Guy.Pos.y].LaufZeit == 0)
        {
            Step++;
            let i;
            if (BootsFahrt) i = 4;
            else i = 2;
            if (Step % i == 0)
            {
                Bmp[Guy.Zustand].Phase++;
                if (Bmp[Guy.Zustand].Phase >= Bmp[Guy.Zustand].Anzahl) Bmp[Guy.Zustand].Phase = 0;
            }
            Guy.PosScreen.x = GuyPosScreenStart.x + ROUND(f32(Step * Schrittx));
            Guy.PosScreen.y = GuyPosScreenStart.y + ROUND(f32(Step * Schritty));
            if ((Spielzustand == State.INTRO) || (Spielzustand == State.RESCUED)) // Beim Intro fährt die Kamera mit
            {
                Camera.x = Guy.PosScreen.x - i16(rcGesamt.right / 2);
                Camera.y = Guy.PosScreen.y - i16(rcGesamt.bottom / 2);
            }
        }
    
}

function CalcKoor() {

        // Bildschirmkoordinaten berechnen und speichern
        for (let y = 0; y < MAXYKACH; y++)
            for (let x = 0; x < MAXXKACH; x++)
            {
                Scape[x][y].xScreen = idiv(KXPIXEL, 2) * MAXXKACH + 32 +
                    x * idiv(KXPIXEL, 2) - y * idiv(KYPIXEL, 2) +
                    (-6 * y) + x; // seltsame Korrekturen
                Scape[x][y].yScreen =
                    x * idiv(KXPIXEL, 2) + y * idiv(KYPIXEL, 2) - 16 * Scape[x][y].Hoehe +
                    (-13 * x) + (-8 * y); // seltsame Korrekturen

                if ((x == 0) && (y == 0))
                    ScapeGrenze.top = Scape[x][y].yScreen;
                if ((x == 0) && (y == MAXYKACH - 1))
                    ScapeGrenze.left = Scape[x][y].xScreen;
                if ((x == MAXXKACH - 1) && (y == MAXYKACH - 1))
                    ScapeGrenze.bottom = Scape[x][y].yScreen + KYPIXEL;
                if ((x == MAXXKACH - 1) && (y == 0))
                    ScapeGrenze.right = Scape[x][y].xScreen + KXPIXEL;
            }
    
}

function LineIntersect(LineStartPos, Pos, store) {
    store = Boolean(store);
        let Sx, Sy;
        let erg = false;

        Steps = 0;

        let Dx = i16(LineStartPos.x - Pos.x);
        let Dy = i16(LineStartPos.y - Pos.y);
        let x = f32(LineStartPos.x);
        let y = f32(LineStartPos.y);

        if (abs(Dx) > abs(Dy))
        {
            if (Dx > 0) Sx = -1;
            else Sx = 1;
            if (Dx == 0) Sy = 0;
            else Sy = f32(f32(Dy) / f32(Dx * Sx));
            Steps = abs(Dx);
        }
        else
        {
            if (Dy > 0) Sy = -1;
            else Sy = 1;
            if (Dy == 0) Sx = 0;
            else Sx = f32(f32(Dx) / f32(Dy * Sy));
            Steps = abs(Dy);
        }

        for (let i = 0; i < Steps; i++)
        {
            if (!Scape[ROUND(x)][ROUND(y)].Begehbar) erg = true;
            if ((store))
            {
                Route[RouteLaenge].x = ROUND(x);
                Route[RouteLaenge].y = ROUND(y);
                RouteLaenge++;
            }
            let Nextx = f32(x + Sx);
            let Nexty = f32(y + Sy);
            if ((ROUND(y) != ROUND(Nexty)) && (ROUND(x) != ROUND(Nextx)))
            {
                if (Scape[ROUND(x)][ROUND(Nexty)].Begehbar)
                {
                    if ((store))
                    {
                        Route[RouteLaenge].x = ROUND(x);
                        Route[RouteLaenge].y = ROUND(Nexty);
                        RouteLaenge++;
                    }
                }
                else
                {
                    if (Scape[ROUND(Nextx)][ROUND(y)].Begehbar)
                    {
                        if ((store))
                        {
                            Route[RouteLaenge].x = ROUND(Nextx);
                            Route[RouteLaenge].y = ROUND(y);
                            RouteLaenge++;
                        }
                    }
                    else
                    {
                        erg = true;
                    }
                }
            }
            y = Nexty;
            x = Nextx;
        }
        // MessageBeep();
        return erg;
    
}

function CalcRect(rcBereich) {

        if (rcRectdes.left < rcBereich.left)
        {
            rcRectsrc.left = rcRectsrc.left + rcBereich.left - rcRectdes.left;
            rcRectdes.left = rcBereich.left;
        }
        if (rcRectdes.top < rcBereich.top)
        {
            rcRectsrc.top = rcRectsrc.top + rcBereich.top - rcRectdes.top;
            rcRectdes.top = rcBereich.top;
        }
        if (rcRectdes.right > rcBereich.right)
        {
            rcRectsrc.right = rcRectsrc.right + rcBereich.right - rcRectdes.right;
            rcRectdes.right = rcBereich.right;
        }
        if (rcRectdes.bottom > rcBereich.bottom)
        {
            rcRectsrc.bottom = rcRectsrc.bottom + rcBereich.bottom - rcRectdes.bottom;
            rcRectdes.bottom = rcBereich.bottom;
        }
    
}

function ButtAniAus() {

        for (let i = BUTTGITTER; i <= BUTTDESTROY; i++)
        {
            Bmp[i].Animation = false;
        }
    
}

function AbspannCalc() {

        let i;

        if (AbspannZustand == 0)
        {
            for (let k = 1; k < 10; k++)
            {
                if (AbspannListe[AbspannNr][k].Bild == -1) break;
                if (!AbspannListe[AbspannNr][k].Aktiv) continue;
                i = idiv(150, LastBild);
                Bmp[AbspannListe[AbspannNr][k].Bild].rcDes.top -= i;

                if (Bmp[AbspannListe[AbspannNr][k].Bild].rcDes.top < MAXY - 400)
                {
                    if ((!AbspannListe[AbspannNr][k + 1].Aktiv) &&
                        (AbspannListe[AbspannNr][k + 1].Bild != -1))
                        AbspannListe[AbspannNr][k + 1].Aktiv = true;
                }
                if (Bmp[AbspannListe[AbspannNr][k].Bild].rcDes.top < 0)
                {
                    AbspannListe[AbspannNr][k].Aktiv = false;
                    Bmp[AbspannListe[AbspannNr][k].Bild].rcDes.top = MAXY - idiv(Bmp[AbspannListe[AbspannNr][k].Bild].Hoehe, 2);
                    if (!AbspannListe[AbspannNr][k + 1].Aktiv)
                    {
                        if (AbspannListe[AbspannNr + 1][0].Bild != -1)
                        {
                            AbspannNr++;
                            AbspannListe[AbspannNr][1].Aktiv = true;
                        }
                        else
                        {
                            AbspannNr = GUYLINKS;
                            AbspannZustand = 1;
                        }
                    }
                }
            }
        }
        else if (AbspannZustand == 1)
        {
            i = idiv(LastBild, Bmp[AbspannNr].Geschwindigkeit);
            if (i < 1) i = 1;
            if (Bild % i == 0)
            {
                Bmp[AbspannNr].Phase++;
                if (Bmp[AbspannNr].Phase >= Bmp[AbspannNr].Anzahl)
                {
                    Bmp[AbspannNr].Phase = 0;
                    AbspannNr++;
                    if (AbspannNr > GUYSCHLEUDER) AbspannNr = GUYLINKS;
                }
            }
        }
    
}

function Animationen() {

        let i, j, loop; // Zwischenspeicher


        for (let y = 0; y < MAXYKACH; y++)
            for (let x = 0; x < MAXXKACH; x++)
            {
                j = Scape[x][y].Objekt;
                if ((j == -1) || (!Bmp[j].Animation)) continue;
                i = idiv(LastBild, Bmp[j].Geschwindigkeit);
                if (i < 1) i = 1;
                if (Bild % i == 0)
                {
                    if ((j < BAUM1DOWN) || (j > BAUM4DOWN) || // Die Baumfällenanimation nur ein mal abspielen
                        (Scape[x][y].Phase != Bmp[j].Anzahl - 1))
                        Scape[x][y].Phase = f32(Scape[x][y].Phase + 1);
                    if (Scape[x][y].Phase >= Bmp[j].Anzahl)
                        Scape[x][y].Phase = 0;
                }
            }

        for (j = BUTTGITTER; j <= BUTTDESTROY; j++)
        {
            if (!Bmp[j].Animation) continue;
            i = idiv(LastBild, Bmp[j].Geschwindigkeit);
            if (i < 1) i = 1;
            if (Bild % i == 0)
            {
                Bmp[j].Phase++;
                if (Bmp[j].Phase >= Bmp[j].Anzahl) Bmp[j].Phase = 0;
            }
        }

        // Spielfigur

        // laufen
        if (((Guy.Zustand >= GUYLINKS) && (Guy.Zustand <= GUYUNTEN)) ||
            ((Guy.Zustand >= GUYBOOTLINKS) && (Guy.Zustand <= GUYBOOTUNTEN)) ||
            (Guy.Zustand == GUYSCHIFF) || (Guy.Zustand == GUYSCHWIMMEN))
        {
            i = idiv(LastBild, Bmp[Guy.Zustand].Geschwindigkeit);
            if (i < 1) i = 1;
            if (LastBild - Bmp[Guy.Zustand].Geschwindigkeit < 0) loop = 2;
            else loop = 1;
            if (BootsFahrt) loop = loop * 2;
            for (let k = 0; k < loop; k++) if ((Bild % i == 0) && (Guy.Aktiv)) CalcGuyKoor();
            return;
        }
        // sonstige Aktionen
        if ((Guy.Zustand >= GUYSUCHEN) && (Guy.Zustand <= GUYSCHLEUDER) &&
            (Bmp[Guy.Zustand].Phase != Bmp[Guy.Zustand].Anzahl))
        {
            i = idiv(LastBild, Bmp[Guy.Zustand].Geschwindigkeit);
            if (i < 1) i = 1;
            if (Bild % i == 0)
            {
                Bmp[Guy.Zustand].Phase++;
                if (Bmp[Guy.Zustand].Phase >= Bmp[Guy.Zustand].Anzahl)
                {
                    Bmp[Guy.Zustand].Phase = 0;
                    if (PapierText == -1) Guy.Aktiv = false;
                }
            }
        }
    
}

Object.assign(Math, {
    MouseInSpielflaeche,
    MouseInPanel,
    InDreieck,
    InRect,
    CalcGuyKoor,
    CalcKoor,
    LineIntersect,
    CalcRect,
    ButtAniAus,
    AbspannCalc,
    Animationen
});
