// The list of all questions. The home page, the topic pages and the "More about" cards are built from it.
// page: the topic's file name. picture: the question whose picture stands for the topic.
// about: the name inside "More about …", where it needs another form
// questions: [file name in questions/ and pictures/, short title]
// The home page shows the first three of these under "New". Put a new question at the front. Names that are not in TOPICS yet are skipped
const NEWEST=['wormhole','why-egg-planet','kepler-16b','huge-neptune','jupiter-orbits-saturn','sun-replaces-wasp-12','hottest-planet','dark-planet','hot-ice','giant-void','glass-rain','black-hole-battle','fastest-pulsar','coldest-place','ton-618-sun','zombie-planets','egg-planet','magnetar-moon','hungry-planet','huge-io','jupiter-giant-crash','every-star','galaxy-crash','comet-home'];
const TOPICS=[
{page:'earth',name:'Earth',picture:'earth-rings',questions:[
  ['dark-earth',"Earth goes dark"],
  ['big-asteroid',"An asteroid hits Earth"],
  ['earth-rings',"Earth gets rings"],
  ['fast-earth',"Earth spins faster"],
  ['sideways-earth',"Earth tips over"],
  ['earth-stops-spinning',"Earth stops spinning"],
  ['windy-earth',"Earth gets Neptune's wind"],
  ['runaway-earth',"Earth leaves the Solar System"],
  ['no-gravity',"Earth has no gravity"],
  ['diamond-rain',"It rains diamonds"],
  ['cube-earth',"Earth becomes a cube"],
  ['no-air',"Earth loses its air"],
  ['heavy-earth',"Earth gets twice as heavy"],
  ['two-suns',"Earth gets two Suns"],
  ['ice-rings',"Earth gets rings of ice"],
  ['earth-orbits-jupiter',"Earth orbits Jupiter"],
  ['earth-stops-orbiting',"Earth stops orbiting the Sun"]
]},
{page:'moon',name:'Moon',picture:'diamond-moon',questions:[
  ['close-moon',"The Moon gets closer"],
  ['moon-ten-times-closer',"The Moon gets 10 times closer"],
  ['drifting-moon',"The Moon moves away"],
  ['big-moon',"The Moon gets bigger"],
  ['two-moons',"Earth gets two Moons"],
  ['jupiter-moon',"Jupiter replaces the Moon"],
  ['biggest-asteroid',"The biggest asteroid flies by"],
  ['diamond-moon',"The Moon turns into a diamond"],
  ['magnetar-moon',"A magnetar replaces the Moon"],
  ['moon-day-off',"The Moon disappears for one day"]
]},
{page:'planets',name:'Solar System',about:'the Solar System',picture:'bright-saturn',questions:[
  ['bright-saturn',"Saturn gets brighter"],
  ['lost-rings',"Saturn loses its rings"],
  ['huge-mars',"Mars gets huge"],
  ['mars-oceans',"Mars gets oceans"],
  ['mars-crash',"Mars hits Earth"],
  ['brown-jupiter',"Mars hits Jupiter"],
  ['saturn-jupiter',"Saturn hits Jupiter"],
  ['jupiter-giant-crash',"Jupiter hits the biggest planet"],
  ['hungry-planet',"A hungry planet eats Jupiter"],
  ['earth-venus-swap',"Earth and Venus swap places"],
  ['earth-neptune-swap',"Earth and Neptune swap places"],
  ['planets-line-up',"All the planets line up"],
  ['same-size-planets',"All planets are the same size"],
  ['no-jupiter',"Jupiter disappears"],
  ['tiny-jupiter',"Jupiter becomes the smallest"],
  ['plain-jupiter',"Jupiter loses its stripes"],
  ['close-saturn',"Saturn gets closer to the Sun"],
  ['hot-uranus',"Uranus gets as hot as the Sun"],
  ['huge-io',"Jupiter's moon Io gets huge"],
  ['huge-neptune',"Neptune gets huge"],
  ['jupiter-orbits-saturn',"Jupiter orbits close to Saturn"]
]},
{page:'stars',name:'Stars',picture:'nebula-birth',questions:[
  ['star-visitor',"A star visits us"],
  ['nebula-birth',"A nebula forms"],
  ['pulsar',"A pulsar is born"],
  ['giant-star',"A giant star eats a planet"],
  ['blue-sun',"The Sun turns blue"],
  ['big-sun',"The Sun doubles in size"],
  ['white-dwarf-sun',"The Sun becomes a white dwarf"],
  ['betelgeuse-sun',"Betelgeuse replaces the Sun"],
  ['every-star',"Every star replaces the Sun"],
  ['fastest-pulsar',"A star spins 716 times a second"],
  ['coldest-place',"Earth visits the coldest place in space"],
  ['neutron-star-spoon',"A spoon of neutron star lands on Earth"],
  ['neutron-star-crash',"Neutron stars collide"]
]},
{page:'faraway-planets',name:'Faraway planets',picture:'glass-rain',questions:[
  ['hottest-planet',"A planet is hotter than most stars"],
  ['dark-planet',"A planet is blacker than coal"],
  ['hot-ice',"Ice is burning hot"],
  ['glass-rain',"It rains glass"],
  ['kepler-16b',"A planet has two suns"],
  ['why-egg-planet',"A star pulls harder on one side"],
  ['egg-planet',"A star stretches a planet into an egg"],
  ['sun-replaces-wasp-12',"Our Sun replaces the star WASP-12"],
  ['zombie-planets',"Planets orbit a zombie star"]
]},
{page:'black-holes',name:'Black holes',picture:'black-holes',questions:[
  ['black-holes',"Black holes collide"],
  ['black-hole-visit',"A black hole visits us"],
  ['ton-618-sun',"TON 618 replaces the Sun"],
  ['black-hole-battle',"TON 618 meets our galaxy's black hole"],
  ['black-hole-sun',"The Sun becomes a black hole"],
  ['wormhole',"We fly into a wormhole"]
]},
{page:'comets-and-galaxies',name:'Comets and galaxies',picture:'galaxy-crash',questions:[
  ['giant-void',"Our galaxy moves into a giant void"],
  ['comet-home',"We live on a comet"],
  ['galaxy-crash',"The Milky Way hits another galaxy"]
]}
];
