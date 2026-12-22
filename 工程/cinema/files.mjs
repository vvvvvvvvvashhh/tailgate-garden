export const allSets='boardwalk cedarhouse maplehouse redtower redbarn store pine mapletree birch sycamore beetle roses leafhedge gardenwall picket pipe hydrant bluebox pump palmtree parasolstand tentreal tent stall funwheel mill orchard market shop billboard cartstand pool waterslide arch'.split(' ');
export const pickup='pickup teal pilot sunbow dewbell frost twine mitten fieldbox canteen'.split(' ');
export const crew='coachrig journalrig collectorrig courierrig arrowsrig basketrig drumrig flagrig floatrig fridgerig hornrig hoserig lanternrig magicrig skirig taperig wrenchrig balerig potsrig gardener spring stilts fan kite parasol rocket'.split(' ');
export const cast=(cars=[],extras=[])=>[...new Set([...allSets,...cars.flatMap(id=>id==='teal'?pickup:id),...extras])];
