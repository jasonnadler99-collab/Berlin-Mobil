// Downloads unchanged, explicitly licensed originals from Commons. Run node scripts/import-media080.cjs.
const fs=require('node:fs/promises'),path=require('node:path');
const files=[
  {
    "id": "u2004",
    "file": "ubahn-door-2004.ogg",
    "title": "U-Bahn Berlin Zurueckbleiben bitte.ogg",
    "author": "Nicklas Meyer",
    "license": "CC BY-SA 2.0 DE",
    "page": "https://commons.wikimedia.org/wiki/File:U-Bahn_Berlin_Zurueckbleiben_bitte.ogg"
  },
  {
    "id": "s485door",
    "file": "sbahn-485-door.ogg",
    "title": "S-Bahn Berlin - Tür schließen.ogg",
    "author": "Mopshase12",
    "license": "Public domain",
    "page": "https://commons.wikimedia.org/wiki/File:S-Bahn_Berlin_-_T%C3%BCr_schlie%C3%9Fen.ogg"
  }
];
(async()=>{let dir=path.join(__dirname,'../assets/audio/berlin');await fs.mkdir(dir,{recursive:true});let errors=[];for(let a of files){try{let name=a.title.replace(/ /g,'_'),hash=require('node:crypto').createHash('md5').update(name).digest('hex'),url='https://upload.wikimedia.org/wikipedia/commons/'+hash[0]+'/'+hash.slice(0,2)+'/'+encodeURIComponent(name);let r=await fetch(url,{headers:{'User-Agent':'BerlinMobilMediaImporter/0.8.0 (educational simulation; GitHub jasonnadler99-collab/Berlin-Mobil)'}});if(!r.ok)throw Error(r.status);let bytes=Buffer.from(await r.arrayBuffer());if(bytes.length<32||bytes.length>40000000||bytes.subarray(0,4).toString()!=='OggS')throw Error('not Ogg audio');await fs.writeFile(path.join(dir,a.file),bytes);console.log(a.file,bytes.length)}catch(e){errors.push(a.file+': '+e.message)}}await fs.writeFile(path.join(dir,'CREDITS.json'),JSON.stringify(files,null,2));if(errors.length){console.error(errors);process.exitCode=1}})();
