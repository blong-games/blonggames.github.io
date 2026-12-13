// Production and availability are separate from the playable genres.
export const genreNames = [
  'Action', 'Adventure', 'RPG', 'Strategy', 'Casual', 'Simulation', 'Sports', 'Massively Multiplayer',
]

const spanish = {
  Action: 'Acción',
  Adventure: 'Aventura',
  Strategy: 'Estrategia',
  Simulation: 'Simulación',
  Sports: 'Deportes',
  'Massively Multiplayer': 'Multijugador masivo',
  'Early Access': 'Acceso anticipado',
  'Free To Play': 'Gratis',
}

export function localizeGenre(value, language) {
  return language === 'es' ? spanish[value] ?? value : value
}
