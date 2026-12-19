import { PDFDocument, StandardFonts, rgb, degrees, pushGraphicsState, popGraphicsState, concatTransformationMatrix } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import titleUrl from '@fontsource/cinzel/files/cinzel-latin-400-normal.woff?url';
import boldUrl from '@fontsource/cinzel/files/cinzel-latin-700-normal.woff?url';
import scriptUrl from '@fontsource/pinyon-script/files/pinyon-script-latin-400-normal.woff?url';
import orgUrl from '@fontsource/dm-sans/files/dm-sans-latin-700-italic.woff?url';

const navy = rgb(.05,.23,.39);
const gold = rgb(.82,.61,.23);
const black = rgb(.07,.07,.08);
const white = rgb(1,1,1);

// Coordinates follow the 1280 by 905 reference, measured from the top.
function decorate(page) {
  function path(data, color, x=0, y=0, angle=0, scale=1) {
    page.drawSvgPath(data, { x, y:905-y, rotate:degrees(angle), scale, color });
  }
  function disk(x,y,size,color) {
    page.drawCircle({ x, y:905-y, size, color });
  }
  path('M1280 548 Q1196 792 957 905 H1280Z',rgb(.82,.85,.89));
  path('M1280 696 Q1170 846 988 905 H1280Z',rgb(.86,.7,.33));
  path('M1280 764 Q1170 872 1047 905 H1280Z',navy);
  path('M36 0 H174 V200 L105 278 L36 200Z',navy);
  path('M80 128 L56 181 L79 166 L82 194 L105 148 L129 194 L132 166 L155 181 L130 128Z',gold);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    disk(106+45*Math.cos(a),106+45*Math.sin(a),12,gold);
  }
  for(const [radius,color] of [[53,gold],[48,rgb(1,.88,.5)],[42,gold],[38,black],[28,rgb(.19,.41,.65)],[21,black]]) {
    disk(106,106,radius,color);
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const x=106+23*Math.sin(a), y=106+23*Math.cos(a);
    disk(x,y,7,black);
    disk(x,y,3.6,rgb(1,.76,.1));
  }
  const scroll = 'M0 0 H89 Q95 0 90 4 Q82 8 80 15 Q73 5 60 4 L0 3Z M109 47 C97 25 121 10 135 33 C153 65 83 81 81 42 C79 8 131 -20 160 31 C202 111 258 54 229 17 C207 -10 161 15 178 42 C191 62 220 51 213 33 Q209 22 201 28 C185 35 188 12 207 18 C245 31 204 86 173 48 C144 10 216 -27 243 17 C278 68 191 104 156 40 C127 -10 80 10 92 47 C99 67 139 57 129 36 Q120 21 118 40 Q118 53 109 47Z M165 37 C146 -1 180 -10 177 6 Q161 16 165 37Z M128 68 Q142 48 162 61 Q142 57 136 73 Q126 82 128 68Z';
  for(const [x,y,angle] of [[998,25,0],[282,876,180]]) {
    path(scroll,gold,x,y,angle);
    const top=angle===0;
    const axis = top ? 1245 : 35;
    page.pushOperators(pushGraphicsState(), concatTransformationMatrix(-1,0,0,1,2*axis,0));
    path(scroll,rgb(.69,.46,.18),top?1245:35,top?270:631,top?90:-90,.69);
    page.pushOperators(popGraphicsState());
  }
  for(const side of [-1,1]){
    for(let i=0;i<14;i++){
      const a=.91+i*.165;
      const x=640+side*224*Math.sin(a), y=536-224*Math.cos(a);
      for(const tilt of [-36,36]){
        path('M0 0 Q-19 -21 0 -41 Q19 -21 0 0Z',rgb(.977,.962,.93),x,y,side*(90-a*180/Math.PI)+tilt);
      }
    }
  }
  page.drawLine({start:{x:236,y:417},end:{x:1044,y:417},thickness:2,color:gold});
  for(const angle of [0,180]){
    path('M0 0 C-30 -18 -53 4 -23 0 L0 -8 L14 0 L0 -5 C-35 4 -47 -13 0 2Z M-130 0 L-42 -1 L-42 1Z',black,640,279,angle);
    disk(angle?760:520,279,2,black);
  }
}

export async function saveCertificate({name, organization}) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  let signatureFont;
  async function embed(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Certificate font unavailable');
    const bytes = await response.arrayBuffer();
    if (url === scriptUrl) signatureFont = fontkit.create(new Uint8Array(bytes));
    return pdf.embedFont(bytes, { subset:true, features:{liga:false} });
  }
  const [title,bold,script,org,body,label] = await Promise.all([
    embed(titleUrl),embed(boldUrl),embed(scriptUrl),embed(orgUrl),
    pdf.embedFont(StandardFonts.TimesRoman),pdf.embedFont(StandardFonts.HelveticaBold)
  ]);
  const page = pdf.addPage([842,595.33]);
  decorate(page);
  function line(text,font,baseline,size,maxWidth,color=navy) {
    const width = font.widthOfTextAtSize(text,1);
    size = Math.min(size,maxWidth/width);
    page.drawText(text,{font,size,color,x:(1280-width*size)/2,y:905-baseline});
  }
  line('CERTIFICATE',title,184,119,766);
  line('OF PARTICIPATION',title,237,30,280);
  line('This Certificate is Proudly Presented to',title,362,41,870);
  const run = signatureFont.layout(name);
  const box = run.bbox;
  const size = Math.min(78, 1020 / script.widthOfTextAtSize(name,1), 82*signatureFont.unitsPerEm/box.height);
  line(name,script,478 + Math.min(0,box.minY*size/signatureFont.unitsPerEm),size,1020,rgb(.62,.09,.11));
  line('From',label,547,27,75);
  const organizationLabel = organization.replace(/\b[a-z]/g, letter => letter.toUpperCase());
  line(organizationLabel,org,596,33,1030,rgb(.12,.31,.56));
  line('For participating in SAP Inside Track Kolkata 2026 – Business AI Edition, held',body,650,29,950);
  line('on 14th November 2026 at Sister Nivedita University, Kolkata. We appreciate',body,690,29,950);
  line('their enthusiasm and participation in making the event a success.',body,730,29,950);
  line('Innovate. Connect. Learn.',bold,829,46,660);
  page.scaleContent(842/1280,595.33/905);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([await pdf.save()], {type:'application/pdf'}));
  link.download = 'SIT_Kolkata_2026_' + name.replace(/\s+/g,'_') + '.pdf';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),60000);
}
