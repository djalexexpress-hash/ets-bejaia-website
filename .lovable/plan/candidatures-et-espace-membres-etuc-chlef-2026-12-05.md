# Candidatures et espace membres ETUC Chlef

## Fonctionnalités

- Ajouter une page **Emploi** accessible depuis le menu, avec candidature spontanée, coordonnées, poste souhaité, message et CV au format PDF, sans publier d’offres fictives ; les offres réelles seront ajoutées après réception.
- Enregistrer chaque candidature dans Lovable Cloud et conserver les CV dans un espace de fichiers privé.
- Ajouter une page **Espace membres** avec création de compte, connexion par email/mot de passe, Google et Lovable, ainsi que récupération du mot de passe.
- Utiliser uniquement l’email et le mot de passe pour les comptes, sans fiche de profil, et faire valider chaque nouveau compte par un responsable RH.
- Permettre aux employés validés de demander un **certificat de travail** ou un **congé**, puis de suivre le statut : envoyée, en cours, acceptée ou refusée.
- Ajouter un espace RH pour valider les comptes, consulter les candidatures et traiter les demandes des employés.
- Prévoir les versions française et anglaise des nouveaux écrans, avec les mêmes couleurs et la même navigation que le site actuel.

## Règles de sécurité

- Un visiteur peut envoyer une candidature mais ne peut lire aucune candidature.
- Un employé ne voit que ses propres demandes.
- Seuls les responsables RH voient toutes les candidatures, tous les comptes et toutes les demandes.
- Les rôles et la validation sont vérifiés côté serveur, jamais seulement dans la page.
- Le CV est limité à un PDF de 5 Mo et n’est pas accessible publiquement.

## Mise en place technique

- Activer l’authentification par email et configurer les connexions Google et Lovable.
- Créer les tables de validation des comptes, rôles, candidatures et demandes internes avec leurs permissions.
- Créer le stockage privé des CV et ses règles d’accès.
- Ajouter les routes publiques `/emploi`, `/auth` et `/reset-password`, puis les routes protégées `/espace-employe` et `/administration-rh`.
- Tester les validations et les permissions, puis vérifier les parcours dans le navigateur.

## Première administration

Aucun compte ne sera administrateur automatiquement. Après la création du premier compte RH, il faudra attribuer son rôle une seule fois depuis la base sécurisée ; les validations suivantes se feront depuis l’espace RH.
