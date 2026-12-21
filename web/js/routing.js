var LenMap = make2D(MAXXKACH, MAXYKACH, () => 0);
var SaveRoute = makeArray(MAXXKACH * MAXYKACH, () => new ZWEID());
var NewPos = new ZWEID();
function MarkRoute(Mark) {
    Mark = Boolean(Mark);
        for (let i = 0; i < RouteLaenge; i++)
        {
            Scape[Route[i].x][Route[i].y].Markiert = Mark;
        }
    
}

function FindTheWay() {

        let Dir;

        let Plist = makeArray(MAXXKACH * MAXYKACH, () => new ZWEID());
        let Llist = new Array(MAXXKACH * MAXYKACH).fill(0);

        let ShPos = new ZWEID(0, 0);
        let BestLine = new ZWEID(0, 0);
        let ShortKoor = new ZWEID(0, 0);

        for (let AI = 0; AI < MAXYKACH; AI++)
            for (let BI = 0; BI < MAXXKACH; BI++)
            {
                LenMap[AI][BI] = 65535;
                Llist[AI * BI] = 0;
                Plist[AI * BI].x = 0;
                Plist[AI * BI].y = 0;
            }
        let ShortEntf = i16(-1);
        RouteLaenge = 0;

        let PCnt = i16(1);
        Plist[0].assign(RouteStart);
        let DiffX = i16((RouteStart.x - RouteZiel.x));
        let DiffY = i16((RouteStart.y - RouteZiel.y));
        Llist[0] = (DiffX * DiffX) + (DiffY * DiffY);

        LenMap[RouteStart.x][RouteStart.y] = 0;
        let Pos = RouteStart.copy();
        NewPos.assign(Pos);
        let GoalReached = false;
        while ((!GoalReached) && (PCnt > 0))
        {
            // den mit der kürzesten Entfernung zum Ziel finden (der in der Liste ist)
            let Shortest = i16(0);
            for (let CI = 0; CI <= PCnt - 1; CI++)
            {
                if (Llist[CI] < Llist[Shortest])
                {
                    Shortest = CI;
                }
            }
            // Mit dem Nächsten weitermachen
            Pos.assign(Plist[Shortest]);
            // Den kürzesten merken
            if ((ShortEntf > Llist[Shortest]) || (ShortEntf == -1))
            {
                ShortEntf = Llist[Shortest];
                ShortKoor.assign(Plist[Shortest]);
            }

            // Den Nächsten aus der Liste löschen
            Plist[Shortest].assign(Plist[PCnt - 1]);
            Llist[Shortest] = Llist[PCnt - 1];
            PCnt--;
            NewPos.assign(Pos);
            Dir = 2;
            NewPos.y--; // Oben nachschauen anfangen
            for (let BI = 0; BI <= 3; BI++) // In jede Richtung schauen
            {
                // ist das Feld noch nicht besucht und frei?
                if ((LenMap[NewPos.x]?.[NewPos.y] == 65535) &&
                    (Scape[NewPos.x][NewPos.y].Begehbar))
                {
                    // Wieviele Schritte braucht man um zu diesem Feld zu kommen 
                    let StepCnt = i16(LenMap[Pos.x][Pos.y] + 1);
                    LenMap[NewPos.x][NewPos.y] = StepCnt;
                    Plist[PCnt].assign(NewPos);
                    // Die Entfernung in die Liste aufnehmen
                    DiffX = (NewPos.x - RouteZiel.x);
                    DiffY = (NewPos.y - RouteZiel.y);
                    Llist[PCnt] = (DiffX * DiffX) + (DiffY * DiffY);
                    PCnt++;
                }
                // Ziel erreicht?
                if ((NewPos.x == RouteZiel.x) && (NewPos.y == RouteZiel.y))
                {
                    GoalReached = true;
                    BI = 3;
                }
                Dir = RotateRight(Dir);
            }
        }
        if ((PCnt == 0) || (!Scape[RouteZiel.x][RouteZiel.y].Begehbar))
        {
            RouteZiel.x = ShortKoor.x;
            RouteZiel.y = ShortKoor.y;

            if (FindTheWay()) return true;
            return false;
        }
        if (GoalReached) // Punkt rückwärts durchgehen und Abkürzungen finden
        {
            Pos.assign(RouteZiel);
            let LineStartPos = Pos.copy();
            while ((Pos.x != RouteStart.x) || (Pos.y != RouteStart.y))
            {
                NewPos.assign(Pos);
                let ShStep = i32(65535);
                Dir = 2;
                NewPos.y--; // Zuerst nach oben probieren
                for (let AI = 0; AI <= 3; AI++)
                {
                    if (LenMap[NewPos.x]?.[NewPos.y] < ShStep)
                    {
                        ShStep = LenMap[NewPos.x]?.[NewPos.y];
                        ShPos.assign(NewPos);
                    }
                    Dir = RotateRight(Dir);
                }
                Pos.assign(ShPos);

                // Linie beste Linie ohne Unterbrechung finden
                if (!Math.LineIntersect(LineStartPos, Pos, false))
                {
                    BestLine.assign(Pos);
                }

                if ((Pos.x == RouteStart.x) && (Pos.y == RouteStart.y))
                {
                    Pos.assign(BestLine);
                    Math.LineIntersect(LineStartPos, Pos, true);
                    LineStartPos.assign(Pos);
                }
            }
            Route[RouteLaenge].x = RouteStart.x;
            Route[RouteLaenge].y = RouteStart.y;
            RouteLaenge++;

            SortRoute(); // Sortieren
        }
        return true;
    
}

