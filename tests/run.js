// node tests/run.js            every suite
// node tests/run.js scales mic only these (scales, pages, menus, tips, hollow, story, bosses, bots, chords, mic, strums, hollowmic, bossmic, record, robust, builder)
// node tests/run.js journey     Hollowstring from Begin to the ending (long, so not part of the full run)
const L=require('./lib'),EXTRA=['journey'],ALL=['scales','pages','menus','tips','hollow','story','bosses','bots','chords','mic','strums','hollowmic','bossmic','record','robust','builder'];
(async()=>{const want=process.argv.slice(2),bad=want.filter(x=>!ALL.includes(x)&&!EXTRA.includes(x));if(bad.length){console.log('No such suite: '+bad.join(', ')+'. Suites: '+[...ALL,...EXTRA].join(', '));process.exit(2)}
 const s=await L.serve();try{for(const n of want.length?want:ALL){const t=Date.now();console.log('\n'+n);try{await require('./arcade/'+n)(L,s.url)}catch(e){L.check(n+' suite ran',false,e.stack.split('\n').slice(0,2).join(' '))}console.log('  ('+Math.round((Date.now()-t)/1000)+' s)')}}finally{s.close()}
 console.log(`\n${L.R.pass} passed, ${L.R.fail.length} failed, ${L.R.known.length} known limits`);if(L.R.fail.length)console.log('Failed: '+L.R.fail.join('; '));process.exit(L.R.fail.length?1:0)})();
