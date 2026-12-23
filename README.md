# Volleyball Cup

Turnierseite für 17 Teams in drei Gruppen: Tabellen, Spielplan, Finalrunde und Ergebniseingabe für die Turnierleitung.

- `public/index.html`: die komplette Oberfläche samt Spielplan und Rangfolge
- `netlify/functions/`: Speichern und Anmeldung (Netlify Functions, Netlify Blobs)
- `netlify/lib/core.mjs`: Prüfung der Eingaben und Anmeldetoken

## Online stellen

1. In Netlify das Projekt mit diesem Repo verbinden. Die Einstellungen stehen in `netlify.toml`.
2. Umgebungsvariable `ADMIN_PASSWORD` mit einem langen Passwort anlegen. Nie ins Repo schreiben.
3. Deploy starten. Jeder Push auf `main` aktualisiert danach die Seite.
