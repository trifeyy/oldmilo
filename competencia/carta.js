// Palabras sacadas de la carta de la pizzería, por número de letras, con su pista de dónde salen.
// Para añadir una: 'palabra':'dónde está en la carta', en el grupo de sus letras.
const MENU={
5:{pizza:'tradicionales, vegetarianas, picantes y de la tierra',mixta:'ensalada con lechuga, tomate, atún, huevo y maíz','césar':'ensalada de pasta con pollo, piña y anchoas',huevo:'batido en la Quiche y escalfado en la Luna Llena',salsa:'boloñesa, carbonara, barbacoa o de boletus',pesto:'pizza con crema de queso, parmesano y tomates cherry',oliva:'el aceite de la ensalada Gótica',pollo:'en nuggets, alitas y fingers',queso:'en la tarta, en el flan y con el pan de ajo',pasta:'espaguetis, maccheroni y lasañas',tapas:'van con las raciones: croquetas, nuggets, alitas',horno:'de ahí salen el provolone y los maccheroni','jamón':'serrano en la Del Payés y cocido en la Prosciutto',bacon:'con crema de cabrales en la De la Casa',crema:'de cabrales en la De la Casa','payés':'pizza con tomate natural, jamón serrano y aceite de ajo',higos:'en la pizza Agridulce, con bacon y cabrales',curry:'la salsa de la pizza Caribeña',llena:'la pizza Luna Llena lleva huevo escalfado',dulce:'la Dulce Canalla lleva chorizo, jalapeños y crema de queso',carne:'maccheroni al horno con ternera, bacon y cabrales',pasas:'con ron, en la salsa de la hamburguesa de pollo',tarta:'de queso o de la abuela',chile:'pica en la Mexicali y en la Siciliana'},
6:{'gótica':'ensalada con salmón, endivias, gambas y anchoas',tomate:'está en casi todas las pizzas',gambas:'en la Marinera y en la Noruega',fresca:'la mozzarella de la ensalada Caprese','salmón':'ahumado, en la Noruega',bierzo:'de ahí son los pimientos de la ensalada Gótica',caviar:'su sucedáneo va en la Noruega',aceite:'de ajo, en la Del Payés y en la Gourmet',cherry:'los tomates de la pizza Al Pesto',fresco:'el queso de la ensalada de pasta Agridulce',abuela:'tiene su pollo y también su tarta',alitas:'de pollo, con salsa barbacoa',tostas:'de pan, con el provolone al horno',cecina:'en las croquetas y en la pizza Leonesa',fritas:'las patatas de las raciones',hogaza:'se pide con las tapas y raciones',pizzas:'tradicionales, vegetarianas, picantes y de la tierra',napoli:'pizza con chorizo, ajo y orégano',cocido:'el jamón de la Prosciutto y de la Tropical',cuatro:'quesos o estaciones',quesos:'cuatro: mozzarella, cabrales, emmental y parmesano',romana:'pizza con anchoas y orégano',picada:'la ternera de la pizza Barbacoa',quiche:'pizza con cabrales, bacon, espárragos y huevo batido',batido:'el huevo de la Mexicali y de la Noruega',puerro:'acompaña a los boletus en su pizza',gloria:'pizza con jamón cocido, champiñón, cabrales y albahaca',joroba:'la Tío Joroba lleva jamón serrano, peperoni y tabasco',chiles:'pican en la Mexicali y en la Siciliana','bacalá':'lasaña de bacalao con salsa de verduras',vacuno:'la carne de la hamburguesa Clásica',alioli:'en la lasaña Bacalá'},
7:{caprese:'ensalada de tomate, mozzarella fresca, pesto y albahaca',lechuga:'en casi todas las ensaladas',cebolla:'tiene su propia pizza, con cabrales',palitos:'de cangrejo, en las ensaladas Marinera y Gótica',anchoas:'en la Romana y en los espaguetis Putanesca',natural:'el tomate de la pizza Del Payés',ahumado:'el salmón de la Noruega',serrano:'el jamón de la Del Payés',pechuga:'la del Pollo Templado, con verduras y patatas',patatas:'fritas o con bacon',sofrito:'de verduras, en el Pollo de la Abuela',nuggets:'de pollo, con salsa barbacoa',fingers:'de pollo, con salsa de miel y mostaza',mostaza:'con miel, en la hamburguesa Gourmet',fundido:'el queso de los crujientes con tomate confitado',caseras:'las croquetas de chorizo, jamón o pollo',chorizo:'en la Napoli, la Mexicali y la Dulce Canalla','orégano':'remata casi todas las pizzas',ternera:'en la pizza Barbacoa y en los maccheroni',boletus:'pizza con puerro, y también salsa para espaguetis',noruega:'pizza con salmón ahumado, gambas y espárragos',gourmet:'hay pizza y hay hamburguesa',leonesa:'pizza con cecina, castañas en almíbar y parmesano','almíbar':'el de las castañas de la Leonesa',tabasco:'en la Diávola y en la Tío Joroba',canalla:'la Dulce Canalla lleva chorizo, jalapeños y crema de queso','diávola':'pizza con pepperoni, pimientos, bacon y tabasco',tomates:'cherry, en los espaguetis al pesto','piñones':'en la salsa de la pizza Al Pesto',bacalao:'con gambas en los espaguetis, y en la lasaña Bacalá','lasañas':'Boloñesa, Bacalá y Vegetal',vegetal:'lasaña con bechamel y parmesano','clásica':'hamburguesa con cebolla, pepinillo, kétchup y mahonesa','kétchup':'en la hamburguesa Clásica, con mahonesa',perrins:'la salsa de la hamburguesa La Competencia','ibérico':'el jamón de la hamburguesa Gourmet',postres:'tartas, flan de queso, tiramisú y brownie',brownie:'en los postres, junto al tiramisú y las tartas'}
};

