# Kanban A2User

Un kanban partagé entre vous et un agent IA. L'agent et l'utilisateur modifient
le même tableau ; l'agent peut aussi afficher des cartes A2UI dans le chat.

Tout tourne en local : CopilotKit (open source) + un agent LangGraph exposé en
AG-UI. Le modèle est appelé via [OpenRouter](https://openrouter.ai/keys) (API
compatible OpenAI) : seule une clé OpenRouter est nécessaire.

## Démarrer

Prérequis : Node 20+, [uv](https://docs.astral.sh/uv/).

```bash
npm install            # installe aussi l'agent Python (uv sync)
cp .env.example .env   # puis renseignez OPENROUTER_API_KEY
npm run dev            # interface : http://localhost:3000 · agent : http://localhost:8123
```

`npm run dev:ui` et `npm run dev:agent` lancent chaque partie séparément.

### Variables d'environnement (`.env`)

| Variable | Rôle | Défaut |
|---|---|---|
| `OPENROUTER_API_KEY` | Clé OpenRouter (obligatoire) | — |
| `OPENROUTER_MODEL` | Modèle, au format OpenRouter (`fournisseur/modèle`) | `openai/gpt-5.5` |
| `OPENROUTER_BASE_URL` | URL de base de l'API, **sans** `/chat/completions` | `https://openrouter.ai/api/v1` |
| `AGENT_URL` | Où le runtime Next.js trouve l'agent | `http://localhost:8123/` |

Le modèle doit gérer les appels d'outils (*tool calling*), sinon l'agent ne peut
pas modifier le tableau.

## Architecture

```
Navigateur ── /api/copilotkit (runtime CopilotKit, dans Next.js)
                 │  HttpAgent (AG-UI) + middleware A2UI
                 ▼
           agent/main.py (FastAPI + LangGraph, port 8123)
                 │  ChatOpenAI (API compatible OpenAI)
                 ▼
           OpenRouter
```

| Fichier | Rôle |
|---|---|
| `agent/src/tasks.py` | État du tableau (`tasks`) et outils `manage_tasks` / `get_tasks` |
| `agent/src/a2ui_board_summary.py` | Outil A2UI `show_board_summary` : compteurs + liste de tâches |
| `agent/src/a2ui_column_view.py` | Outil A2UI `show_column` : les tâches d'une colonne |
| `agent/src/a2ui_progress_bar.py` | Outil A2UI `show_progress` : barres d'avancement par colonne |
| `agent/src/a2ui_schemas/*.json` | Arbres de composants (un par outil A2UI) |
| `agent/main.py` | Agent (`create_agent`), middlewares CopilotKit, serveur AG-UI |
| `src/app/api/copilotkit/[[...slug]]/route.ts` | Runtime CopilotKit auto-hébergé |
| `src/a2ui/definitions.ts` | Catalogue A2UI : le contrat (Zod) — `Metric`, `TaskCard`, `ProgressBar` |
| `src/a2ui/catalog.tsx` | Catalogue A2UI : rendus React |
| `src/app/page.tsx` | Chat + tableau, état lu/écrit via `useAgent()` |
| `src/components/kanban-board.tsx` | Le tableau (3 colonnes) |

## État partagé

Les tâches vivent dans l'état de l'agent. Le front les lit avec
`agent.state.tasks` et les écrit avec `agent.setState(...)` ; l'agent les
modifie avec `manage_tasks`. `StateStreamingMiddleware` diffuse les cartes
pendant que le modèle écrit.

Les deux vivent **en mémoire** (`MemorySaver` côté agent,
`InMemoryAgentRunner` côté runtime) : un rechargement de la page démarre un
nouveau thread, et le tableau repart à zéro.

## A2UI

L'agent ne génère pas de code. Ses outils A2UI (`show_board_summary`,
`show_column`, `show_progress`) renvoient des opérations A2UI
(`createSurface`, `updateComponents`, `updateDataModel`) que le front dessine
avec le catalogue `copilotkit://kanban-catalog` (catalogue de base + `Metric`,
`TaskCard` et `ProgressBar`).

Chaque outil suit le même modèle « à schéma fixe » :

- **le schéma JSON** (`agent/src/a2ui_schemas/`) fixe la forme de la carte :
  quels composants, comment ils s'imbriquent, et les chemins (`{"path": ...}`)
  vers les données ;
- **la fonction Python** calcule les données à partir de l'état réel du
  tableau ; le modèle ne fournit que des paramètres simples (un titre, une
  colonne…), jamais les chiffres.

### Ajouter un affichage

Avec des composants existants : créez un schéma dans `a2ui_schemas/`, un outil
`agent/src/a2ui_<nom>.py` (avec son propre `SURFACE_ID`), puis ajoutez l'outil
à `tools=[...]` et une ligne au prompt système dans `agent/main.py`.

Avec un nouveau composant : déclarez-le d'abord dans `definitions.ts`, rendez-le
dans `catalog.tsx` (TypeScript signale un rendu manquant), puis procédez comme
ci-dessus.

Le `catalogId` doit être identique dans `src/a2ui/catalog.tsx` et
`CATALOG_ID` (`agent/src/a2ui_board_summary.py`, réutilisé par les autres
outils). Les noms de composants du schéma doivent correspondre exactement aux
clés du catalogue. CopilotKit utilise A2UI v0.9.

## Développement

- L'agent redémarre seul quand un `.py` change (`reload=True`). Un schéma
  `.json` est chargé au démarrage : enregistrez aussi le `.py` qui l'utilise.
- Modifier `catalog.tsx`, `definitions.ts` ou `src/lib/tasks.ts` provoque un
  rechargement complet de la page (ils n'exportent pas que des composants), donc
  un nouveau thread.
- Le message d'hydratation `cz-shortcut-listen="true"` dans la console vient de
  l'extension ColorZilla, pas de l'application.

## Screenshot

<p align="center">
  <img src="screenshot/01_kbn.png" alt="Capture d’écran 01 " width="600">
</p>


<p align="center">
  <img src="screenshot/02_kbn.png" alt="Capture d’écran 02 " width="600">
</p>



<p align="center">
  <img src="screenshot/03_kbn.png" alt="Capture d’écran 03 " width="600">
</p>

  
