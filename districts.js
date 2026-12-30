// Puntos de referencia aproximados para encuadrar cada barrio, no límites catastrales.
const districts=[
 ['Agronomía',-58.486,-34.593],['Almagro',-58.421,-34.609],['Balvanera',-58.404,-34.61],
 ['Barracas',-58.385,-34.648],['Belgrano',-58.455,-34.562],['Boedo',-58.418,-34.632],
 ['Caballito',-58.442,-34.619],['Chacarita',-58.456,-34.588],['Coghlan',-58.475,-34.56],
 ['Colegiales',-58.449,-34.574],['Constitución',-58.386,-34.626],['Flores',-58.464,-34.63],
 ['Floresta',-58.484,-34.628],['La Boca',-58.36,-34.635],['La Paternal',-58.471,-34.597],
 ['Liniers',-58.519,-34.643],['Mataderos',-58.502,-34.658],['Monte Castro',-58.505,-34.619],
 ['Monserrat',-58.381,-34.613],['Nueva Pompeya',-58.419,-34.652],['Núñez',-58.462,-34.546],
 ['Palermo',-58.425,-34.58],['Parque Avellaneda',-58.48,-34.645],['Parque Chacabuco',-58.443,-34.634],
 ['Parque Chas',-58.481,-34.585],['Parque Patricios',-58.406,-34.637],['Puerto Madero',-58.363,-34.614],
 ['Recoleta',-58.397,-34.589],['Retiro',-58.375,-34.593],['Saavedra',-58.481,-34.553],
 ['San Cristóbal',-58.4,-34.624],['San Nicolás',-58.38,-34.604],['San Telmo',-58.372,-34.622],
 ['Vélez Sarsfield',-58.493,-34.632],['Versalles',-58.524,-34.628],['Villa Crespo',-58.441,-34.598],
 ['Villa del Parque',-58.491,-34.604],['Villa Devoto',-58.513,-34.6],['Villa General Mitre',-58.47,-34.611],
 ['Villa Lugano',-58.472,-34.675],['Villa Luro',-58.501,-34.639],['Villa Ortúzar',-58.467,-34.581],
 ['Villa Pueyrredón',-58.502,-34.581],['Villa Real',-58.525,-34.615],['Villa Riachuelo',-58.469,-34.691],
 ['Villa Santa Rita',-58.482,-34.615],['Villa Soldati',-58.445,-34.664],['Villa Urquiza',-58.487,-34.573]
]
function setupFinder(visit){
 const dialog=$('#places'),input=$('#queryPlace'),list=$('#matches')
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace('montserrat','monserrat')
 function filter(){
  list.replaceChildren()
  for(const district of districts){
   if(!norm(district[0]).includes(norm(input.value)))continue
   const b=document.createElement('button')
   b.textContent=district[0]
   b.onclick=()=>{dialog.close();visit(district)}
   list.append(b)
  }
  if(!list.children.length)list.textContent='No encontramos ese barrio. Probá con otro nombre de CABA.'
  list.scrollTop=0
 }
 $('#findPlace').onclick=()=>{input.value='';filter();dialog.showModal();input.focus()}
 input.oninput=filter
 input.onkeydown=e=>{
  if(e.isComposing||!['Enter','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const first=list.querySelector('button')
  if(e.key==='Enter'&&list.children.length===1)first.click()
  else first?.focus()
 }
}
