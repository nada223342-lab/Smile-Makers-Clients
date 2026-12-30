'use strict';
const {db,esc,safeURL,read,write,list,matches}=SM,$=s=>document.querySelector(s);let lang=read('sm-language','ar'),data=structuredClone(SM_SEED),filter='all',groupFilter='all',featured=false,session=null,loading=false,authMode='login';
let cart=read('sm-cart',{}),favs=read('sm-favs',[]);if(!cart||typeof cart!=='object'||Array.isArray(cart))cart={};if(!Array.isArray(favs))favs=[];
const t=(ar,en)=>lang==='ar'?ar:en,field=(o,k)=>o?.[k+'_'+lang]||o?.[k+'_ar']||'';
const priceFormat=new Intl.NumberFormat('en-US',{numberingSystem:'latn',maximumFractionDigits:2});
const money=n=>priceFormat.format(n)+' '+t('ر.س','SAR');
const groupMeta={
 home_school:[['تجهيزات غرف ألعاب المنازل والمدارس','Home & school playroom equipment'],5],
 center_halls:[['تجهيزات صالات الألعاب (المراكز)','Play-centre equipment'],6],
 challenge:[['المتاهات','Mazes'],10],
 trampoline:[['الترامبولين','Trampoline'],20],
 climbing:[['التسلق','Climbing'],30],
 slides:[['الزحاليق','Slides'],40],
 softplay:[['السوفت بلاي','Soft play'],50],
 installation:[['لوازم التركيب','Installation supplies'],60],
 sand:[['الرمل وملحقاته','Sand & accessories'],70],
 flooring:[['الأرضيات والحماية','Flooring & protection'],80],
 foam:[['الفوم والحماية','Foam & safety'],90],
 safety:[['الحواجز والسلامة','Barriers & safety'],100],
 interactive:[['الألعاب التفاعلية','Interactive games'],110],
 rides:[['الألعاب الدوارة','Rides'],120],
 roadplay:[['ألعاب الطرق والتمثيل','Role-play & road games'],130],
 inflatable:[['الألعاب الهوائية','Inflatables'],140],
 other:[['منتجات أخرى','Other products'],999]
};
const rowMeta={halls:['صالات الألعاب','Play centres'],mazes:['المتاهات','Mazes'],trampoline:['الترامبولين','Trampolines'],balls:['أحواض الكور','Ball pits'],slides:['الزحاليق','Slides'],rooms:['تجهيزات الغرف','Playrooms']};
const rowType=p=>{const m=String(p?.aliases||'').match(/sm-row:([a-z]+)/);return m?m[1]:''};
const groupLabel=k=>{const g=groupMeta[k]||groupMeta.other;return t(g[0][0],g[0][1])};
const groupOrder=k=>(groupMeta[k]||groupMeta.other)[1];
const discountPct=p=>Math.max(0,Math.min(100,Number(p?.discount_percent)||0));
const unitPrice=p=>{const base=Number(p?.price)||0;return Math.round((base*(1-discountPct(p)/100))*100)/100};
const hasPrice=p=>p?.price_visible!==false;
const vatRate=.15;
const vatAmount=()=>Math.round(total()*vatRate*100)/100;
const grandTotal=()=>Math.round((total()+vatAmount())*100)/100;
const stableProductSort=(a,b)=>{const ao=Number(a?.sort_order),bo=Number(b?.sort_order);if(Number.isFinite(ao)&&Number.isFinite(bo)&&ao!==bo)return ao-bo;const ac=String(a?.created_at||''),bc=String(b?.created_at||'');if(ac&&bc&&ac!==bc)return ac.localeCompare(bc);if(ac&&!bc)return -1;if(!ac&&bc)return 1;return String(a?.id||'').localeCompare(String(b?.id||''));};
let numberedProducts=null,numberMap=new Map();const productNumber=p=>{if(numberedProducts!==data.sm_products){numberedProducts=data.sm_products;numberMap=new Map([...numberedProducts].sort(stableProductSort).map((x,i)=>[x.id,i+1]));}return numberMap.get(p.id)||'';};

