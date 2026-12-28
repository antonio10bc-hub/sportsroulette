// DIBUJOS de los deportes en cuadros: los mismos en la ruleta (vóxeles) y en la interfaz (SVG).
export const COL = { n: 0x2a1c12, w: 0xffffff, r: 0xf0503c, g: 0xd8ee4a, G: 0xaac42e, b: 0x4f9fe8, s: 0xdfe6ee, m: 0x9a5a34, y: 0xffcf6e, o: 0xf08a3c, t: 0x3fc4b4, v: 0x5cb85a, p: 0xff9ec4 };
export const DIB = {
  bolos: ['....nnn....', '...nwwwn...', '...nwwwn...', '...nrrrn...', '...nwwwn...', '..nwwwwwn..', '.nwwwwwwwn.', '.nwwwwwwsn.', '.nwwwwwwsn.', '..nwwwwsn..', '...nnnnn...'],
  arco: ['...nnnnn...', '..nwwwwwn..', '.nwbbbbbwn.', 'nwbbrrrbbwn', 'nwbrryrrbwn', 'nwbryyyrbwn', 'nwbrryrrbwn', 'nwbbrrrbbwn', '.nwbbbbbwn.', '..nwwwwwn..', '...nnnnn...'],
  baloncesto: ['...nnnnn...', '..nonooon..', '.noonoonon.', 'nooonoonoon', 'nnoonoonoon', 'noonnnnnnnn', 'nooonoonoon', 'nooonoonoon', '.noonoonon.', '..nonooon..', '...nnnnn...'],
  golf: ['....nnnn...', '....nrrrnn.', '....nrrrrrn', '....nrrrnn.', '....nnnn...', '....nw.....', '....nw.....', '..nnnwnnn..', '.nvvvnvvvn.', 'nvvvvvvvvvn', '.nnnnnnnnn.'],
  padel: ['...nnnnn...', '..ntttttn..', '.nttwtwttn.', '.ntttttttn.', '.nttwtwttn.', '.ntttttttn.', '..ntttttn..', '...nntnn...', '....nyn....', '....nyn....', '....nnn....'],
  especial: ['.....n.....', '....nyn....', '....nyn....', '.nnnyyynnn.', 'nyyyywyyyyn', '.nyyywyyyn.', '..nyyyyyn..', '..nyyyyyn..', '.nyyynyyyn.', '.nyyn.nyyn.', '.nnn...nnn.'],
  comba: ['.nnnnnnnnn.', 'nrrrrrrrrrn', 'nrnnnnnnnrn', 'nrn.nyn.nrn', 'nrn.nnn.nrn', 'nyn.nbn.nyn', 'nynnbbbnnyn', 'nyn.nbn.nyn', 'nnn.nnn.nnn', '...nn.nn...', '...........'],
  vallas: ['nnnnnnnnnnn', 'nwwrrwwrrwn', 'nwwrrwwrrwn', 'nnnnnnnnnnn', '.nwn...nwn.', '.nwn...nwn.', '.nwn...nwn.', '.nwn...nwn.', '.nwnn.nnwn.', 'nwwwn.nwwwn', 'nnnnn.nnnnn'],
  penaltis: ['nnnnnnnnnnn', 'nwwwwwwwwwn', 'nwnsnsnsnwn', 'nwsnsnsnswn', 'nwnsnsnsnwn', 'nwsnnnnnswn', 'nwnnwwwnnwn', 'nwnwwnwwnwn', 'nnnwnnnwnnn', '..nnwwwnn..', '...nnnnn...'],
  martillo: ['nnnn.......', 'nyyyn......', 'nynynn.....', 'nyyynsn....', '.nnnnnsn...', '.....nsnnn.', '......nnbbn', '.....nbbwbn', '.....nbbbbn', '.....nbbbbn', '......nnnn.'],
  curling: ['...........', '....nnnnn..', '...nrrrrrn.', '...nrnnnnn.', '..nnrnnn...', '.nssssssnn.', 'nssssssssmn', 'nrrrrrrrrrn', 'nmmmmmmmmmn', '.nmmmmmmmn.', '..nnnnnnn..'],
  beisbol: ['........nnn', '.......nyon', '......nyoon', '.....nyoon.', '....nyoon..', '...nyoon...', '..nyonnnn..', '.nyonwwrwn.', 'nnonnwrwwn.', 'nrn.nwrwwn.', '.n...nnnn..'],
  halterofilia: ['...........', '.nn.....nn.', 'nrrn...nrrn', 'nrrn...nrrn', 'nrrnnnnnrrn', 'nrrsssssrrn', 'nrrnnnnnrrn', 'nrrn...nrrn', 'nrrn...nrrn', '.nn.....nn.', '...........'],
  eslalon: ['.nnnn......', 'nrrrrnn....', 'nrwwrrrnn..', 'nrrrrrrrrn.', 'nrrrrrnnn..', 'nwnnnn.....', 'nwn...nnnn.', 'nwn..nbbbn.', 'nwnnnbbnn..', 'nwwwwwwwwnn', 'nnnnnnnnnnn'],
  toro: ['nn.......nn', 'nwn.....nwn', 'nwwnnnnnwwn', '.nnmmmmmnn.', 'nmnmmmmmnmn', '.nnwnmnwnn.', '..nmmmmmn..', '..npppppn..', '..npnpnpn..', '..nnyyynn..', '....nnn....'],
  escalada: ['nnnnnnnnnnn', 'nsssssssssn', 'nsnnnsssssn', 'nnrrrnsnnsn', 'nsnnnsnyynn', 'nssssssnnsn', 'nssnnsssssn', 'nsnbbnsnnnn', 'nssnnsnvvvn', 'nsssssssnnn', 'nnnnnnnnnnn'],
  tenis: ['...nnnnn...', '..nggwggn..', '.ngggwgggn.', 'nggggwggggn', 'nwggwgggggn', 'nggwgggggwn', 'nwwggggwwGn', 'ngggggwgGGn', '.ngggwggGn.', '..nggwgGn..', '...nnnnn...'],
};
const hex = n => '#' + n.toString(16).padStart(6, '0');
export const icono = d => `<svg class="ico" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true">${DIB[d].map((r, y) => [...r].map((c, x) => c === '.' ? '' : `<path fill="${hex(COL[c])}" d="M${x} ${y}h1.02v1.02h-1.02z"/>`).join('')).join('')}</svg>`;
