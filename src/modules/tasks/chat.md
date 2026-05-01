Ordre recommandé (du plus fondamental au plus concret)
Étape Ce que tu crées Pourquoi
1 prisma/schema.prisma (modèle Task) Définit la structure en base de données
2 constants/errorMessages.ts (ajout TASK_ERRORS) Centraliser les messages d'erreur (comme pour auth)
3 modules/task/task.types.ts Types TypeScript (TaskSafe, CreateTaskInput, etc.)
4 modules/task/task.schema.ts Validation Zod (pour create, update)
5 modules/task/task.repository.ts Accès base de données (Prisma)
6 modules/task/task.service.ts Logique métier + erreurs typées
7 modules/task/task.controller.ts Validation Zod + appel au service
8 modules/task/task.routes.ts Routes Express avec middleware auth
9 src/routes.ts (ajout des routes tasks) Monter les routes
10 Tests avec REST Client Vérifier que tout fonctionne