const localThumbs={"assets/catalog-1.webp":"assets/thumbs/catalog-1.webp","assets/catalog-10.webp":"assets/thumbs/catalog-10.webp","assets/catalog-11.webp":"assets/thumbs/catalog-11.webp","assets/catalog-12.webp":"assets/thumbs/catalog-12.webp","assets/catalog-13.webp":"assets/thumbs/catalog-13.webp","assets/catalog-14.webp":"assets/thumbs/catalog-14.webp","assets/catalog-15.webp":"assets/thumbs/catalog-15.webp","assets/catalog-16.webp":"assets/thumbs/catalog-16.webp","assets/catalog-17.webp":"assets/thumbs/catalog-17.webp","assets/catalog-18.webp":"assets/thumbs/catalog-18.webp","assets/catalog-19.webp":"assets/thumbs/catalog-19.webp","assets/catalog-2.webp":"assets/thumbs/catalog-2.webp","assets/catalog-20.webp":"assets/thumbs/catalog-20.webp","assets/catalog-2026-12/halls/design-007.webp":"assets/thumbs/catalog-2026-12/halls/design-007.webp","assets/catalog-2026-12/halls/design-009.webp":"assets/thumbs/catalog-2026-12/halls/design-009.webp","assets/catalog-2026-12/halls/design-014.webp":"assets/thumbs/catalog-2026-12/halls/design-014.webp","assets/catalog-2026-12/halls/design-019.webp":"assets/thumbs/catalog-2026-12/halls/design-019.webp","assets/catalog-2026-12/halls/design-021.webp":"assets/thumbs/catalog-2026-12/halls/design-021.webp","assets/catalog-2026-12/halls/design-022.webp":"assets/thumbs/catalog-2026-12/halls/design-022.webp","assets/catalog-2026-12/halls/design-024.webp":"assets/thumbs/catalog-2026-12/halls/design-024.webp","assets/catalog-2026-12/halls/design-026.webp":"assets/thumbs/catalog-2026-12/halls/design-026.webp","assets/catalog-2026-12/halls/design-031.webp":"assets/thumbs/catalog-2026-12/halls/design-031.webp","assets/catalog-2026-12/halls/design-034.webp":"assets/thumbs/catalog-2026-12/halls/design-034.webp","assets/catalog-2026-12/halls/design-035.webp":"assets/thumbs/catalog-2026-12/halls/design-035.webp","assets/catalog-2026-12/halls/design-037.webp":"assets/thumbs/catalog-2026-12/halls/design-037.webp","assets/catalog-2026-12/halls/design-038.webp":"assets/thumbs/catalog-2026-12/halls/design-038.webp","assets/catalog-2026-12/halls/design-039.webp":"assets/thumbs/catalog-2026-12/halls/design-039.webp","assets/catalog-2026-12/halls/design-040.webp":"assets/thumbs/catalog-2026-12/halls/design-040.webp","assets/catalog-2026-12/halls/design-041.webp":"assets/thumbs/catalog-2026-12/halls/design-041.webp","assets/catalog-2026-12/halls/design-042.webp":"assets/thumbs/catalog-2026-12/halls/design-042.webp","assets/catalog-2026-12/halls/design-044.webp":"assets/thumbs/catalog-2026-12/halls/design-044.webp","assets/catalog-2026-12/halls/design-047.webp":"assets/thumbs/catalog-2026-12/halls/design-047.webp","assets/catalog-2026-12/halls/design-049.webp":"assets/thumbs/catalog-2026-12/halls/design-049.webp","assets/catalog-2026-12/halls/design-051.webp":"assets/thumbs/catalog-2026-12/halls/design-051.webp","assets/catalog-2026-12/halls/design-055.webp":"assets/thumbs/catalog-2026-12/halls/design-055.webp","assets/catalog-2026-12/halls/design-056.webp":"assets/thumbs/catalog-2026-12/halls/design-056.webp","assets/catalog-2026-12/halls/design-057.webp":"assets/thumbs/catalog-2026-12/halls/design-057.webp","assets/catalog-2026-12/halls/design-058.webp":"assets/thumbs/catalog-2026-12/halls/design-058.webp","assets/catalog-2026-12/halls/design-060.webp":"assets/thumbs/catalog-2026-12/halls/design-060.webp","assets/catalog-2026-12/halls/design-065.webp":"assets/thumbs/catalog-2026-12/halls/design-065.webp","assets/catalog-2026-12/halls/design-067.webp":"assets/thumbs/catalog-2026-12/halls/design-067.webp","assets/catalog-2026-12/halls/design-068.webp":"assets/thumbs/catalog-2026-12/halls/design-068.webp","assets/catalog-2026-12/halls/design-069.webp":"assets/thumbs/catalog-2026-12/halls/design-069.webp","assets/catalog-2026-12/halls/design-070.webp":"assets/thumbs/catalog-2026-12/halls/design-070.webp","assets/catalog-2026-12/halls/design-071.webp":"assets/thumbs/catalog-2026-12/halls/design-071.webp","assets/catalog-2026-12/halls/design-072.webp":"assets/thumbs/catalog-2026-12/halls/design-072.webp","assets/catalog-2026-12/halls/design-074.webp":"assets/thumbs/catalog-2026-12/halls/design-074.webp","assets/catalog-2026-12/halls/design-076.webp":"assets/thumbs/catalog-2026-12/halls/design-076.webp","assets/catalog-2026-12/halls/design-077.webp":"assets/thumbs/catalog-2026-12/halls/design-077.webp","assets/catalog-2026-12/halls/design-079.webp":"assets/thumbs/catalog-2026-12/halls/design-079.webp","assets/catalog-2026-12/halls/design-080.webp":"assets/thumbs/catalog-2026-12/halls/design-080.webp","assets/catalog-2026-12/halls/design-081.webp":"assets/thumbs/catalog-2026-12/halls/design-081.webp","assets/catalog-2026-12/halls/design-083.webp":"assets/thumbs/catalog-2026-12/halls/design-083.webp","assets/catalog-2026-12/halls/design-085.webp":"assets/thumbs/catalog-2026-12/halls/design-085.webp","assets/catalog-2026-12/halls/design-086.webp":"assets/thumbs/catalog-2026-12/halls/design-086.webp","assets/catalog-2026-12/halls/design-088.webp":"assets/thumbs/catalog-2026-12/halls/design-088.webp","assets/catalog-2026-12/halls/design-091.webp":"assets/thumbs/catalog-2026-12/halls/design-091.webp","assets/catalog-2026-12/halls/design-094.webp":"assets/thumbs/catalog-2026-12/halls/design-094.webp","assets/catalog-2026-12/halls/design-096.webp":"assets/thumbs/catalog-2026-12/halls/design-096.webp","assets/catalog-2026-12/halls/design-097.webp":"assets/thumbs/catalog-2026-12/halls/design-097.webp","assets/catalog-2026-12/halls/design-099.webp":"assets/thumbs/catalog-2026-12/halls/design-099.webp","assets/catalog-2026-12/halls/design-100.webp":"assets/thumbs/catalog-2026-12/halls/design-100.webp","assets/catalog-2026-12/halls/design-101.webp":"assets/thumbs/catalog-2026-12/halls/design-101.webp","assets/catalog-2026-12/rooms/design-001.webp":"assets/thumbs/catalog-2026-12/rooms/design-001.webp","assets/catalog-2026-12/rooms/design-002.webp":"assets/thumbs/catalog-2026-12/rooms/design-002.webp","assets/catalog-2026-12/rooms/design-003.webp":"assets/thumbs/catalog-2026-12/rooms/design-003.webp","assets/catalog-2026-12/rooms/design-004.webp":"assets/thumbs/catalog-2026-12/rooms/design-004.webp","assets/catalog-2026-12/rooms/design-005.webp":"assets/thumbs/catalog-2026-12/rooms/design-005.webp","assets/catalog-2026-12/rooms/design-006.webp":"assets/thumbs/catalog-2026-12/rooms/design-006.webp","assets/catalog-2026-12/rooms/design-008.webp":"assets/thumbs/catalog-2026-12/rooms/design-008.webp","assets/catalog-2026-12/rooms/design-010.webp":"assets/thumbs/catalog-2026-12/rooms/design-010.webp","assets/catalog-2026-12/rooms/design-011.webp":"assets/thumbs/catalog-2026-12/rooms/design-011.webp","assets/catalog-2026-12/rooms/design-012.webp":"assets/thumbs/catalog-2026-12/rooms/design-012.webp","assets/catalog-2026-12/rooms/design-013.webp":"assets/thumbs/catalog-2026-12/rooms/design-013.webp","assets/catalog-2026-12/rooms/design-015.webp":"assets/thumbs/catalog-2026-12/rooms/design-015.webp","assets/catalog-2026-12/rooms/design-016.webp":"assets/thumbs/catalog-2026-12/rooms/design-016.webp","assets/catalog-2026-12/rooms/design-017.webp":"assets/thumbs/catalog-2026-12/rooms/design-017.webp","assets/catalog-2026-12/rooms/design-018.webp":"assets/thumbs/catalog-2026-12/rooms/design-018.webp","assets/catalog-2026-12/rooms/design-020.webp":"assets/thumbs/catalog-2026-12/rooms/design-020.webp","assets/catalog-2026-12/rooms/design-023.webp":"assets/thumbs/catalog-2026-12/rooms/design-023.webp","assets/catalog-2026-12/rooms/design-025.webp":"assets/thumbs/catalog-2026-12/rooms/design-025.webp","assets/catalog-2026-12/rooms/design-027.webp":"assets/thumbs/catalog-2026-12/rooms/design-027.webp","assets/catalog-2026-12/rooms/design-028.webp":"assets/thumbs/catalog-2026-12/rooms/design-028.webp","assets/catalog-2026-12/rooms/design-029.webp":"assets/thumbs/catalog-2026-12/rooms/design-029.webp","assets/catalog-2026-12/rooms/design-030.webp":"assets/thumbs/catalog-2026-12/rooms/design-030.webp","assets/catalog-2026-12/rooms/design-032.webp":"assets/thumbs/catalog-2026-12/rooms/design-032.webp","assets/catalog-2026-12/rooms/design-033.webp":"assets/thumbs/catalog-2026-12/rooms/design-033.webp","assets/catalog-2026-12/rooms/design-036.webp":"assets/thumbs/catalog-2026-12/rooms/design-036.webp","assets/catalog-2026-12/rooms/design-043.webp":"assets/thumbs/catalog-2026-12/rooms/design-043.webp","assets/catalog-2026-12/rooms/design-045.webp":"assets/thumbs/catalog-2026-12/rooms/design-045.webp","assets/catalog-2026-12/rooms/design-046.webp":"assets/thumbs/catalog-2026-12/rooms/design-046.webp","assets/catalog-2026-12/rooms/design-048.webp":"assets/thumbs/catalog-2026-12/rooms/design-048.webp","assets/catalog-2026-12/rooms/design-050.webp":"assets/thumbs/catalog-2026-12/rooms/design-050.webp","assets/catalog-2026-12/rooms/design-052.webp":"assets/thumbs/catalog-2026-12/rooms/design-052.webp","assets/catalog-2026-12/rooms/design-053.webp":"assets/thumbs/catalog-2026-12/rooms/design-053.webp","assets/catalog-2026-12/rooms/design-054.webp":"assets/thumbs/catalog-2026-12/rooms/design-054.webp","assets/catalog-2026-12/rooms/design-059.webp":"assets/thumbs/catalog-2026-12/rooms/design-059.webp","assets/catalog-2026-12/rooms/design-061.webp":"assets/thumbs/catalog-2026-12/rooms/design-061.webp","assets/catalog-2026-12/rooms/design-062.webp":"assets/thumbs/catalog-2026-12/rooms/design-062.webp","assets/catalog-2026-12/rooms/design-063.webp":"assets/thumbs/catalog-2026-12/rooms/design-063.webp","assets/catalog-2026-12/rooms/design-064.webp":"assets/thumbs/catalog-2026-12/rooms/design-064.webp","assets/catalog-2026-12/rooms/design-066.webp":"assets/thumbs/catalog-2026-12/rooms/design-066.webp","assets/catalog-2026-12/rooms/design-073.webp":"assets/thumbs/catalog-2026-12/rooms/design-073.webp","assets/catalog-2026-12/rooms/design-075.webp":"assets/thumbs/catalog-2026-12/rooms/design-075.webp","assets/catalog-2026-12/rooms/design-078.webp":"assets/thumbs/catalog-2026-12/rooms/design-078.webp","assets/catalog-2026-12/rooms/design-082.webp":"assets/thumbs/catalog-2026-12/rooms/design-082.webp","assets/catalog-2026-12/rooms/design-084.webp":"assets/thumbs/catalog-2026-12/rooms/design-084.webp","assets/catalog-2026-12/rooms/design-087.webp":"assets/thumbs/catalog-2026-12/rooms/design-087.webp","assets/catalog-2026-12/rooms/design-089.webp":"assets/thumbs/catalog-2026-12/rooms/design-089.webp","assets/catalog-2026-12/rooms/design-090.webp":"assets/thumbs/catalog-2026-12/rooms/design-090.webp","assets/catalog-2026-12/rooms/design-092.webp":"assets/thumbs/catalog-2026-12/rooms/design-092.webp","assets/catalog-2026-12/rooms/design-093.webp":"assets/thumbs/catalog-2026-12/rooms/design-093.webp","assets/catalog-2026-12/rooms/design-095.webp":"assets/thumbs/catalog-2026-12/rooms/design-095.webp","assets/catalog-2026-12/rooms/design-098.webp":"assets/thumbs/catalog-2026-12/rooms/design-098.webp","assets/catalog-21.webp":"assets/thumbs/catalog-21.webp","assets/catalog-22.webp":"assets/thumbs/catalog-22.webp","assets/catalog-23.webp":"assets/thumbs/catalog-23.webp","assets/catalog-24.webp":"assets/thumbs/catalog-24.webp","assets/catalog-26.webp":"assets/thumbs/catalog-26.webp","assets/catalog-27.webp":"assets/thumbs/catalog-27.webp","assets/catalog-28.webp":"assets/thumbs/catalog-28.webp","assets/catalog-29.webp":"assets/thumbs/catalog-29.webp","assets/catalog-3.webp":"assets/thumbs/catalog-3.webp","assets/catalog-30.webp":"assets/thumbs/catalog-30.webp","assets/catalog-31.webp":"assets/thumbs/catalog-31.webp","assets/catalog-33.webp":"assets/thumbs/catalog-33.webp","assets/catalog-34.webp":"assets/thumbs/catalog-34.webp","assets/catalog-4.webp":"assets/thumbs/catalog-4.webp","assets/catalog-6.webp":"assets/thumbs/catalog-6.webp","assets/catalog-7.webp":"assets/thumbs/catalog-7.webp","assets/catalog-8.webp":"assets/thumbs/catalog-8.webp","assets/catalog-9.webp":"assets/thumbs/catalog-9.webp","assets/catalog-services.webp":"assets/thumbs/catalog-services.webp","assets/catalog-sheet.webp":"assets/thumbs/catalog-sheet.webp","assets/studio-2026-12/001.webp":"assets/thumbs/studio-2026-12/001.webp","assets/studio-2026-12/002.webp":"assets/thumbs/studio-2026-12/002.webp","assets/studio-2026-12/003.webp":"assets/thumbs/studio-2026-12/003.webp","assets/studio-2026-12/004.webp":"assets/thumbs/studio-2026-12/004.webp","assets/studio-2026-12/005.webp":"assets/thumbs/studio-2026-12/005.webp","assets/studio-2026-12/006.webp":"assets/thumbs/studio-2026-12/006.webp","assets/studio-2026-12/007.webp":"assets/thumbs/studio-2026-12/007.webp","assets/studio-2026-12/008.webp":"assets/thumbs/studio-2026-12/008.webp","assets/studio-2026-12/009.webp":"assets/thumbs/studio-2026-12/009.webp","assets/studio-2026-12/010.webp":"assets/thumbs/studio-2026-12/010.webp","assets/studio-2026-12/011.webp":"assets/thumbs/studio-2026-12/011.webp","assets/studio-2026-12/012.webp":"assets/thumbs/studio-2026-12/012.webp","assets/studio-2026-12/013.webp":"assets/thumbs/studio-2026-12/013.webp","assets/studio-2026-12/014.webp":"assets/thumbs/studio-2026-12/014.webp","assets/studio-2026-12/015.webp":"assets/thumbs/studio-2026-12/015.webp","assets/studio-2026-12/016.webp":"assets/thumbs/studio-2026-12/016.webp","assets/studio-2026-12/017.webp":"assets/thumbs/studio-2026-12/017.webp","assets/studio-2026-12/018.webp":"assets/thumbs/studio-2026-12/018.webp","assets/studio-2026-12/019.webp":"assets/thumbs/studio-2026-12/019.webp","assets/studio-2026-12/020.webp":"assets/thumbs/studio-2026-12/020.webp","assets/studio-2026-12/021.webp":"assets/thumbs/studio-2026-12/021.webp","assets/studio-2026-12/022.webp":"assets/thumbs/studio-2026-12/022.webp","assets/studio-2026-12/023.webp":"assets/thumbs/studio-2026-12/023.webp","assets/studio-2026-12/024.webp":"assets/thumbs/studio-2026-12/024.webp","assets/studio-2026-12/025.webp":"assets/thumbs/studio-2026-12/025.webp","assets/studio-2026-12/026.webp":"assets/thumbs/studio-2026-12/026.webp","assets/studio-2026-12/027.webp":"assets/thumbs/studio-2026-12/027.webp","assets/studio-2026-12/028.webp":"assets/thumbs/studio-2026-12/028.webp","assets/studio-2026-12/029.webp":"assets/thumbs/studio-2026-12/029.webp","assets/studio-2026-12/030.webp":"assets/thumbs/studio-2026-12/030.webp","assets/studio-2026-12/031.webp":"assets/thumbs/studio-2026-12/031.webp","assets/studio-2026-12/032.webp":"assets/thumbs/studio-2026-12/032.webp","assets/studio-2026-12/033.webp":"assets/thumbs/studio-2026-12/033.webp","assets/studio-2026-12/034.webp":"assets/thumbs/studio-2026-12/034.webp","assets/studio-2026-12/035.webp":"assets/thumbs/studio-2026-12/035.webp","assets/studio-2026-12/036.webp":"assets/thumbs/studio-2026-12/036.webp","assets/studio-2026-12/037.webp":"assets/thumbs/studio-2026-12/037.webp","assets/studio-2026-12/038.webp":"assets/thumbs/studio-2026-12/038.webp","assets/studio-2026-12/039.webp":"assets/thumbs/studio-2026-12/039.webp","assets/studio-2026-12/040.webp":"assets/thumbs/studio-2026-12/040.webp","assets/studio-2026-12/041.webp":"assets/thumbs/studio-2026-12/041.webp","assets/studio-2026-12/042.webp":"assets/thumbs/studio-2026-12/042.webp","assets/studio-2026-12/043.webp":"assets/thumbs/studio-2026-12/043.webp","assets/studio-2026-12/044.webp":"assets/thumbs/studio-2026-12/044.webp","assets/studio-2026-12/045.webp":"assets/thumbs/studio-2026-12/045.webp","assets/studio-2026-12/046.webp":"assets/thumbs/studio-2026-12/046.webp","assets/studio-2026-12/047.webp":"assets/thumbs/studio-2026-12/047.webp","assets/studio-2026-12/048.webp":"assets/thumbs/studio-2026-12/048.webp","assets/studio-2026-12/049.webp":"assets/thumbs/studio-2026-12/049.webp","assets/studio-2026-12/050.webp":"assets/thumbs/studio-2026-12/050.webp","assets/studio-2026-12/051.webp":"assets/thumbs/studio-2026-12/051.webp","assets/studio-2026-12/052.webp":"assets/thumbs/studio-2026-12/052.webp","assets/studio-2026-12/053.webp":"assets/thumbs/studio-2026-12/053.webp","assets/studio-2026-12/054.webp":"assets/thumbs/studio-2026-12/054.webp","assets/studio-2026-12/055.webp":"assets/thumbs/studio-2026-12/055.webp","assets/studio-2026-12/056.webp":"assets/thumbs/studio-2026-12/056.webp","assets/studio-2026-12/057.webp":"assets/thumbs/studio-2026-12/057.webp","assets/studio-2026-12/058.webp":"assets/thumbs/studio-2026-12/058.webp","assets/studio-2026-12/059.webp":"assets/thumbs/studio-2026-12/059.webp","assets/studio-2026-12/060.webp":"assets/thumbs/studio-2026-12/060.webp","assets/studio-2026-12/061.webp":"assets/thumbs/studio-2026-12/061.webp","assets/studio-2026-12/062.webp":"assets/thumbs/studio-2026-12/062.webp","assets/studio-2026-12/063.webp":"assets/thumbs/studio-2026-12/063.webp","assets/studio-2026-12/064.webp":"assets/thumbs/studio-2026-12/064.webp","assets/studio-2026-12/065.webp":"assets/thumbs/studio-2026-12/065.webp","assets/studio-2026-12/066.webp":"assets/thumbs/studio-2026-12/066.webp","assets/studio-2026-12/067.webp":"assets/thumbs/studio-2026-12/067.webp","assets/studio-2026-12/068.webp":"assets/thumbs/studio-2026-12/068.webp","assets/studio-2026-12/069.webp":"assets/thumbs/studio-2026-12/069.webp","assets/studio-2026-12/070.webp":"assets/thumbs/studio-2026-12/070.webp","assets/studio-2026-12/071.webp":"assets/thumbs/studio-2026-12/071.webp","assets/studio-2026-12/072.webp":"assets/thumbs/studio-2026-12/072.webp","assets/studio-2026-12/073.webp":"assets/thumbs/studio-2026-12/073.webp","assets/studio-2026-12/074.webp":"assets/thumbs/studio-2026-12/074.webp","assets/studio-2026-12/075.webp":"assets/thumbs/studio-2026-12/075.webp","assets/studio-2026-12/076.webp":"assets/thumbs/studio-2026-12/076.webp","assets/studio-2026-12/077.webp":"assets/thumbs/studio-2026-12/077.webp","assets/studio-2026-12/078.webp":"assets/thumbs/studio-2026-12/078.webp","assets/studio-2026-12/079.webp":"assets/thumbs/studio-2026-12/079.webp","assets/studio-2026-12/080.webp":"assets/thumbs/studio-2026-12/080.webp","assets/studio-2026-12/081.webp":"assets/thumbs/studio-2026-12/081.webp","assets/studio-2026-12/082.webp":"assets/thumbs/studio-2026-12/082.webp","assets/studio-2026-12/083.webp":"assets/thumbs/studio-2026-12/083.webp","assets/studio-2026-12/084.webp":"assets/thumbs/studio-2026-12/084.webp","assets/studio-2026-12/085.webp":"assets/thumbs/studio-2026-12/085.webp","assets/studio-2026-12/086.webp":"assets/thumbs/studio-2026-12/086.webp","assets/studio-2026-12/087.webp":"assets/thumbs/studio-2026-12/087.webp","assets/studio-2026-12/088.webp":"assets/thumbs/studio-2026-12/088.webp","assets/studio-2026-12/089.webp":"assets/thumbs/studio-2026-12/089.webp","assets/studio-2026-12/090.webp":"assets/thumbs/studio-2026-12/090.webp","assets/studio-2026-12/091.webp":"assets/thumbs/studio-2026-12/091.webp","assets/studio-2026-12/092.webp":"assets/thumbs/studio-2026-12/092.webp","assets/studio-2026-12/093.webp":"assets/thumbs/studio-2026-12/093.webp","assets/studio-2026-12/094.webp":"assets/thumbs/studio-2026-12/094.webp","assets/studio-2026-12/095.webp":"assets/thumbs/studio-2026-12/095.webp"};
function cardImage(value){try{const u=new URL(value,location.href);const known=u.origin===location.origin||u.origin==='https://bdrb49200-code.github.io'||u.origin==='https://nada223342-lab.github.io';const key=u.pathname.slice(u.pathname.indexOf('/assets/')+1);return known&&localThumbs[key]?safeURL(localThumbs[key]):safeURL(value)}catch{return safeURL(value)}}
/* NEW_CATALOG_2026_12 */
const NEW_CATALOG_2026_12={
 home_school:[1,2,3,4,5,6,8,10,11,12,13,15,16,17,18,20,23,25,27,28,29,30,32,33,36,43,45,46,48,50,52,53,54,59,61,62,63,64,66,73,75,78,82,84,87,89,90,92,93,95,98],
 center_halls:[7,9,14,19,21,22,24,26,31,34,35,37,38,39,40,41,42,44,47,49,51,55,56,57,58,60,65,67,68,69,70,71,72,74,76,77,79,80,81,83,85,86,88,91,94,96,97,99,100,101]
};
function applyNewCatalog202612(){
 const products=Array.isArray(data.sm_products)?data.sm_products:[];
 for(const [group,nums] of Object.entries(NEW_CATALOG_2026_12)){
  const source=products.filter(p=>p.group_key===group).sort(stableProductSort);
  source.forEach(p=>p.published=false);
  nums.forEach((n,i)=>{
   const p=source[i];
   if(!p)return;
   const folder=group==='home_school'?'rooms':'halls';
   const nn=String(n).padStart(3,'0');
   p.category='games';
   p.group_key=group;
   p.name_ar=`تصميم ${String(n).padStart(2,'0')}`;
   p.name_en=`Design ${n}`;
   p.image=`assets/catalog-2026-12/${folder}/design-${nn}.webp`;
   p.gallery=[];
   p.published=true;
   p.aliases=`${String(p.aliases||'').replace(/\s*catalog-2026-12:\d+/g,'').trim()} catalog-2026-12:${n}`.trim();
  });
 }
}


