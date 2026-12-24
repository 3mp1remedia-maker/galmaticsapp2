// Data warna, tipe iPhone, pasangan, nama pin, kombinasi, dan paket
// t: tipe iPhone sesuai foto, m: dua nuansa, a/b: warna gelap/terang, bg: latar, dark: teks putih
const COLORS = [
{n:'Moss Haze',t:0,m:['Sage Moss','Ivory Mist'],a:'#959d84',b:'#cecfc1',bg:'#e9ebe3',d:'Hijau lumut yang ditutup kabut pagi. Tenang, membumi, gampang dipadukan dengan apa pun.'},
{n:'Sunday Sky',t:0,m:['Clear Blue','Cream Cloud'],a:'#8db4d9',b:'#e3e0d8',bg:'#e4eef7',d:'Langit Minggu siang, waktu nggak ada yang perlu dikejar. Biru cerah dengan awan krem.'},
{n:'Lilac Drift',t:0,m:['Soft Lilac','Blush Vapor'],a:'#9583b5',b:'#d9cddd',bg:'#eeeaf5',d:'Ungu muda yang melayang pelan. Manis, tapi tetap dewasa.'},
{n:'Rosé Nebula',t:1,m:['Dusty Rose','Petal Smoke'],a:'#cf7c8b',b:'#e8c4c8',bg:'#f8e8ea',d:'Merah muda berdebu seperti gas bintang yang baru lahir. Hangat dan percaya diri.'},
{n:'Matcha Fog',t:1,m:['Fresh Matcha','Milk Foam'],a:'#93a98b',b:'#d5d8c9',bg:'#e8efe4',d:'Matcha yang baru diaduk dengan susu. Segar, ringan, dan lembut di mata.'},
{n:'Silver Storm',t:2,m:['Storm Grey','Silver Lining'],a:'#6f7077',b:'#c9c8ca',bg:'#e6e6e9',d:'Awan tebal sebelum hujan, lengkap dengan garis peraknya. Netral yang punya karakter.'},
{n:'Midnight Tide',t:2,m:['Deep Navy','Moonlit Foam'],a:'#2b4570',b:'#8d9dba',bg:'#1c2f50',dark:1,d:'Laut tengah malam yang memantulkan cahaya bulan. Dalam dan berwibawa.'},
{n:'Desert Mirage',t:2,m:['Warm Sand','Pale Dune'],a:'#cda07c',b:'#ecdfd4',bg:'#f6ece2',d:'Pasir hangat yang bergetar di kejauhan. Lembut seperti cahaya jam lima sore.'},
{n:'Violet Dusk',t:2,m:['Dusk Violet','Lavender Haze'],a:'#7c6da0',b:'#cfc4d8',bg:'#e9e4f3',d:'Lima menit terakhir sebelum malam. Ungu yang lebih pekat dan penuh rahasia.'},
{n:'Ember Sunset',t:3,m:['Burnt Ember','Peach Cloud'],a:'#cf7853',b:'#eccabb',bg:'#fae5da',d:'Matahari terbenam yang masih membara. Buat yang masuk ruangan dan langsung terlihat.'},
{n:'Pacific Depth',t:3,m:['Ocean Blue','Sea Spray'],a:'#33507d',b:'#8fa0c0',bg:'#23406d',dark:1,d:'Biru samudra dengan buih ombak di permukaannya. Sejuk, luas, dan tegas.'},
{n:'Obsidian Smoke',t:4,m:['Black Obsidian','Ash Smoke'],a:'#25292e',b:'#7b7a7e',bg:'#17181b',dark:1,d:'Batu vulkanik yang diselimuti asap. Hitam yang nggak pernah benar-benar diam.'},
{n:'First Snow',t:5,m:['Pure Snow','Frost Grey'],a:'#f1f1f1',b:'#c6c7ca',bg:'#e3e6ea',d:'Salju pertama, sebelum ada yang menginjaknya. Putih bersih dengan bayangan abu yang tipis.'}];
// Ukuran dalam milimeter dari pojok kiri atas HP (dilihat dari belakang). box: HP plus dinding case 1,6 mm
const TYPES = [
{n:'iPhone 15',box:[-1.6,-1.6,74.8,150.8],isl:[2.3,2.3,35.2,35.4,9.6],lens:[[12.2,12.4,7.7],[25.2,25.4,7.7]],fl:[25.6,12.2,2.7],dot:[[12,25.6,.7]],c:4,h:'Dua lensa menyilang',d:'Bingkai persegi bersudut lembut untuk dua lensa diagonal.'},
{n:'iPhone 16 dan 17',box:[-1.6,-1.6,74.8,150.8],isl:[2.6,2.6,24.65,42.4,11],lens:[[13.62,13.62,8],[13.62,31.34,8]],fl:[30.6,22.48,2.9],dot:[],c:3,h:'Dua lensa sejajar',d:'Satu kapsul tegak, dengan lampu kilat yang berdiri sendiri di sampingnya.'},
{n:'iPhone 16 Pro',box:[-1.6,-1.6,74.65,152.8],isl:[3.4,3.4,42.9,44.2,11.4],lens:[[14.17,14.17,8.1],[14.17,33.41,8.1],[32.16,23.79,8.1]],fl:[33.4,10.22,3],dot:[[33.4,38,3],[25,38.6,.6]],c:7,h:'Tiga lensa Pro',d:'Ruang lega untuk tiga lensa dan sensor, tanpa menutup satu pun.'},
{n:'iPhone 17 Pro',box:[-1.6,-1.6,75.1,153.2],isl:[4.6,4.6,67.3,47.6,11.6],lens:[[15.6,15.9,8.6],[15.6,36.3,8.6],[34.8,26.1,8.6]],fl:[56.6,15.5,3.5],dot:[[56.6,36.7,3.5],[56.6,26.1,.6]],c:9,h:'Bingkai selebar badan',d:'Membentang dari sisi ke sisi, mengikuti kamera Pro terbaru.'},
{n:'iPhone Air',box:[-1.6,-1.6,77.9,159.4],isl:[3.3,3.6,71.4,29.8,13],lens:[[16.4,16.7,9]],fl:[60.2,16.7,3.3],dot:[[52,16.7,.6]],c:11,h:'Satu garis tipis',d:'Kapsul mendatar untuk satu lensa besar di ujungnya.'},
{n:'iPhone 17e',box:[-1.6,-1.6,74.7,149.9],isl:[3.2,3.2,37.4,23.2,10],lens:[[13.2,13.2,7.6]],fl:[31,13.2,2.7],dot:[[24.6,13.2,.6]],c:12,h:'Satu lensa, satu kapsul',d:'Bukaan paling ringkas. Sisanya, awan.'},
{n:'iPhone 12',box:[-1.6,-1.6,74.7,149.9],isl:[2.6,2.6,28.4,28.6,7.2],lens:[[9.4,9.4,4.9],[9.4,21.8,4.9]],fl:[21.6,9.4,2.1],dot:[[21.6,21.8,.6]],c:9,h:'Dua lensa bertumpuk',d:'Kotak kamera persegi dengan dua lensa tegak dan lampu kilat di sampingnya. Punggung kaca, rangka aluminium.'},
{n:'iPad mini',tab:1,box:[-1.6,-1.6,135.8,198.5],isl:[4.6,4.6,15.6,15.6,5.5],lens:[[10.1,10.1,4.8]],fl:[19.4,10.1,1.8],dot:[],c:2,h:'Satu lensa mungil',d:'iPad mini terbaru dengan lensa bulat di pojok dan lampu kilat kecil di sebelahnya. Bodi aluminium.'},
{n:'iPad Air',tab:1,box:[-1.6,-1.6,181.7,250.8],isl:[4.8,4.8,16.2,16.2,5.7],lens:[[10.5,10.5,5]],fl:[10.5,10.5,.01],dot:[],c:4,h:'Satu lensa, tanpa kilat',d:'Lensa tunggal di pojok punggung aluminium iPad Air, tanpa lampu kilat. Bingkainya pas mengelilingi lensa.'}];
const PAIRS = [[1,9,'Siang dan senja. Biru cerah bertemu sisa cahaya matahari.'],[3,6,'Hangat dan dalam. Rosé yang lembut di samping laut tengah malam.'],[11,12,'Hitam dan putih. Paling berlawanan, justru paling serasi.'],[2,4,'Dua pastel yang sama tenangnya, dengan karakter yang beda.']];
const NAMES = ['Api','Motor','Petir','Tengkorak','Bola 8','Helm','Mobil','Gamepad','Kaset','Dadu','Roket','Planet','Alien','Mahkota','Awan','Hati','Si Keren','Kucing','Ceri','Burger'];
// p: { nomor lubang: nomor pin }. Lubang dihitung dari kiri bawah, baris 4 dan 3 bergantian
const COMBOS = [
{n:'Garage Night',c:11,d:'Motor, helm, dan api di atas asap hitam.',p:{19:1,14:0,17:5,12:6,8:4,10:2,5:3}},
{n:'Luar Angkasa',c:10,d:'Roket lepas landas dari dasar samudra.',p:{19:10,14:11,17:14,12:12,9:2,7:14,5:11}},
{n:'Street King',c:5,d:'Tengkorak bermahkota, kaset, dan bola delapan.',p:{19:13,14:3,17:8,12:4,8:0,10:6,5:1}},
{n:'Arcade Club',c:8,d:'Main sampai pagi bareng alien.',p:{18:12,20:8,15:7,17:2,12:9,8:15,10:16,4:7}},
{n:'Snack Run',c:9,d:'Burger, ceri, dan gaya santai.',p:{18:19,20:18,15:16,17:0,12:19,8:2,10:18,5:15}},
{n:'Soft Sky',c:1,d:'Awan senyum buat hari yang ringan.',p:{18:14,20:15,15:17,17:18,12:14,7:13,9:16,5:15}}];
// c: warna case, p: pin di dalam paket
const PACKS = [
{n:'Mulai',i:'1 case, 3 Pops',d:'Buat yang baru pertama kali nyoba. Pin bebas pilih.',c:[12],p:[14,2,16]},
{n:'Satu Tema',i:'1 case, 8 Pops',d:'Satu cerita penuh di satu case, misalnya tema garasi.',c:[11],p:[1,5,0,6,4,2,3,9]},
{n:'Berdua',i:'2 case, 12 Pops',d:'Dua case beda warna, pinnya bisa saling tukar.',c:[1,3],p:[14,15,17,18,13,16,10,7,2,12,19,8]},
{n:'Tambah Pops',i:'5 Pops',d:'Udah punya casenya? Tinggal nambah koleksi.',c:[],p:[7,10,12,13,19]}];
