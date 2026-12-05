# Lovable → GitHub Pages (ZeroDymu web)

| Pole | Wartość |
|------|---------|
| Lovable project | Breathe Free Landing / ZeroDymu |
| Lovable ID | `1491c125-a9d7-4dba-bd3b-10accd9d7675` |
| Editor | https://lovable.dev/projects/1491c125-a9d7-4dba-bd3b-10accd9d7675 |
| Repo produkcyjne (web + Supabase) | **ten repozytorium** |
| Repo mobilne (Expo) | https://github.com/memphistor/ZeroDymu |
| Ostatni sync Lovable | `d23f49b721b11e8d020784eff27f4c515bc096f2` |

Aplikacja mobilna **ZeroDymu** (`memphistor/ZeroDymu`) to osobny produkt Expo — nie merguj go z tym repo.

## Lokalnie

```sh
cp .env.example .env   # uzupełnij klucze
npm ci
npm run dev
npm run build
```

## GitHub Secrets (Settings → Secrets → Actions)

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Wartości bierz z własnego projektu Supabase po migracji (patrz `docs/SUPABASE_MIGRATION.md`).