// Keep structured measurements editable. Render each value only once.
function sizeTitle(p){
 const title=field(p,'name');
 const length=String(p?.length_text||'').trim(),width=String(p?.width_text||'').trim();
 if(!length||!width)return '';
 const size=length+'×'+width;
 if(title!=='المقاس '+size && title!=='Size '+size)return '';
 const height=String(p.height_text||'').trim();
 const unit=/^[0-9]+(?:[.,][0-9]+)?$/.test(height)?t(' متر',' m'):'';
 const elevation=height?' '+t('ارتفاع','Height')+' '+esc(height)+unit:'';
 return '<span class="sizeTitle">'+t('المقاس','Size')+' <bdi dir="ltr">'+esc(size)+'</bdi>'+elevation+'</span>';
}
function productTitle(p){
 return sizeTitle(p)||esc(field(p,'name'));
}
function dimensionsLine(p){
 if(sizeTitle(p))return '';
 const vals=[
  p?.height_text?`${t('الارتفاع','Height')} ${esc(p.height_text)}`:'',
  p?.width_text?`${t('العرض','Width')} ${esc(p.width_text)}`:'',
  p?.length_text?`${t('الطول','Length')} ${esc(p.length_text)}`:''
 ].filter(Boolean);
 return vals.length?`<div class="productDimensionsInline">${vals.join(' <span class="dimX">×</span> ')}</div>`:'';
}


