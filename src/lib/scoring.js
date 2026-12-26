export const SYM=[["e1","Apakah mata Anda terasa kering setiap hari, terus-menerus dan mengganggu, lebih dari 3 bulan?"],["e2","Apakah mata sering terasa seperti kemasukan pasir atau kerikil?"],["e3","Apakah Anda memakai air mata buatan lebih dari 3 kali sehari?"],["m1","Apakah mulut terasa kering setiap hari selama lebih dari 3 bulan?"],["m2","Apakah Anda sering perlu minum untuk membantu menelan makanan kering?"]];
export const RED=[["r1","Kelenjar di depan telinga atau bawah rahang bengkak menetap atau berulang"],["r2","Luka, benjolan, atau bercak putih/merah di mulut yang tidak hilang lebih dari 2 minggu"],["r3","Demam, keringat malam, atau berat badan turun tanpa sebab jelas"],["r4","Sulit menelan yang makin berat"]];
export const OTHER=[["o1","Lelah berkepanjangan"],["o2","Nyeri sendi"],["o3","Gigi berlubang baru, terutama di dekat gusi"],["o4","Mulut perih, pecah di sudut bibir, atau sariawan jamur"],["o5","Rutin minum obat alergi, antidepresan, obat tidur, atau obat tekanan darah"],["o6","Merokok, bernapas lewat mulut, atau diabetes"]];
export const EXC=[["x1","Pernah radioterapi di kepala atau leher"],["x2","Hepatitis C aktif"],["x3","AIDS"],["x4","Sarkoidosis atau amiloidosis"],["x5","Penyakit graft-versus-host (setelah transplantasi)"],["x6","Penyakit terkait IgG4"]];
export const CODS=["Kaca mulut lengket di mukosa pipi","Kaca mulut lengket di lidah","Saliva berbusa","Tidak ada genangan saliva di dasar mulut","Papila lidah memendek","Kontur gusi berubah (licin)","Mukosa tampak mengilap, terutama langit-langit","Lidah berlobus atau berfisura","Karies servikal pada lebih dari 2 gigi (aktif atau ditambal 6 bulan terakhir)","Sisa makanan menempel di langit-langit atau gigi"];
export const LAB=[["ssa","Antibodi anti-SSA/Ro positif",3],["biopsi","Biopsi kelenjar liur minor: focus score ≥1 per 4 mm²",3],["oss","Ocular Staining Score ≥5 (atau van Bijsterveld ≥4) minimal satu mata",1],["sch","Tes Schirmer ≤5 mm dalam 5 menit minimal satu mata",1],["uws","Laju saliva tanpa stimulasi ≤0,1 mL/menit",1]];
export const QUIZ=[["Mulut kering selalu berarti sindrom Sjögren.",false,"Salah. Obat-obatan adalah penyebab yang sangat sering."],["Sjögren adalah penyakit autoimun yang dapat mengenai kelenjar liur dan air mata.",true,"Benar. Penyakit ini juga bisa mengenai organ lain."],["Berkurangnya saliva menaikkan risiko gigi berlubang.",true,"Benar. Saliva membantu melindungi gigi."],["Obat kumur beralkohol baik untuk mulut kering.",false,"Salah. Alkohol dapat membuat mulut makin kering atau perih."],["Permen karet bebas gula dapat membantu merangsang saliva.",true,"Benar, selama kelenjar liur masih berfungsi."]];
/* logika skor (murni) */
export function flow(v,m){const x=parseFloat(v);return isFinite(x)&&x>=0&&v!==""?x/m:null}
export function assess(S){
 const a=S.a,f=flow(S.vol,S.min);
 const yes=SYM.filter(q=>a[q[0]]===true).length;
 const complete=SYM.every(q=>a[q[0]]!==undefined);
 const red=RED.filter(q=>a[q[0]]).map(q=>q[1]);
 const exc=EXC.filter(q=>a[q[0]]).map(q=>q[1]);
 const lab={...S.lab}; if(lab.uws===undefined&&f!==null)lab.uws=f<=0.1;
 const score=LAB.reduce((t,l)=>t+(lab[l[0]]===true?l[2]:0),0);
 const untested=LAB.filter(l=>lab[l[0]]===undefined).length;
 const cods=S.cods.length;
 const objective=score>0||cods>=4;
 let level,title,text;
 if(yes&&score>=4&&!exc.length){level="high";title="Skor memenuhi ambang klasifikasi Sjögren";text="Skor ACR/EULAR Anda 4 atau lebih. Segera konsultasi ke dokter penyakit dalam konsultan reumatologi untuk memastikan diagnosis."}
 else if(exc.length&&(yes||objective)){level="mid";title="Perlu dicari penyebab lain";text="Ada kondisi yang membuat kriteria Sjögren tidak bisa diterapkan. Periksakan keluhan ke dokter yang merawat kondisi tersebut dan ke dokter gigi."}
 else if(yes&&objective){level="high";title="Kecurigaan perlu dievaluasi";text="Ada gejala kering disertai temuan objektif. Periksa ke dokter gigi spesialis penyakit mulut dan dokter reumatologi."}
 else if(yes){level="mid";title="Ada gejala kering";text="Jawaban Anda cocok untuk skrining lanjutan. Periksa ke dokter gigi atau dokter untuk mengukur saliva dan air mata serta meninjau obat yang diminum."}
 else if(objective){level="mid";title="Ada temuan objektif";text="Gejala utama tidak dilaporkan, tetapi ada temuan pemeriksaan. Bahas dengan dokter."}
 else if(!complete){level="none";title="Belum cukup data";text="Jawab kelima pertanyaan gejala untuk melihat hasil."}
 else{level="low";title="Tidak ada gejala kunci saat ini";text="Ini tidak menyingkirkan penyakit. Ulangi skrining bila muncul keluhan, dan tetap kontrol gigi rutin."}
 return{yes,complete,red,exc,score,untested,cods,f,level,title,text,lab};
}
export const codsText=n=>n===0?"Belum ada tanda dicentang":n<=3?"Kekeringan ringan":n<=6?"Kekeringan sedang":"Kekeringan berat: penyebab perlu dicari dan Sjögren disingkirkan";