function RotateRight(Dir) {
    Dir = i16(Dir);
        switch (Dir)
        {
        case 2:
            {
                NewPos.x++;
                NewPos.y++;
                Dir = 4;
                break;
            }
        case 4:
            {
                NewPos.x--;
                NewPos.y++;
                Dir = 8;
                break;
            }
        case 8:
            {
                NewPos.x--;
                NewPos.y--;
                Dir = 1;
                break;
            }
        case 1:
            {
                NewPos.x++;
                NewPos.y--;
                Dir = 2;
                break;
            }
        }
        return Dir;
    
}

function CheckRoute(x, y, save, Laenge) {
    x = i16(x);
    y = i16(y);
    save = Boolean(save);
    Laenge = i16(Laenge);
        let i;

        if (!save)
        {
            for (i = 0; i < RouteLaenge; i++)
            {
                if ((x == Route[i].x) && (y == Route[i].y)) return true;
            }
        }
        else
        {
            for (i = 0; i <= Laenge; i++)
            {
                if ((x == SaveRoute[i].x) && (y == SaveRoute[i].y)) return true;
            }
        }
        return false;
    
}

function SortRoute() {

        let Pos = new ZWEID();

        Pos.x = RouteStart.x;
        Pos.y = RouteStart.y;
        for (let i = 0; i < RouteLaenge; i++) // Alle Teile vom Start durchgehen
        {
            SaveRoute[i].x = Pos.x;
            SaveRoute[i].y = Pos.y;

            RouteKoor[2 * i].x =
            (Scape[Pos.x][Pos.y].xScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][0].x +
                Scape[Pos.x][Pos.y].xScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][2].x) / 2;
            RouteKoor[2 * i].y =
            (Scape[Pos.x][Pos.y].yScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][1].y +
                Scape[Pos.x][Pos.y].yScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][3].y) / 2;

            NewPos.x = Pos.x;
            NewPos.y = Pos.y - 1; // oben mit nachschauen anfangen
            let Dir = i16(2);
            for (let j = 0; j <= 3; j++)
            {
                if ((CheckRoute(NewPos.x, NewPos.y, false, RouteLaenge)) &&
                    (!CheckRoute(NewPos.x, NewPos.y, true, i)))
                {
                    switch (j)
                    {
                    case 0:
                        RouteKoor[2 * i + 1].x =
                        (Scape[Pos.x][Pos.y].xScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][1].x +
                            Scape[Pos.x][Pos.y].xScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][2].x) / 2;
                        RouteKoor[2 * i + 1].y =
                        (Scape[Pos.x][Pos.y].yScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][1].y +
                            Scape[Pos.x][Pos.y].yScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][2].y) / 2;
                        break;
                    case 1:
                        RouteKoor[2 * i + 1].x =
                        (Scape[Pos.x][Pos.y].xScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][2].x +
                            Scape[Pos.x][Pos.y].xScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][3].x) / 2;
                        RouteKoor[2 * i + 1].y =
                        (Scape[Pos.x][Pos.y].yScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][2].y +
                            Scape[Pos.x][Pos.y].yScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][3].y) / 2;
                        break;
                    case 2:
                        RouteKoor[2 * i + 1].x =
                        (Scape[Pos.x][Pos.y].xScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][3].x +
                            Scape[Pos.x][Pos.y].xScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][0].x) / 2;
                        RouteKoor[2 * i + 1].y =
                        (Scape[Pos.x][Pos.y].yScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][3].y +
                            Scape[Pos.x][Pos.y].yScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][0].y) / 2;
                        break;
                    case 3:
                        RouteKoor[2 * i + 1].x =
                        (Scape[Pos.x][Pos.y].xScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][0].x +
                            Scape[Pos.x][Pos.y].xScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][1].x) / 2;
                        RouteKoor[2 * i + 1].y =
                        (Scape[Pos.x][Pos.y].yScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][0].y +
                            Scape[Pos.x][Pos.y].yScreen + EckKoor[Scape[Pos.x][Pos.y].Typ][1].y) / 2;
                        break;
                    }
                    break;
                }

                Dir = RotateRight(Dir);
            }
            Pos.x = NewPos.x;
            Pos.y = NewPos.y;
        }
        for (let i = 0; i <= RouteLaenge; i++) // Wieder in die Originalroute speichern
        {
            Route[i].x = SaveRoute[i].x;
            Route[i].y = SaveRoute[i].y;
        }
    
}

function ShortRoute(Zielx, Ziely) {
    Zielx = i16(Zielx);
    Ziely = i16(Ziely);
        RouteLaenge = 1;
        Route[0].x = Guy.Pos.x;
        Route[0].y = Guy.Pos.y;
        RouteKoor[0].x = Guy.PosScreen.x;
        RouteKoor[0].y = Guy.PosScreen.y;
        Route[1].x = Guy.Pos.x;
        Route[1].y = Guy.Pos.y;
        RouteKoor[1].x = Zielx;
        RouteKoor[1].y = Ziely;

        // Die Animation gleich anschließend starten
        Guy.Aktiv = true;
        if ((BootsFahrt) && (Guy.Zustand != GUYSCHWIMMEN)) Guy.Zustand = GUYBOOTLINKS;
        else if (Guy.Zustand != GUYSCHWIMMEN) Guy.Zustand = GUYLINKS;
        RoutePunkt = -1;
        Steps = 0;
        Step = 0;
    
}

Object.assign(Routing, {
    MarkRoute,
    FindTheWay,
    RotateRight,
    CheckRoute,
    SortRoute,
    ShortRoute
});