// Pizzas de la carta para "¿Qué pizza es?": nombre, sección e ingredientes, separados por coma y espacio.
const PIZZAS=[
['Margarita','Tradicionales','tomate, mozzarella, orégano'],
['Napoli','Tradicionales','tomate, mozzarella, chorizo, ajo, orégano'],
['Capricciosa','Tradicionales','tomate, mozzarella, jamón cocido, champiñón, huevo escalfado, gambas, aceitunas negras, orégano'],
['Marinera','Tradicionales','tomate, mozzarella, gambas, mejillones, atún, berberechos, anchoas, aceitunas negras, alcaparras, orégano'],
['Prosciutto','Tradicionales','tomate, mozzarella, jamón cocido, orégano'],
['Cuatro Quesos','Tradicionales','tomate, mozzarella, cabrales, emmental, parmesano, orégano'],
['Romana','Tradicionales','tomate, mozzarella, anchoas, orégano'],
['Cuatro Estaciones','Tradicionales','tomate, mozzarella, jamón cocido, alcachofas, champiñón, atún, bacon, aceitunas negras, alcaparras, orégano'],
['Tropical','Tradicionales','tomate, mozzarella, jamón cocido, piña, espárragos, pimiento, emmental, orégano'],
['Carbonara','Tradicionales','salsa carbonara, bacon, champiñón, cebolla, pimienta negra, orégano, mozzarella'],
['Barbacoa','Tradicionales','salsa barbacoa, bacon, ternera picada, mozzarella, pollo, orégano'],
['De la Casa','Nuestras Pizzas','tomate, mozzarella, crema de cabrales, bacon, orégano'],
['La Competencia','Nuestras Pizzas','tomate, mozzarella, bacon, cabrales, alcaparras, aceitunas negras, cebolla, orégano'],
['Bechamel Atún','Nuestras Pizzas','tomate, mozzarella, jamón serrano, atún, alcachofas, bechamel, orégano'],
['Bechamel Ahumados','Nuestras Pizzas','tomate, mozzarella, salmón ahumado, bechamel, orégano'],
['Bechamel Jamón','Nuestras Pizzas','tomate, mozzarella, salmón ahumado, jamón serrano, bechamel, pimientos, orégano'],
['Del Payés','Nuestras Pizzas','tomate natural, mozzarella, jamón serrano, aceite de ajo, orégano'],
['Agridulce','Nuestras Pizzas','tomate, mozzarella, bacon, cabrales, pimientos, higos, orégano'],
['Caribeña','Nuestras Pizzas','tomate, mozzarella, piña, pollo, salsa curry, orégano'],
['Quiche','Nuestras Pizzas','tomate, mozzarella, cabrales, bacon, espárragos, pimientos, huevo batido, orégano'],
['Boletus','Nuestras Pizzas','tomate, mozzarella, boletus, puerro, orégano'],
['Luna Llena','Nuestras Pizzas','tomate, mozzarella, bacon, cabrales, pimientos, huevo escalfado, ajo, cebolla, orégano'],
['Michelangelo','Nuestras Pizzas','tomate, mozzarella, bacon, champiñón, cebolla, pimientos, nata, pimienta negra, orégano'],
['Gloria','Nuestras Pizzas','tomate, mozzarella, jamón cocido, champiñón, cabrales, pimientos, alcaparras, aceitunas negras, albahaca'],
['Noruega','Nuestras Pizzas','tomate, mozzarella, salmón ahumado, espárragos, pimientos, huevo batido, gambas, sucedáneo de caviar, orégano'],
['Gourmet','Nuestras Pizzas','tomate, mozzarella, cabrales, pimientos del piquillo, anchoas, aceite de ajo, orégano'],
['Boloñesa','Nuestras Pizzas','salsa boloñesa, mozzarella, calabacín, orégano'],
['Pepperoni','Nuestras Pizzas','tomate, mozzarella, pepperoni, orégano'],
['Vegetariana','Vegetarianas','tomate, mozzarella, pimiento agridulce, alcachofas, champiñón, espárragos, aceitunas negras, alcaparras, orégano'],
['Cebolla','Vegetarianas','tomate, mozzarella, cabrales, cebolla, orégano'],
['Queso-Champiñón','Vegetarianas','tomate, mozzarella, emmental, cabrales, champiñón, alcaparras, orégano'],
['Leonesa','De la Tierra','tomate, mozzarella, cecina, castañas en almíbar, parmesano, orégano'],
['Tío Joroba','Picantes','tomate, mozzarella, pimiento agridulce, jamón serrano, champiñón, pepperoni, ajo, tabasco, orégano'],
['Mexicali','Picantes','tomate, mozzarella, chorizo, chiles, huevo batido, pimientos, orégano'],
['Siciliana','Picantes','tomate, mozzarella, bacon, cebolla, gambas, chiles, nata, ajo, albahaca'],
['Dulce Canalla','Picantes','tomate, chorizo, mozzarella, chiles jalapeños, crema de queso Philadelphia, orégano'],
['Diávola','Picantes','tomate, mozzarella, pepperoni, pimientos, bacon, tabasco, ajo, orégano'],
['Phil-ippo','Pizzas Phil','tomate, jamón cocido, crema de queso Philadelphia, mozzarella, orégano'],
['Al Pesto','Pizzas Phil','tomate, mozzarella, crema de queso Philadelphia, tomates cherry, parmesano, salsa de piñones al pesto, orégano']
];
