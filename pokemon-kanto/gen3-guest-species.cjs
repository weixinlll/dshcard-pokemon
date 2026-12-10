'use strict';

// Authored trainer guest compatibility. Original FRLG tables keep their scope.
const data=require('./public/data/gen3-guest-species.json');
const species=data.species;
const byId=new Map(species.map(row=>[row.id,row]));
const ids=Object.freeze(species.map(row=>row.id));
const progression=Object.fromEntries(species.map(row=>[row.id,row.progression]));
const appearances=data.appearances || [];
const appearanceIds=new Set(appearances.map(row=>row.id));
module.exports={data,species,byId,ids,progression,appearances,appearanceIds};
