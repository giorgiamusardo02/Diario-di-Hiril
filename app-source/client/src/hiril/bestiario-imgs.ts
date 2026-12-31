// Illustrazioni del Bestiario presenti nel manuale (8 animali);
// gli altri hanno un segnaposto cambiabile con "Cambia foto".
import coccodrillo from "../assets/bestiario-manuale/coccodrillo.jpg";
import gatto from "../assets/bestiario-manuale/gatto.jpg";
import lupo from "../assets/bestiario-manuale/lupo.jpg";
import mastino from "../assets/bestiario-manuale/mastino.jpg";
import pipistrello from "../assets/bestiario-manuale/pipistrello.jpg";
import ragnoGigante from "../assets/bestiario-manuale/ragno-gigante.jpg";
import rana from "../assets/bestiario-manuale/rana.jpg";
import tassoGigante from "../assets/bestiario-manuale/tasso-gigante.jpg";

export const BESTIARIO_IMGS: Record<string, string> = {
  coccodrillo,
  gatto,
  lupo,
  mastino,
  pipistrello,
  "ragno-gigante": ragnoGigante,
  rana,
  "tasso-gigante": tassoGigante,
};
