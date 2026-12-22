// Fechas de día fijo. Cada entrada apunta a la próxima medianoche local
// y sigue activa durante todo el día de la celebración.
export const events = [
  [1,1,'Año Nuevo','year','¡Feliz Año Nuevo!'],
  [1,24,'Día de la Educación','book','¡Que nunca falten las ganas de aprender!'],
  [2,11,'Mujeres y Niñas en la Ciencia','atom','¡Por las científicas de hoy y de mañana!'],
  [2,14,'San Valentín','heart','¡Feliz día del amor!'],
  [3,8,'Día de la Mujer','flower','Por un mundo con igualdad de derechos'],
  [3,20,'Día de la Felicidad','smile','¡Comparte una sonrisa!'],
  [3,22,'Día del Agua','water','Cada gota cuenta'],
  [4,22,'Día de la Tierra','earth','¡Cuidemos nuestro hogar!'],
  [4,23,'Día del Libro','book','¡Hoy empieza una nueva historia!'],
  [5,15,'Día de las Familias','family','Un abrazo para quienes hacen hogar'],
  [5,20,'Día de las Abejas','bee','¡Por un mundo lleno de flores!'],
  [6,5,'Día del Medio Ambiente','plant','¡Sembremos vida!'],
  [6,8,'Día de los Océanos','water','Protejamos el azul del planeta'],
  [7,20,'Día del Ajedrez','chess','¡Es tu turno de jugar!'],
  [7,30,'Día de la Amistad','family','¡Por las amistades que nos unen!'],
  [8,12,'Día de la Juventud','rocket','¡Que tus ideas lleguen lejos!'],
  [8,19,'Día de la Asistencia Humanitaria','heart','Gracias a quienes ayudan a los demás'],
  [9,8,'Día de la Alfabetización','book','Una palabra abre mil caminos'],
  [9,21,'Día de la Paz','peace','Construyamos la paz cada día'],
  [10,5,'Día de los Docentes','book','¡Gracias por enseñarnos!'],
  [10,31,'Halloween','pumpkin','¡Dulce o truco!'],
  [11,10,'Día de la Ciencia para la Paz','atom','¡Celebremos el poder de la curiosidad!'],
  [11,20,'Día Mundial de la Infancia','balloon','¡Que todos los niños puedan jugar!'],
  [12,10,'Día de los Derechos Humanos','peace','Dignidad y libertad para todas las personas'],
  [12,25,'Navidad','christmas','¡Feliz Navidad!']
].map(([month,day,name,model,message]) => ({month,day,name,model,message,id:month*100+day}))

export function calendar(now) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return events.map(event => {
    const date = new Date(today.getFullYear(), event.month-1, event.day)
    if (date < today) date.setFullYear(date.getFullYear()+1)
    return {...event, date}
  }).sort((a,b) => a.date-b.date)
}

export function remaining(target, now) {
  const seconds = Math.max(0, Math.ceil((target-now)/1000))
  return [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60]
    .map(v => String(v).padStart(2,'0'))
}