const paths={menu:'M4 6h16M4 12h16M4 18h16',search:'M21 21l-6-6M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',cart:'M5 7h14l2 14H3L5 7M8 8V6a4 4 0 0 1 8 0v2',heart:'M20 4c-3-2-6 0-8 2-2-2-5-4-8-2-5 4 0 10 8 16 8-6 13-12 8-16',home:'M2 11L12 3l10 8M5 9v12h14V9M10 21v-7h4v7',account:'M7 6a5 5 0 1 0 10 0 5 5 0 0 0-10 0M3 22v-3a9 9 0 0 1 18 0v3',box:'M3 6l9-4 9 4v13l-9 4-9-4V6M3 6l9 5 9-5M12 11v12',phone:'M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c-8 4-20-8-16-16'};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[n]||paths.box}"/></svg>`;
function toast(msg){$('#toast').textContent=msg;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',4000)}
let revealObserver=null;
function setupRevealAnimations(){if(revealObserver){revealObserver.disconnect();revealObserver=null;}}
function playAddBurst(button){
  if(!button)return;
  button.classList.remove('addImpact','addShockwave');
  void button.offsetWidth;
  button.classList.add('addImpact','addShockwave');
  setTimeout(()=>button.classList.remove('addImpact','addShockwave'),650);
}
function bounceElement(el,cls='uiBounce'){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),650)}
function route(){return location.hash.slice(1)||'home'}function go(r){if(route()===r)render();else location.hash=r;window.scrollTo(0,0)}
function open(title,html){$('#dialogTitle').textContent=title;$('#dialogBody').innerHTML=html;if(!$('#drawer').open)$('#drawer').showModal()}function close(){$('#drawer').close()}
function persist(){write('sm-cart',cart);write('sm-favs',favs);shell()}
function setting(){return data.sm_settings[0]||SM_SEED.sm_settings[0]}
function cleanUsername(v){return String(v||'').trim().replace(/\s+/g,' ')}
async function usernameEmail(username){const normalized=cleanUsername(username).toLocaleLowerCase('en-US');const bytes=new TextEncoder().encode(normalized);const hash=await crypto.subtle.digest('SHA-256',bytes);const hex=[...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('');return `u_${hex.slice(0,40)}@users.smilemakers.local`}
function accountName(user){return cleanUsername(user?.user_metadata?.username)||t('مستخدم','User')}
function phoneNumber(){return setting().phone||'0550204344'}
function whatsappDigits(){return String(setting().whatsapp||phoneNumber()||'').replace(/\D/g,'')}
function whatsappURL(){const n=whatsappDigits();return n?`https://wa.me/${n}`:''}
function mapURL(){return safeURL(setting().map||setting().location_url||'https://maps.google.com/?q=Riyadh,Saudi+Arabia')}
function locationText(){return field(setting(),'location')||t('الرياض، المملكة العربية السعودية','Riyadh, Saudi Arabia')}
function linkMeta(k){const links={whatsapp:{href:whatsappURL(),label:t('واتساب','WhatsApp')},instagram:{href:safeURL(setting().instagram),label:'Instagram'},facebook:{href:safeURL(setting().facebook),label:'Facebook'},tiktok:{href:safeURL(setting().tiktok),label:'TikTok'},youtube:{href:safeURL(setting().youtube),label:'YouTube'},catalog:{href:safeURL(setting().catalog),label:t('الكتالوج','Catalog')},website:{href:safeURL(setting().website),label:t('الموقع الإلكتروني','Website')},location:{href:mapURL(),label:t('الموقع','Location')},phone:{href:`tel:${phoneNumber()}`,label:t('اتصال','Call')}};return links[k]}
function externalLinks(keys,extra=''){return keys.map(k=>{const item=linkMeta(k);if(!item||!item.href)return '';const external=!item.href.startsWith('tel:');return `<a class="social ${extra} ${k}" href="${esc(item.href)}" ${external?'target="_blank" rel="noopener"':''}>${socialIcon(k)}<span>${esc(item.label)}</span></a>`}).join('')}
function socialLinks(){return externalLinks(['whatsapp','instagram','facebook','tiktok','youtube','catalog','location'])}
function contactCard(key,title,value){const item=linkMeta(key);if(!item||!item.href)return '';const external=!item.href.startsWith('tel:');return `<a class="contactCard ${key}" href="${esc(item.href)}" ${external?'target="_blank" rel="noopener"':''}><span class="contactCardIcon">${socialIcon(key)}</span><strong>${esc(title)}</strong><small>${esc(value)}</small></a>`}
function ensureFloatingWhatsApp(){let floating=$('.whatsappFloat');const url=whatsappURL();if(!url){if(floating)floating.remove();return;}if(!floating){floating=document.createElement('a');floating.className='whatsappFloat';document.body.appendChild(floating);}floating.href=url;floating.target='_blank';floating.rel='noopener';floating.innerHTML=`<span class="iconWrap">${socialIcon('whatsapp')}</span><span class="floatText">${t('واتساب','WhatsApp')}</span>`;floating.setAttribute('aria-label',t('واتساب','WhatsApp'));floating.onclick=()=>bounceElement(floating,'whatsappJump');}
function shell(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';$('#language').textContent=t('English','العربية');$('#brand').textContent=field(setting(),'brand');$('.logo img').src=safeURL(setting().logo||'assets/logo.jpg');$('#tagline').textContent=t('تجهيزات ألعاب الأطفال وقطع الغيار','Play equipment & spare parts');$('#menuIcon').innerHTML=icon('menu');$('#searchIcon').innerHTML=icon('search');$('#cartIcon').innerHTML=icon('cart')+`<b>${Object.values(cart).reduce((s,n)=>s+(Number(n)||0),0)}</b>`;$('#query').placeholder=t('ابحث عن لعبة أو قطعة غيار…','Search games and spare parts…');$('#category').innerHTML=[['all','كل الأقسام','All categories'],['games','الألعاب','Games'],['parts','قطع الغيار','Spare parts']].map(([v,a,b])=>`<option value="${v}" ${filter===v?'selected':''}>${t(a,b)}</option>`).join('');const sortValue=$('#sort').value;$('#sort').innerHTML=[['default','الترتيب الافتراضي','Default order'],['low','السعر: الأقل أولًا','Price: low to high'],['high','السعر: الأعلى أولًا','Price: high to low']].map(([v,a,b])=>`<option value="${v}" ${sortValue===v?'selected':''}>${t(a,b)}</option>`).join('');$('#bottom').innerHTML=[['home','الرئيسية','Home','home'],['favorites','المفضلة','Favorites','heart'],['products','المنتجات','Products','box'],['my-orders','طلباتي','My orders','box'],['contact','تواصل معنا','Contact','phone']].map(([r,a,b,i])=>`<button data-route="${r}" class="${route()===r?'active':''}">${icon(i)}<small>${t(a,b)}</small></button>`).join('');$('#footer').innerHTML=`<div class="footerGrid"><section class="footerBrand"><h2>${esc(field(setting(),'brand'))}</h2><p>${t('تصميم وتصنيع وتجهيز المشاريع الترفيهية ونخدم مختلف مناطق المملكة.','Design, manufacturing and installation of play projects across Saudi Arabia.')}</p><div class="footerActions">${externalLinks(['whatsapp','phone','location'],'footerAction')}</div><p class="locationLine">${socialIcon('location')}<span>${esc(locationText())}</span></p></section><section><h3>${t('روابط سريعة','Quick links')}</h3><div class="footerNav">${data.sm_pages.filter(p=>p.slug!=='hero').map(p=>`<a href="#page/${esc(p.slug)}">${esc(field(p,'title'))}</a>`).join('')}<a href="#centers">${t('أعمالنا والمراكز','Projects & centres')}</a><a href="#products">${t('المنتجات','Products')}</a><a href="#contact">${t('تواصل معنا','Contact')}</a></div></section><section><h3>${t('تابعنا وروابطنا','Our links')}</h3><div class="footerActions">${socialLinks()}</div></section></div>`;ensureFloatingWhatsApp();}
function productCard(p){
 const name=esc(field(p,'name')),pct=discountPct(p),priceKnown=hasPrice(p),now=unitPrice(p),oldPrice=Number(p.price)||0;
 const priceHtml=priceKnown?(pct?`<div class="priceStack"><span class="oldPrice">${money(oldPrice)}</span><span class="price">${money(now)}</span></div>`:`<div class="price">${money(now)}</div>`):`<div class="price requestPrice">${t('السعر عند الطلب','Price on request')}</div>`;
 return `<article class="card"><span class="productNumber">#${productNumber(p)}</span>${pct?`<div class="discountRibbon">${t('خصم','OFF')} ${pct}%</div>`:''}<button class="wish ${favs.includes(p.id)?'active':''}" data-fav="${p.id}" aria-label="${t('المفضلة','Favorite')}">${icon('heart')}</button><a href="#product/${p.id}" class="photo">${p.image?`<img src="${esc(cardImage(p.image))}" alt="${name}" loading="lazy" decoding="async" onload="this.classList.add('loaded')" onerror="this.classList.add('loaded')">`:`<span>${t('الصورة غير متاحة','Image unavailable')}</span>`}</a><h3><a href="#product/${p.id}">${productTitle(p)}</a></h3>${dimensionsLine(p)}${priceHtml}<div class="unit">${priceKnown?esc(field(p,'unit')):''}</div><button class="add" data-add="${p.id}">${t('أضف للطلب','Add to request')}</button></article>`;
}

// Reviewed matching views of the same installation. Use asset IDs, never changing list positions.
// c = catalog-2026-12, s = studio-2026-12. First available image is the preferred cover.
const equipmentViews = [
  ["c081","c099"],
  ["s052","c083"],
  ["s025","c009"],
  ["c055","c067"],
  ["s053","c003","c020"],
  ["c027","s036"],
  ["c010","c015"],
  ["s022","c049"],
  ["c096","c100"],
  ["c016","s060"],
  ["s042","c080"],
  ["c004","s044"],
  ["s016","c047"],
  ["c094","s010"],
  ["c006","s027","s083"],
  ["c092","s051"],
  ["s035","c073"],
  ["c005","s023"],
  ["s069","s073"],
  ["c026","s094"],
  ["c038","s002","s024"],
  ["c078","s007"],
  ["c095","s091"],
  ["c033","s077"],
  ["c065","s003"],
  ["c034","s076"],
  ["c063","s006"],
  ["s004","c017"],
  ["s066","s067"],
  ["s021","c035"],
  ["s020","c029"],
  ["s028","c032"],
  ["s090","c056"],
  ["s050","s056"],
  ["c039","s062"],
  ["c042","s095"]
];
function equipmentImageKey(src){
 if(!src)return '';
 const url=safeURL(src);
 if(!url)return '';
 const path=new URL(url,location.href).pathname;
 const catalog=path.match(/\/assets\/catalog-2026-12\/(?:rooms|halls)\/design-(\d+)\.webp$/);
 const studio=path.match(/\/assets\/studio-2026-12\/(\d+)\.webp$/);
 return catalog?'c'+catalog[1]:studio?'s'+studio[1]:url;
}
// Keep the full product array intact for numbering, saved carts and old detail links.
const alternateCover=new Map(), alternateViews=new Map();
function indexEquipment(){
 alternateCover.clear();
 alternateViews.clear();
 const rank=new Map();
 for(const group of equipmentViews)group.forEach((key,i)=>rank.set(key,[group[0],i]));
 const buckets=new Map();
 for(const p of data.sm_products){
  if(p.published===false||!['home_school','center_halls'].includes(p.group_key))continue;
  const key=equipmentImageKey(p.image);
  if(!key)continue;
  const [id,priority]=rank.get(key)||[key,0];
  if(!buckets.has(id))buckets.set(id,[]);
  buckets.get(id).push({p,priority});
 }
 for(const bucket of buckets.values()){
  if(bucket.length<2)continue;
  bucket.sort((a,b)=>a.priority-b.priority||groupOrder(a.p.group_key)-groupOrder(b.p.group_key)||stableProductSort(a.p,b.p));
  const cover=bucket[0].p;
  const views=bucket.slice(1).map(x=>x.p);
  alternateViews.set(cover.id,views);
  for(const view of views)alternateCover.set(view.id,cover.id);
 }
}
function equipmentGallery(p){
 return [...new Set([p,...(alternateViews.get(p.id)||[])].flatMap(x=>[x.image,...(Array.isArray(x.gallery)?x.gallery:[])]).filter(Boolean))];
}
function catalog(){
 const isFavorite=route()==='favorites';
 let products=data.sm_products.filter(p=>{
   if(p.published===false||(!isFavorite&&alternateCover.has(p.id)))return false;
   const equipment=['home_school','center_halls'].includes(p.group_key);
   const groupMatch=groupFilter==='all'||(groupFilter==='spares'?!equipment:p.group_key===groupFilter);
   const homeMatch=route()!=='home'||p.group_key==='home_school';
   return (filter==='all'||p.category===filter)&&groupMatch&&homeMatch&&(!featured||p.featured)&&(matches(p,$('#query').value)||alternateViews.get(p.id)?.some(v=>matches(v,$('#query').value)))&&(route()!=='favorites'||favs.includes(p.id));
 }); products.sort((a,b)=>{const ra=rowType(a),rb=rowType(b);if(ra&&rb&&ra!==rb)return ['halls','mazes','trampoline','balls','slides','rooms'].indexOf(ra)-['halls','mazes','trampoline','balls','slides','rooms'].indexOf(rb);if(ra&&!rb)return -1;if(!ra&&rb)return 1;return stableProductSort(a,b)});
 if($('#sort').value==='low')products.sort((a,b)=>unitPrice(a)-unitPrice(b));
 if($('#sort').value==='high')products.sort((a,b)=>unitPrice(b)-unitPrice(a));
 const sectionTitle=route()==='favorites'?t('المفضلة','Favorites'):(route()==='home'?t('التجهيزات','Equipment'):(groupFilter==='spares'?t('قطع الغيار','Spare parts'):t('الألعاب وقطع الغيار','Games & spare parts')));
 const head=`<div class="row"><h2>${sectionTitle}</h2><span>${products.length} ${t('منتج','products')}</span></div>`;
 const leadTime = groupFilter==='center_halls'
 ? t('فترة التجهيز: ٤٥ يوم بعد توقيع العقد','Preparation period: 45 days after signing the contract')
 : groupFilter==='home_school'
 ? t('فترة التجهيز: 37 يوم من التحويل أو توقيع العقد','Preparation period: 37 days from payment transfer or contract signing')
 : groupFilter==='spares'
 ? t('قطع الغيار: أسبوع بعد التحويل','Spare parts: one week after payment transfer')
 : '';
 const leadTimeHtml=leadTime?`<div class="sectionLeadTime">${esc(leadTime)}</div>`:'';
 if(!products.length)return head+leadTimeHtml+`<p class="empty">${t('لا توجد منتجات مطابقة. جرّب كلمة أخرى.','No matching products. Try another keyword.')}</p>`;
 const groups=[...new Set(products.map(p=>p.group_key||'other'))].sort((a,b)=>groupOrder(a)-groupOrder(b));
 return head+leadTimeHtml+`<div class="catalogGroups">${groups.map(g=>{const subset=products.filter(p=>(p.group_key||'other')===g);return `<section class="catalogGroup"><div class="groupTitle"><h3>${esc(groupLabel(g))}</h3><span>${subset.length}</span></div><div class="grid">${subset.map(productCard).join('')}</div></section>`}).join('')}</div>`;
}

const trackingKey='sm-private-orders-v1';
const UUID_RE=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHORT_TOKEN_RE=/^[A-Za-z0-9_-]{22}$/;
const TOKEN_RE=/^(?:[a-f0-9]{64}|[A-Za-z0-9_-]{22})$/;
const orderCode=id=>'SM-'+String(id).slice(0,8).toUpperCase();
const visibleOrderCode=(ref,order)=>order?.order_number!=null?'#'+order.order_number:ref?.snapshot?.order_number!=null?'#'+ref.snapshot.order_number:order?.order_code||orderCode(ref.id);
const recoveryKey=ref=>SHORT_TOKEN_RE.test(ref.token)?ref.token:ref.id+'.'+ref.token;
let volatileOrders=[];
function trackedOrders(){
 const saved=read(trackingKey,[]);
 const all=[...(Array.isArray(saved)?saved:[]),...volatileOrders];
 return [...new Map(all.filter(x=>x&&UUID_RE.test(x.id)&&TOKEN_RE.test(x.token)).map(x=>[x.id,x])).values()].sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
}
function rememberOrder(ref){
 const old=trackedOrders().find(x=>x.id===ref.id);
 ref={...old,...ref};
 if(old&&JSON.stringify(old)===JSON.stringify(ref)){const stored=read(trackingKey,[]);if(Array.isArray(stored)&&stored.some(x=>JSON.stringify(x)===JSON.stringify(ref)))return true;}
 const next=[ref,...trackedOrders().filter(x=>x.id!==ref.id)];
 write(trackingKey,next);
 const saved=read(trackingKey,[]);
 const persisted=Array.isArray(saved)&&saved.some(x=>x.id===ref.id&&x.token===ref.token&&JSON.stringify(x)===JSON.stringify(ref));
 volatileOrders=volatileOrders.filter(x=>x.id!==ref.id);
 if(!persisted)volatileOrders.unshift(ref);
 return persisted;
}
function forgetOrder(id){
 volatileOrders=volatileOrders.filter(x=>x.id!==id);
 const saved=read(trackingKey,[]);
 write(trackingKey,Array.isArray(saved)?saved.filter(x=>x.id!==id):[]);
}
function makeToken(){
 return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function tokenHash(token){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
async function fetchTracked(ref){
 const {data:order,error}=await db.rpc('sm_track_order',{p_id:ref.id,p_token:ref.token});
 if(error)throw error;
 return order;
}
async function fetchTrackedBatch(refs){
 const {data:rows,error}=await db.rpc('sm_track_orders',{p_refs:refs.map(({id,token})=>({id,token}))});
 if(error)throw error;
 if(!Array.isArray(rows)||rows.length!==refs.length)throw Error('Incomplete tracking response');
 return new Map(rows.map(x=>[x.id,x.order]));
}
function saveConfirmed(ref,order){
 const current=trackedOrders().find(x=>x.id===ref.id)||ref;
 return rememberOrder({...current,confirmed:true,uncertain:false,created_at:order?.created_at||current.created_at,snapshot:order||current.snapshot||null});
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function transientOrderError(error){
 return !error?.code||['57014','53300','57P01','PGRST000','PGRST001','PGRST002','PGRST003'].includes(error.code)||/fetch|network|timeout|502|503|504/i.test(error.message||'');
}
async function submitTrackedOrder(payload,items){
 let token=makeToken(),hash=await tokenHash(token);
 let ref={id:crypto.randomUUID(),token,created_at:new Date().toISOString(),uncertain:true};
 for(let collision=0;collision<5;collision++){
  const contact={...payload,tracking_hash:hash};
  rememberOrder(ref);
  let lastError;
  for(let retry=0;retry<3;retry++){
   try{
    const {error}=await db.rpc('sm_submit_tracked_order',{p_id:ref.id,p_contact:contact,p_items:items});
    if(!error){let order=null;try{order=await fetchTracked(ref)}catch{}saveConfirmed(ref,order);return {ref,order};}
    lastError=error;
   }catch(error){lastError=error;}
   // Confirm the original UUID and private key before any retry or new UUID.
   let checked=false;
   try{const confirmed=await fetchTracked(ref);checked=true;if(confirmed){saveConfirmed(ref,confirmed);return {ref,order:confirmed};}}catch{}
   if(lastError?.code==='23505'){
    const collisionName=String(lastError.message||'')+' '+String(lastError.details||'');
    if(checked&&/sm_orders_order_code_unique|sm_orders_tracking_digest_unique/.test(collisionName)){
      forgetOrder(ref.id);
      if(collisionName.includes('sm_orders_tracking_digest_unique')){token=makeToken();hash=await tokenHash(token);}
      ref={...ref,id:crypto.randomUUID(),token};break;
    }
    throw Error(t('تعذر تأكيد حالة الطلب. راجع طلباتي قبل إعادة الإرسال.','Unable to confirm order status. Check My orders before resubmitting.'));
   }
   if(!transientOrderError(lastError)){if(checked)forgetOrder(ref.id);throw lastError;}
   if(retry===2)throw Error(t('الاتصال غير مستقر. حفظنا الطلب للمتابعة؛ راجع طلباتي قبل إعادة الإرسال.','Connection interrupted. Your tracking reference is saved; check My orders before retrying.'));
   await pause(700*(retry+1));
  }
 }
 throw Error(t('تعذر إنشاء رقم طلب فريد. حاول بعد قليل.','Could not allocate an order number. Try again shortly.'));
}
const trackedStatuses={pending:['بانتظار موافقة الإدارة','Awaiting approval'],reviewing:['قيد المراجعة','Under review'],quoted:['تم إرسال السعر','Quote sent'],approved:['تمت الموافقة','Approved'],preparing:['قيد التجهيز','Preparing'],delivered:['تم التسليم','Delivered'],completed:['مكتمل','Completed'],rejected:['مرفوض','Rejected'],cancelled:['ملغي','Cancelled']};
function trackingLabel(status){return t(...(trackedStatuses[status]||['حالة غير معروفة','Unknown status']));}
function trackingWhatsApp(ref,order,mode){
 const phone=whatsappDigits().replace(/^0/,'966');
 if(!phone||!order)return '';
 const code=visibleOrderCode(ref,order);
 const lines=['السلام عليكم ورحمة الله وبركاته،','رقم الطلب: '+code,'حالة الطلب الحالية: '+(trackedStatuses[order.status]?.[0]||'قيد المتابعة')];
 if(mode==='inquiry')lines.push('أرجو إفادتي بآخر مستجدات الطلب وموعد التجهيز أو التسليم.','شكرًا لكم.');
 else{
  const items=Array.isArray(order.items)?order.items:[];
  const unknown=items.some(i=>i.price_visible!==true);
  lines.push(unknown?'أرغب في تأكيد طلبي والحصول على عرض سعر للمنتجات غير المسعّرة.':'أرغب في تأكيد طلبي من مصنع صناع عالم البسمة.','','تفاصيل الطلب:');
  for(const i of items){
   const p=data.sm_products.find(x=>x.id===i.product_id);const n=p?productNumber(p):'';
   lines.push((i.name_ar||i.name_en||'منتج')+(n?' #'+n:''),'الكمية: '+i.quantity,i.price_visible===true?'سعر الوحدة: '+Number(i.unit_price).toFixed(2)+' ريال — الإجمالي: '+(Number(i.unit_price)*Number(i.quantity)).toFixed(2)+' ريال':'السعر: يرجى تقديم عرض سعر');
  }
  if(items.some(i=>i.price_visible===true))lines.push('إجمالي المنتجات المسعّرة شامل الضريبة: '+Number(order.estimated_total).toFixed(2)+' ريال');
  lines.push('يرجى تأكيد الطلب والتنسيق بشأن التسليم.','شكرًا لكم.');
 }
 return 'https://wa.me/'+phone+'?text='+encodeURIComponent(lines.join('\n'));
}
function trackingCard(ref,order,error){
 const cached=order||ref.snapshot||null;
 const code=visibleOrderCode(ref,cached), date=cached?.created_at||ref.created_at;
 const items=Array.isArray(cached?.items)?cached.items:[];
 const detail=cached?'<div class="trackingItems">'+items.map(i=>{
   const p=data.sm_products.find(x=>x.id===i.product_id),n=p?productNumber(p):'';
   return `<div><strong>${esc(field(i,'name')||i.name_ar||t('منتج','Product'))}${n?' #'+esc(n):''}</strong><span>${t('الكمية','Quantity')}: ${esc(i.quantity)} · ${i.price_visible===true?esc(money(Number(i.unit_price)*Number(i.quantity))):t('السعر عند الطلب','Price on request')}</span></div>`;
 }).join('')+'</div>':'';
 const inquiry=cached?trackingWhatsApp(ref,cached,'inquiry'):'';
 const confirm=cached&&['pending','reviewing','quoted'].includes(cached.status)?trackingWhatsApp(ref,cached,'confirm'):'';
 const help=error?t('تعذر تحديث الحالة الآن؛ هذه آخر معلومات محفوظة.','Could not refresh; showing last saved information.'):!cached?t('جاري التحقق من استلام الطلب.','Checking order submission.'):'';
 return `<article class="panel trackingCard" data-tracking-id="${esc(ref.id)}"><div class="trackingCardHead"><strong dir="ltr">${esc(cached?code:t('جاري التحقق','Checking'))}</strong><span class="trackingStatus status-${esc(cached?.status||'unknown')}">${cached?esc(trackingLabel(cached.status)):t('جاري التأكيد','Confirming')}</span></div><small>${esc(date?new Date(date).toLocaleString(lang==='ar'?'ar-SA':'en-SA'):'')}</small>${detail}${cached&&items.some(i=>i.price_visible===true)?`<p><b>${t('الإجمالي شامل الضريبة للمنتجات المسعّرة','Priced items total incl. VAT')}: ${esc(money(Number(cached.estimated_total)))}</b></p>`:''}${cached?.admin_note?`<p>${t('رسالة الإدارة','Admin message')}: ${esc(cached.admin_note)}</p>`:''}${cached?.delivery_date?`<p>${t('موعد التسليم المتوقع','Expected delivery')}: ${esc(cached.delivery_date)}</p>`:''}${help?`<p class="hint">${help}</p>`:''}<div class="trackingActions">${confirm?`<a class="trackingWA" href="${esc(confirm)}" target="_blank" rel="noopener noreferrer">${socialIcon('whatsapp')} ${t('تأكيد الطلب عبر واتساب','Confirm via WhatsApp')}</a>`:''}${inquiry?`<a class="trackingWA trackingInquiry" href="${esc(inquiry)}" target="_blank" rel="noopener noreferrer">${socialIcon('whatsapp')} ${t('استفسار عن حالة الطلب','Ask about order status')}</a>`:''}</div><details><summary>${t('استرجاع الطلب من جهاز آخر (اختياري)','Restore on another device (optional)')}</summary><p class="hint">${t('الطلب محفوظ تلقائيًا هنا. انسخ المفتاح الخاص فقط إذا احتجت استرجاعه من جهاز آخر؛ لا تشاركه مع أحد.','Your order is saved here automatically. Copy the private key only to restore it on another device; do not share it.')}</p><button type="button" data-copy-track="${esc(ref.id)}">${t('نسخ مفتاح الاسترجاع','Copy recovery key')}</button><input class="trackSecret" hidden readonly dir="ltr" value="${esc(recoveryKey(ref))}" aria-label="${t('مفتاح الاسترجاع','Recovery key')}"></details></article>`;
}
function trackingPage(){return `<section class="panel"><h1>${t('طلباتي','My orders')}</h1><p>${t('طلباتك محفوظة تلقائيًا وتتحدث حالتها أثناء فتح الصفحة.','Your orders are saved automatically and update while this page is open.')}</p><button type="button" class="primary" data-action="refresh-tracking">${t('تحديث الحالات','Refresh statuses')}</button><details class="trackRestore"><summary>${t('استعادة طلب من جهاز آخر','Restore an order from another device')}</summary><form id="restoreTracking"><label>${t('مفتاح الاسترجاع الخاص','Private recovery key')}<input name="key" required dir="ltr" autocomplete="off" spellcheck="false" maxlength="101"></label><button type="submit">${t('استعادة','Restore')}</button><p class="error" id="restoreError"></p></form></details></section><div id="trackingList" aria-live="polite"></div>`;}
let trackingInFlight=null;
function paintTracking(box,refs,errors=new Set()){
 const html=refs.length?refs.map(ref=>trackingCard(ref,ref.snapshot||null,errors.has(ref.id))).join(''):`<p class="panel">${t('لا توجد طلبات محفوظة على هذا الجهاز.','No orders saved on this device.')}</p>`;
 if(box.dataset.lastHtml===html)return;
 const expanded=Array.from(box.querySelectorAll('article details[open]')).map(x=>x.closest('article')?.dataset.trackingId);
 box.innerHTML=html;box.dataset.lastHtml=html;
 box.querySelectorAll('article details').forEach(x=>{if(expanded.includes(x.closest('article')?.dataset.trackingId))x.open=true;});
}
async function loadTracking(){
 const box=$('#trackingList');if(!box||trackingInFlight===box)return;
 trackingInFlight=box;
 try{
  let refs=trackedOrders();if(!box.dataset.lastHtml)paintTracking(box,refs);
  const errors=new Set();
  for(let i=0;i<refs.length;i+=25){
   const batch=refs.slice(i,i+25);
   try{
    const results=await fetchTrackedBatch(batch);
    if(!box.isConnected)return;
    for(const ref of batch){
     if(!results.has(ref.id)){errors.add(ref.id);continue}
     const order=results.get(ref.id);
     if(order)saveConfirmed(ref,order);
     else if(ref.uncertain&&Date.now()-Date.parse(ref.created_at)<120000){/* retain a recent ambiguous submission until verified */}
     else forgetOrder(ref.id);
    }
   }catch{batch.forEach(ref=>errors.add(ref.id))}
  }
  if(box.isConnected)paintTracking(box,trackedOrders(),errors);
 }finally{if(trackingInFlight===box)trackingInFlight=null}
}
function refreshTrackingIfVisible(){if(route()==='my-orders'&&!document.hidden)loadTracking()}
setInterval(refreshTrackingIfVisible,5000);
window.addEventListener('focus',refreshTrackingIfVisible);
document.addEventListener('visibilitychange',refreshTrackingIfVisible);
window.addEventListener('storage',e=>{if(e.key===trackingKey){volatileOrders=[];refreshTrackingIfVisible();}});
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-copy-track]');if(!button)return;
 const ref=trackedOrders().find(x=>x.id===button.dataset.copyTrack);
 if(!ref)return;
 try{await navigator.clipboard.writeText(recoveryKey(ref));toast(t('تم نسخ مفتاح الاسترجاع','Recovery key copied'))}catch{const input=button.parentElement.querySelector('input');if(input){input.hidden=false;input.focus();input.select();}toast(t('حدد المفتاح وانسخه يدويًا','Select and copy the key manually'))}
});
document.addEventListener('submit',async e=>{
 if(e.target.id!=='restoreTracking')return;e.preventDefault();
 const form=e.target,button=form.querySelector('button'),errorBox=$('#restoreError');button.disabled=true;errorBox.textContent='';
 try{
  const key=String(new FormData(form).get('key')||'').trim();
  let ref,order;
  if(SHORT_TOKEN_RE.test(key)){
   const {data:result,error}=await db.rpc('sm_restore_order',{p_token:key});
   if(error)throw error;if(!result||!UUID_RE.test(result.id)||!result.order)throw Error(t('لم يُعثر على الطلب','Order not found'));
   ref={id:result.id,token:key,created_at:result.order.created_at};order=result.order;
  }else{
   const [id,token,...rest]=key.split('.');
   if(rest.length||!UUID_RE.test(id)||!TOKEN_RE.test(token))throw Error(t('المفتاح غير صحيح','Invalid key'));
   ref={id,token,created_at:''};order=await fetchTracked(ref);
   if(!order)throw Error(t('لم يُعثر على الطلب','Order not found'));
  }
  saveConfirmed(ref,order);form.reset();const box=$('#trackingList');if(box)paintTracking(box,trackedOrders());await loadTracking();
 }catch(err){errorBox.textContent=err.message}finally{button.disabled=false}
});

function cartRows(){return Object.entries(cart).map(([id,n])=>{const p=data.sm_products.find(p=>p.id===id),known=p&&hasPrice(p),sum=p?unitPrice(p)*n:0;return `<div class="cartrow">${p?.image?`<img src="${esc(safeURL(p.image))}" alt="">`:'<span></span>'}<div>${p?productTitle(p):t('منتج غير متاح — احذفه لإكمال الطلب','Unavailable item — remove to continue')}<small>${p?(known?money(sum):t('السعر عند الطلب','Price on request')):''}</small><button type="button" data-remove="${id}">${t('حذف','Remove')}</button></div><div class="qty"><button type="button" data-delta="-1" data-id="${id}">−</button><input type="number" min="1" max="100000" value="${Number(n)}" data-qty="${id}" aria-label="${t('الكمية','Quantity')}"><button type="button" data-delta="1" data-id="${id}">+</button></div></div>`}).join('')}
function total(){return Object.entries(cart).reduce((sum,[id,n])=>{const p=data.sm_products.find(p=>p.id===id);return sum+(p&&hasPrice(p)?unitPrice(p)*n:0)},0)}
function refreshCart(){const f=$('#orderForm');const values=f?Array.from(f.elements).filter(x=>x.name&&!x.dataset.qty).map(x=>[x.name,x.value,x.checked]):[];if($('#drawer').open)showCart();else{render();const next=$('#orderForm');if(next)for(const [name,value,checked]of values){const el=next.elements.namedItem(name);if(el){el.value=value;el.checked=checked;}}}}
function showCart(){open(t('سلة الطلب','Your cart'),Object.keys(cart).length?`${cartRows()}<div class="cartTotals"><div><span>${t('الإجمالي قبل الضريبة','Subtotal')}</span><b>${money(total())}</b></div><div><span>${t('ضريبة القيمة المضافة 15%','VAT 15%')}</span><b>${money(vatAmount())}</b></div><div class="grand"><span>${t('الإجمالي شامل الضريبة','Total incl. VAT')}</span><b>${money(grandTotal())}</b></div></div><p class="hint">${t('المنتجات المكتوب عليها «السعر عند الطلب» لا تدخل في الإجمالي وسيتم تسعيرها بعد المراجعة.','Items marked “Price on request” are quoted after review and are not included in this total.')}</p><button class="primary" data-action="checkout">${t('متابعة الطلب','Continue')}</button>`:`<p>${t('سلتك فارغة','Your cart is empty')}</p>`)}
function input(k,ar,en,type='text',required=true){return `<label>${t(ar,en)}${required?' *':''}<input name="${k}" type="${type}" ${required?'required':''} ${type==='tel'?'pattern="[+0-9 ()-]{9,20}"':''}></label>`}
function checkout(){return `<h1>${t('إتمام الطلب','Complete order')}</h1><form id="orderForm"><section class="panel"><h2>${t('نوع العميل','Customer type')}</h2><div class="customerTypePicker"><label><input type="radio" name="customer_type" value="business"> <span>${t('مؤسسة','Business')}</span></label><label><input type="radio" name="customer_type" value="individual" checked> <span>${t('عميل فردي','Individual')}</span></label></div></section><section class="panel"><h2>${t('بيانات التواصل','Contact details')}</h2><div id="businessFields" class="formgrid">${input('company','اسم المؤسسة','Business name')}${input('contact_name','اسم المسؤول','Contact person')}${input('tax_number','الرقم الضريبي','Tax number','text',false)}${input('national_address','العنوان الوطني','National address')}${input('recipient_name','اسم المستلم','Recipient name')}${input('recipient_phone','جوال المستلم','Recipient mobile','tel')}</div><div id="individualFields" class="formgrid" hidden>${input('individual_name','الاسم','Name')}${input('individual_phone','رقم الجوال','Mobile number','tel')}</div></section><section class="panel"><h2>${t('ملخص الطلب','Order summary')}</h2>${cartRows()}<div class="cartTotals"><div><span>${t('الإجمالي','Subtotal')}</span><b>${money(total())}</b></div><div><span>${t('ضريبة القيمة المضافة 15%','VAT 15%')}</span><b>${money(vatAmount())}</b></div><div class="grand"><span>${t('الإجمالي النهائي','Final total')}</span><b>${money(grandTotal())}</b></div></div><p class="hint">${t('المنتجات بدون سعر ثابت سيتم تسعيرها عند مراجعة الطلب، وقد تتغير تكلفة الشحن حسب الموقع.','Items without a fixed price are quoted after review; shipping may vary by location.')}</p></section><section class="panel"><label>${t('ملاحظات','Notes')}<textarea name="notes" rows="4"></textarea></label><label><input name="accepted" type="checkbox" required> ${t('أوافق على','I accept the')} <a href="#page/terms" target="_blank">${t('شروط الطلب','order terms')}</a></label><p class="error" id="orderError"></p><button class="primary" ${!db?'disabled':''}>${t('إرسال الطلب','Submit order')}</button></section></form>`}
function setupOrderType(){const f=$('#orderForm');if(!f)return;const business=$('#businessFields'),individual=$('#individualFields');if(!business||!individual)return;const sync=()=>{const checked=f.querySelector('input[name="customer_type"]:checked');const type=checked?checked.value:'individual';const isIndividual=type==='individual';business.hidden=isIndividual;individual.hidden=!isIndividual;business.style.display=isIndividual?'none':'grid';individual.style.display=isIndividual?'grid':'none';business.setAttribute('aria-hidden',isIndividual?'true':'false');individual.setAttribute('aria-hidden',isIndividual?'false':'true');business.querySelectorAll('input').forEach(el=>{el.disabled=isIndividual;if(['company','contact_name','national_address','recipient_name','recipient_phone'].includes(el.name))el.required=!isIndividual});individual.querySelectorAll('input').forEach(el=>{el.disabled=!isIndividual;el.required=isIndividual})};f.querySelectorAll('input[name="customer_type"]').forEach(el=>el.addEventListener('change',sync));sync()}
function account(){if(session){const phone=String(session.user?.user_metadata?.phone||'');return `<section class="panel accountPanel"><h1>${t('حسابي','My account')}</h1><div class="accountIdentity"><span class="accountAvatar">${icon('account')}</span><div><strong>${esc(accountName(session.user))}</strong><small>${t('حساب عميل','Customer account')}</small>${phone?`<small dir="ltr">+${esc(phone)}</small>`:''}</div></div><div class="accountActions"><button data-action="orders">${t('طلباتي','My orders')}</button><button data-action="logout">${t('تسجيل الخروج','Sign out')}</button></div></section><div id="myOrders"></div>`}const signup=authMode==='signup';return `<section class="panel authPanel"><h1>${signup?t('إنشاء حساب جديد','Create account'):t('تسجيل الدخول','Sign in')}</h1><div class="authTabs"><button type="button" data-auth-mode="login" class="${!signup?'active':''}">${t('تسجيل الدخول','Sign in')}</button><button type="button" data-auth-mode="signup" class="${signup?'active':''}">${t('إنشاء حساب','Create account')}</button></div><p class="hint">${signup?t('اكتب اسم مستخدم ورقم جوال سعودي وكلمة مرور. بعد كده هتدخل بالاسم والباسورد فقط.','Choose a username, Saudi mobile number and password. Later you will sign in with username and password only.'):t('اكتب اسم المستخدم وكلمة المرور.','Enter your username and password.')}</p><form id="authForm"><input type="hidden" name="mode" value="${signup?'signup':'login'}"><div class="formgrid">${input('username','اسم المستخدم','Username','text')}${signup?input('phone','رقم الجوال السعودي','Saudi mobile number','tel'):''}${input('password','كلمة المرور (8 أحرف على الأقل)','Password (at least 8 characters)','password')}${signup?input('confirm_password','تأكيد كلمة المرور','Confirm password','password'):''}</div><p class="authHelp">${signup?t('اسم المستخدم من 3 إلى 30 حرفًا، وممكن عربي أو إنجليزي أو أرقام.','Username must be 3–30 characters and can use Arabic/English letters or numbers.'):''}</p><p class="error" id="authError"></p><button class="primary" ${!db?'disabled':''}>${signup?t('إنشاء الحساب','Create account'):t('تسجيل الدخول','Sign in')}</button>${!db?`<p>${t('الحسابات غير مفعّلة حتى اكتمال الربط.','Accounts are not enabled until setup is complete.')}</p>`:''}</form></section>`}
function render(){const r=route();if(r==='home'){filter='all';groupFilter='all';featured=false;const q=$('#query');if(q)q.value='';}shell();let html='';if(['home','products','favorites'].includes(r)){const hero=data.sm_pages.find(p=>p.slug==='hero');if(r==='home'&&hero)html+=`<section class="hero">${hero.image?`<img src="${esc(safeURL(hero.image))}" alt="">`:''}<div><span class="locationBadge">${socialIcon('location')}<span>${esc(locationText())}</span></span><h1>${esc(field(hero,'title'))}</h1><p>${esc(field(hero,'body'))}</p></div></section>`;html+=`<nav class="sectionNav">${[['page/about','من نحن','About'],['page/services','خدماتنا','Services'],['centers','أعمالنا والمراكز','Our projects'],['contact','تواصل معنا','Contact']].map(([r,a,en])=>`<button data-route="${r}">${t(a,en)}</button>`).join('')}</nav><div class="chips homeMainChips"><button style="grid-column:1/-1" data-group-filter="home_school" class="homeChip roomsChip ${groupFilter==='home_school'?'active':''}">${t('تجهيز غرف ألعاب المنازل والمدارس','Home & school rooms')}</button>${r==='home'?'':`<button style="grid-column:1/-1" data-group-filter="center_halls" class="homeChip centersChip ${groupFilter==='center_halls'?'active':''}">${t('تجهيز صالات الألعاب','Play centres')}</button><button data-group-filter="spares" class="homeChip sparePartsChip ${groupFilter==='spares'?'active':''}">${t('قطع الغيار','Spare parts')}</button><button data-route="centers" class="homeChip projectsChip">${t('أعمالنا','Our projects')}</button>`}</div>`+catalog();}else if(r==='checkout'&&!Object.keys(cart).length&&trackedOrders().some(x=>x.confirmed||x.snapshot)){location.replace('#my-orders');return;}else if(r==='checkout')html=Object.keys(cart).length?checkout():`<p class="empty">${t('أضف منتجات للسلة أولًا','Add products to your cart first')}</p>`;else if(r==='my-orders')html=trackingPage();else if(r==='account'){go('my-orders');return;}else if(r==='centers')html=`<h1>${t('من أعمال المؤسسة','Our projects')}</h1><div class="centers">${data.sm_centers.map(c=>`<button class="center" data-center="${esc(c.id)}">${(c.image||c.gallery?.[0])?`<img src="${esc(safeURL(c.image||c.gallery?.[0]))}" alt="" loading="lazy" decoding="async">`:''}<h3>${c.logo?`<img class="centerLogo" src="${esc(safeURL(c.logo))}" alt="" loading="lazy" decoding="async">`:''}${esc(field(c,'name'))}</h3><p>${esc(field(c,'city'))}</p><span>${t('عرض صور المركز','View gallery')}</span></button>`).join('')}</div>`;else if(r==='contact')html=`<section class="panel contactPage"><div class="contactHeader"><div><h1>${t('تواصل معنا','Contact us')}</h1><p>${t('اختر وسيلة التواصل المناسبة وسنخدمك في تجهيز مشروعك الترفيهي.','Choose the easiest contact method and we will help you equip your play project.')}</p></div><span class="locationBadge large">${socialIcon('location')}<span>${esc(locationText())}</span></span></div><div class="contactCards">${contactCard('whatsapp',t('واتساب','WhatsApp'),phoneNumber())}${contactCard('phone',t('اتصال مباشر','Direct call'),phoneNumber())}${contactCard('location',t('اللوكيشن','Location'),locationText())}</div><h2>${t('روابطنا الأساسية','Main links')}</h2><div class="footerActions contactLinks">${socialLinks()}</div></section>`;else if(r.startsWith('page/')){const p=data.sm_pages.find(p=>p.slug===r.slice(5));if(p&&p.slug==='services'){const cards=[
['ضمان المصنع','Factory warranty','ضمان لمدة سنة كاملة ضد عيوب التجهيز.','A full one-year warranty against equipment defects.'],
['الإشراف على الديكور','Décor supervision','الإشراف الكامل على أعمال الديكور والتصميم الداخلي بما يتناسب مع هوية المشروع.','Full supervision of décor and interior design.'],
['اختيار الموقع الاستراتيجي','Strategic site selection','مساعدتك في اختيار الموقع الأنسب لضمان نجاح المشروع واستقطاب العملاء.','Helping you choose the best project location.'],
['تخليص الإجراءات الحكومية','Government procedures','المساعدة في استكمال الإجراءات والتراخيص الحكومية اللازمة للمشروع.','Assistance with government procedures and licenses.'],
['توفير فرق الصيانة','Maintenance teams','توفير العمالة الفنية المتخصصة في أعمال الصيانة لضمان استمرارية التشغيل.','Providing specialized maintenance teams.'],
['تدريب فريق العمل','Staff training','تأهيل وتدريب الموظفين على إدارة وتشغيل المراكز الترفيهية بكفاءة.','Staff training for efficient operation.'],
['استشارات ترفيهية مجانية','Free entertainment consultancy','تقديم استشارات متخصصة في مجال الترفيه لدعم أصحاب المشاريع والمستثمرين.','Free specialized entertainment consultancy.'],
['التسويق والحملات الإعلانية','Marketing & advertising','إعداد وتنفيذ حملة إعلانية احترافية لدعم انطلاقة المشروع وتعزيز انتشاره.','Professional marketing and advertising campaigns.']
];html=`<section class="panel servicesPage"><h1>${esc(field(p,'title'))}</h1><p class="servicesIntro">${esc(field(p,'body'))}</p><div class="servicesGrid">${cards.map((c,i)=>`<article class="serviceCard"><span>${String(i+1).padStart(2,'0')}</span><h3>${t(c[0],c[1])}</h3><p>${t(c[2],c[3])}</p></article>`).join('')}</div></section>`}else if(p&&p.slug==='about'){html=`<section class="panel aboutPage"><div class="aboutTitle"><span></span><h1>${esc(field(p,'title'))}</h1><span></span></div><p>${esc(field(p,'body'))}</p></section>`}else html=p?`<section class="panel"><h1>${esc(field(p,'title'))}</h1>${p.image?`<img class="pageImage" src="${esc(safeURL(p.image))}" alt="${esc(field(p,'title'))}"><small>${t('تصور توضيحي للتجهيزات','Illustrative equipment concept')}</small>`:''}<p>${esc(field(p,'body'))}</p></section>`:t('الصفحة غير موجودة','Page not found')}else if(r.startsWith('product/')){const p=data.sm_products.find(p=>p.id===r.slice(8)&&p.published!==false);if(p){const gallery=equipmentGallery(p),pct=discountPct(p),known=hasPrice(p),price=unitPrice(p);html=`<section class="panel productDetail">${pct?`<div class="discountRibbon detailDiscount">${t('خصم','OFF')} ${pct}%</div>`:''}${gallery.length?`<img id="detailImage" src="${esc(safeURL(gallery[0]))}" alt="${esc(field(p,'name'))}">${gallery.length>1?`<div class="productThumbs">${gallery.map((u,i)=>`<button type="button" data-product-image="${esc(safeURL(u))}" class="${i===0?'active':''}"><img src="${esc(safeURL(u))}" alt=""></button>`).join('')}</div>`:''}`:''}<span class="detailProductNumber">#${productNumber(p)}</span>${alternateViews.has(p.id)?`<small>${t('أرقام الصور الأخرى لنفس التصميم','Other views of this design')} ${alternateViews.get(p.id).map(v=>'#'+productNumber(v)).join(' / ')}</small>`:''}${dimensionsLine(p)}<h1>${productTitle(p)}</h1><p>${esc(field(p,'description'))}</p>${field(p,'options')?`<div class="productOptions"><strong>${t('الخيارات المتاحة','Available options')}</strong><p>${esc(field(p,'options'))}</p></div>`:''}<div class="detailPrice">${known?(pct?`<span class="oldPrice">${money(Number(p.price)||0)}</span><strong class="price">${money(price)}</strong>`:`<strong class="price">${money(price)}</strong>`):`<strong class="price requestPrice">${t('السعر عند الطلب','Price on request')}</strong>`}${known?`<span>${esc(field(p,'unit'))}</span>`:''}</div><button class="primary" data-add="${p.id}">${t('أضف للطلب','Add to request')}</button></section>`}else html=t('المنتج غير متاح','Product unavailable')}$('#view').innerHTML=html;requestAnimationFrame(()=>{setupRevealAnimations();setupOrderType();if(r==='my-orders')loadTracking();});}

document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;try{if(b.dataset.authMode){authMode=b.dataset.authMode;render();return}if(b.dataset.center){showCenter(b.dataset.center);return}if(b.dataset.productImage){const main=$('#detailImage');if(main){main.src=b.dataset.productImage;document.querySelectorAll('[data-product-image]').forEach(x=>x.classList.toggle('active',x===b));}return}if(b.dataset.galleryIndex){galleryIndex=Number(b.dataset.galleryIndex)-1;showCenter(galleryCenter);return}if(b.dataset.route){if(b.dataset.route==='home'){filter='all';groupFilter='all';featured=false;}if(b.closest('#bottom'))bounceElement(b);close();go(b.dataset.route)}if(b.dataset.add){playAddBurst(b);cart[b.dataset.add]=Math.min(100000,(Number(cart[b.dataset.add])||0)+1);persist();toast(t('أُضيف للسلة','Added to cart'))}if(b.dataset.fav){favs=favs.includes(b.dataset.fav)?favs.filter(x=>x!==b.dataset.fav):[...favs,b.dataset.fav];persist();render()}if(b.dataset.filter){filter=b.dataset.filter;groupFilter='all';featured=false;go('products')}if(b.dataset.groupFilter){filter=b.dataset.groupFilter==='spares'?'all':'games';groupFilter=b.dataset.groupFilter;featured=false;close();go('products')}if(b.dataset.featured){featured=!featured;render()}if(b.dataset.remove){delete cart[b.dataset.remove];persist();refreshCart()}if(b.dataset.delta){cart[b.dataset.id]=Math.max(1,Math.min(100000,Number(cart[b.dataset.id])+Number(b.dataset.delta)));persist();refreshCart()}switch(b.dataset.action){case'menu':open(t('الأقسام','Categories'),`<div class="menuList">${[['products','كل المنتجات','All products'],['products-home','تجهيزات غرف ألعاب المنازل والمدارس','Home & school playroom equipment'],['products-centers','تجهيزات صالات الألعاب (المراكز)','Play-centre equipment'],['products-spares','قطع الغيار','Spare parts'],['centers','المراكز وأعمالنا','Projects & centres'],['page/about','من نحن','About'],['page/services','خدماتنا','Services'],['page/terms','شروط الطلب','Order terms'],['my-orders','طلباتي','My orders'],['contact','تواصل معنا','Contact']].map(([r,a,en])=>r==='products-home'?`<button data-group-filter="home_school">${t(a,en)}</button>`:r==='products-centers'?`<button data-group-filter="center_halls">${t(a,en)}</button>`:r==='products-spares'?`<button data-group-filter="spares">${t(a,en)}</button>`:`<button data-route="${r}">${t(a,en)}</button>`).join('')}</div>`);break;case'search':$('#searchPanel').hidden=!$('#searchPanel').hidden;if(!$('#searchPanel').hidden)$('#query').focus();break;case'refresh-tracking':await loadTracking();break;case'cart':showCart();break;case'checkout':close();go('checkout');break;case'logout':await db.auth.signOut();session=null;render();break;case'orders':{const orders=await list('sm_orders');$('#myOrders').innerHTML=orders.map(o=>`<section class="panel"><b>${esc(o.id)}</b><p>${esc(o.status)}</p><p>${esc(o.created_at)}</p></section>`).join('')||t('لا توجد طلبات','No orders yet');break}}}catch(err){toast(err.message)}});
document.addEventListener('change',e=>{if(e.target.dataset.qty){const n=Number(e.target.value);if(!Number.isInteger(n)||n<1||n>100000){e.target.value=cart[e.target.dataset.qty];return}cart[e.target.dataset.qty]=n;persist();refreshCart()}});
document.addEventListener('submit',async e=>{if(e.target.id!=='orderForm')return;e.preventDefault();if(loading)return;loading=true;const button=e.target.querySelector('button.primary');if(button)button.disabled=true;try{if(!db)throw Error(t('الربط غير مفعّل','Not connected'));if(!Object.keys(cart).length)throw Error(t('السلة فارغة','Cart is empty'));const fd=new FormData(e.target),payload=Object.fromEntries(fd);delete payload.accepted;const type=payload.customer_type||'business';if(type==='individual'){payload.individual_phone=SM.saPhone(payload.individual_phone);if(!payload.individual_name||String(payload.individual_name).trim().length<2)throw Error(t('اكتب الاسم','Enter your name'));if(!payload.individual_phone)throw Error(t('اكتب رقم جوال سعودي صحيح يبدأ بـ 05','Enter a valid Saudi mobile number starting with 05'));payload.phone=payload.individual_phone;payload.contact_name=payload.individual_name;payload.company='';delete payload.tax_number;delete payload.national_address;delete payload.recipient_name;delete payload.recipient_phone;}else{payload.recipient_phone=SM.saPhone(payload.recipient_phone);if(!payload.company||String(payload.company).trim().length<2)throw Error(t('اكتب اسم المؤسسة','Enter the business name'));if(!payload.contact_name||String(payload.contact_name).trim().length<2)throw Error(t('اكتب اسم المسؤول','Enter the contact person'));if(!payload.recipient_phone)throw Error(t('اكتب رقم جوال سعودي صحيح يبدأ بـ 05','Enter a valid Saudi mobile number starting with 05'));payload.phone=payload.recipient_phone;}payload.email='';const items=Object.entries(cart).map(([product_id,quantity])=>({product_id,quantity}));const {ref,order}=await submitTrackedOrder(payload,items);cart={};persist();go('my-orders');toast(t('تم استلام طلبك، وهو محفوظ في طلباتي.','Your order has been received and saved in My orders.'));}catch(err){const el=$('#orderError');if(el)el.textContent=err.message;else toast(err.message)}finally{loading=false;if(button&&button.isConnected)button.disabled=false}});
$('#closeDialog').onclick=close;$('#language').onclick=()=>{lang=lang==='ar'?'en':'ar';write('sm-language',lang);close();render()};$('#query').oninput=()=>go('products');$('#category').onchange=e=>{filter=e.target.value;go('products')};$('#sort').onchange=()=>go('products');window.addEventListener('hashchange',render);
async function init(){if(db){try{const tables=Object.keys(SM_SEED);const values=await Promise.all(tables.map(list));tables.forEach((k,i)=>data[k]=values[i]);session=null;}catch(err){if(route()==='my-orders'){render();return}$('#view').innerHTML=`<p class="error">${esc(t('تعذر تحميل بيانات الموقع: ','Unable to load store: ')+err.message)}</p>`;return}}if(!db)applyNewCatalog202612();indexEquipment();render()}init();

