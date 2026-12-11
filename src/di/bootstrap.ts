// Démarrage de l'appli : enregistre ce qui doit exister avant tout rendu.
// La tâche de geofencing doit être définie au chargement du bundle JS, y
// compris quand l'OS relance l'appli en arrière-plan sans interface.
import "@/infrastructure/location/geofencingTask";
