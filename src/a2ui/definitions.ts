/**
 * Catalogue A2UI — définitions (le contrat avec l'agent).
 *
 * Noms, descriptions et props (Zod) des composants que l'agent peut utiliser,
 * en plus du catalogue de base (Text, Row, Column, List, Button…).
 * Les rendus React sont dans ./catalog.tsx et sont vérifiés contre ce fichier.
 */
import { DynamicStringSchema } from "@copilotkit/a2ui-renderer";
import { z } from "zod";

export const kanbanCatalogDefinitions = {
  Metric: {
    description: "Un indicateur chiffré : un libellé et une valeur.",
    props: z.object({
      label: DynamicStringSchema,
      value: DynamicStringSchema,
    }),
  },
  TaskCard: {
    description:
      "Une tâche du kanban : titre, description et statut (todo, in_progress, done).",
    props: z.object({
      title: DynamicStringSchema,
      description: DynamicStringSchema.optional(),
      status: DynamicStringSchema,
    }),
  },
   ProgressBar: {
      description:
        "Une barre de progression horizontale : un libellé et un pourcentage (0 à 100).",
      props: z.object({
        label: DynamicStringSchema,
        percent: DynamicStringSchema, // en texte, ex. "42"
      }),
    },
};