let galleryCenter='',galleryIndex=0;
function centerLinks(c){return '<div class="centerSocialLinks">'+[['instagram','Instagram'],['snapchat','Snapchat'],['tiktok','TikTok'],['website',t('الموقع','Website')],['whatsapp','WhatsApp']].filter(([k])=>/^https?:\/\//i.test(c[k]||'')).map(([k,label])=>`<a href="${esc(safeURL(c[k]))}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`).join(' ')+'</div>'}
function showCenter(id){if(galleryCenter!==id)galleryIndex=0;galleryCenter=id;const c=data.sm_centers.find(x=>x.id===id);if(!c)return;const photos=(Array.isArray(c.gallery)?c.gallery:[]).filter(x=>safeURL(x));if(!photos.length&&c.image)photos.push(c.image);galleryIndex=Math.max(0,Math.min(galleryIndex,photos.length-1));open(field(c,'name'),`<div class="galleryTitle">${c.logo?`<img class="centerLogo" src="${esc(safeURL(c.logo))}" alt="" loading="lazy" decoding="async">`:''}<h2>${esc(field(c,'name'))}</h2></div>${centerLinks(c)}${photos.length?`<img class="galleryMain" src="${esc(safeURL(photos[galleryIndex]))}" alt="${esc(field(c,'name'))}"><div class="galleryThumbs">${photos.map((url,i)=>`<button data-gallery-index="${i+1}" aria-label="${i+1}" class="${i===galleryIndex?'selected':''}"><img src="${esc(safeURL(url))}" alt=""></button>`).join('')}</div>`:`<p>${t('صور المركز ستضاف قريبًا.','Centre photos will be added soon.')}</p>`}`)}

function socialIcon(k){const classes={instagram:'fa-brands fa-instagram',facebook:'fa-brands fa-facebook-f',tiktok:'fa-brands fa-tiktok',youtube:'fa-brands fa-youtube',whatsapp:'fa-brands fa-whatsapp',website:'fa-solid fa-globe',catalog:'fa-solid fa-file-lines',location:'fa-solid fa-location-dot',phone:'fa-solid fa-phone'};return `<i class="brandIcon ${classes[k]||'fa-solid fa-link'}" aria-hidden="true"></i>`}
